import { orderLoad } from '@/lib/store';
import { stripeVerifyWebhook, orderMarkPaid } from '@/lib/stripe';

/** Stripe webhook: checkout.session.completed */
export async function POST(req: Request) {
  const payload = await req.text();
  const signature = req.headers.get('stripe-signature') ?? '';
  if (!stripeVerifyWebhook(payload, signature)) {
    return new Response('Neplatný podpis', { status: 400 });
  }
  let event: { type?: string; data?: { object?: Record<string, unknown> } } = {};
  try { event = JSON.parse(payload); } catch { /* prázdná událost */ }
  if (event.type === 'checkout.session.completed') {
    const session = event.data?.object ?? {};
    const orderId = String(session.client_reference_id ?? '');
    const order = orderId !== '' ? orderLoad(orderId) : null;
    if (order && session.payment_status === 'paid') {
      await orderMarkPaid({ ...order, stripe_session_id: String(session.id ?? '') }, 'stripe-webhook');
    }
  }
  return new Response('ok', { status: 200 });
}
