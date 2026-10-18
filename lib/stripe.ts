import { createHmac, timingSafeEqual } from 'node:crypto';
import { config } from './config';
import { settings, orderSave, orderDeductStock, type Order } from './store';
import { nowIso } from './helpers';
import { fullUrl } from './request';
import { sendOrderEmails } from './mail';

export function stripeEnabled(): boolean {
  return !!settings().payment_card && config.stripe_secret_key !== '';
}

/** Obdoba PHP http_build_query pro vnořená pole */
function buildQuery(params: Record<string, unknown>, prefix = ''): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(params)) {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (v === null || v === undefined) continue;
    if (typeof v === 'object') out.push(...buildQuery(v as Record<string, unknown>, key));
    else out.push(encodeURIComponent(key) + '=' + encodeURIComponent(typeof v === 'boolean' ? (v ? '1' : '0') : String(v)));
  }
  return out;
}

async function stripeCall(method: 'GET' | 'POST', path: string, params: Record<string, unknown> = {}): Promise<{ status: number; body: Record<string, unknown> | null }> {
  const query = buildQuery(params).join('&');
  const url = 'https://api.stripe.com/v1' + path + (method === 'GET' && query ? '?' + query : '');
  try {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: 'Bearer ' + config.stripe_secret_key,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: method === 'POST' ? query : undefined,
      signal: AbortSignal.timeout(30000),
    });
    const text = await res.text();
    let body: Record<string, unknown> | null = null;
    try { body = JSON.parse(text); } catch { body = null; }
    return { status: res.status, body };
  } catch (err) {
    return { status: 0, body: { error: String(err) } };
  }
}

/** Vytvoří Stripe Checkout Session a vrátí URL pro přesměrování */
export async function stripeCreateCheckout(order: Order): Promise<string | null> {
  const lineItems: Record<string, unknown>[] = order.items.map((item) => ({
    quantity: item.qty,
    price_data: {
      currency: 'czk',
      unit_amount: item.price * 100,
      product_data: { name: item.name + ' ' + item.year },
    },
  }));
  if (order.shipping > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: 'czk',
        unit_amount: order.shipping * 100,
        product_data: { name: 'Doprava' },
      },
    });
  }

  const params = {
    mode: 'payment',
    line_items: lineItems,
    customer_email: order.customer.email,
    client_reference_id: order.id,
    success_url: await fullUrl('/objednavka/dekujeme?o=' + order.id + '&session={CHECKOUT_SESSION_ID}'),
    cancel_url: await fullUrl('/pokladna?zruseno=1'),
    locale: 'cs',
    metadata: { order_id: order.id, order_number: order.number },
  };

  const res = await stripeCall('POST', '/checkout/sessions', params);
  if (res.status === 200 && res.body && typeof res.body.url === 'string' && res.body.url) {
    return res.body.url;
  }
  console.error('Stripe checkout error: ' + JSON.stringify(res));
  return null;
}

export async function stripeSession(sessionId: string): Promise<Record<string, unknown> | null> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  const res = await stripeCall('GET', '/checkout/sessions/' + sessionId);
  return res.status === 200 && res.body ? res.body : null;
}

/** Ověření podpisu webhooku (hlavička Stripe-Signature) */
export function stripeVerifyWebhook(payload: string, header: string): boolean {
  const secret = config.stripe_webhook_secret;
  if (secret === '') return false;
  const parts: Record<string, string[]> = {};
  for (const pair of header.split(',')) {
    const idx = pair.indexOf('=');
    const k = (idx === -1 ? pair : pair.slice(0, idx)).trim();
    const v = (idx === -1 ? '' : pair.slice(idx + 1)).trim();
    (parts[k] ??= []).push(v);
  }
  const timestamp = parts.t?.[0] ?? '';
  if (timestamp === '' || Math.abs(Math.floor(Date.now() / 1000) - Math.trunc(Number(timestamp))) > 300) return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(timestamp + '.' + payload).digest('hex'));
  for (const sig of parts.v1 ?? []) {
    const b = Buffer.from(sig);
    if (b.length === expected.length && timingSafeEqual(expected, b)) return true;
  }
  return false;
}

/** Označí objednávku jako zaplacenou, odečte sklad a pošle e-maily (idempotentní) */
export async function orderMarkPaid(order: Order, via: string): Promise<Order> {
  if (['paid', 'shipped', 'done'].includes(order.status)) return order;
  order = { ...order, status: 'paid', paid_at: nowIso(), paid_via: via };
  order = orderDeductStock(order);
  orderSave(order);
  if (!order.emails_sent) {
    await sendOrderEmails(order);
    order.emails_sent = true;
    orderSave(order);
  }
  return order;
}
