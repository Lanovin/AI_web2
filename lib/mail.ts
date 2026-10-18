import fs from 'node:fs';
import path from 'node:path';
import { config } from './config';
import { Store, settings, orderStatuses, type Order } from './store';
import { e, money, nl2brHtml, nowIso, czDatetime, czDateWeekday, czDate, czDayMonth, parseDay } from './helpers';
import { fullUrl } from './request';

/** Odeslání e-mailu přes Resend. Vrací true při úspěchu. */
export async function sendMail(to: string, subject: string, html: string, replyTo?: string | null): Promise<boolean> {
  const key = config.resend_api_key;
  const payload: Record<string, unknown> = {
    from: config.mail_from,
    to: [to],
    subject,
    html,
  };
  if (replyTo) payload.reply_to = replyTo;

  if (key === '') {
    // Bez API klíče se e-maily jen zapisují do data/mail.log (užitečné při vývoji)
    Store.init();
    const text = html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').trim();
    fs.appendFileSync(path.join(Store.dir(), 'mail.log'), `${nowIso()} | komu: ${to} | předmět: ${subject}\n${text}\n\n`);
    return true;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000),
    });
    if (res.status >= 200 && res.status < 300) return true;
    console.error('Resend error: ' + res.status + ' ' + (await res.text()));
  } catch (err) {
    console.error('Resend error: ' + String(err));
  }
  return false;
}

export function mailLayout(title: string, body: string): string {
  const s = settings();
  return `<!DOCTYPE html>
<html lang="cs">
<head><meta charset="utf-8"><title>${e(title)}</title></head>
<body style="margin:0;padding:0;background:#EDE9E1;font-family:Georgia,'Times New Roman',serif;color:#1A1815;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#EDE9E1;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:16px;overflow:hidden;">
    <tr><td style="padding:28px 36px 12px;font-size:28px;font-style:italic;letter-spacing:.5px;">${e(s.site_name.toLowerCase())}</td></tr>
    <tr><td style="padding:0 36px 8px;font-size:22px;font-weight:600;">${e(title)}</td></tr>
    <tr><td style="padding:8px 36px 32px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;">${body}</td></tr>
    <tr><td style="padding:18px 36px;background:#E9B98F;font-family:Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;">
        <strong>${e(s.site_name)}</strong> · ${e(s.address)}<br>
        ${e(s.email)} · ${e(s.phone)}
    </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

const TD = 'padding:6px 0;border-bottom:1px solid #EDE9E1;';

function itemsTable(o: Order, freeLabel: boolean): string {
  let rows = '';
  for (const item of o.items) {
    rows += `    <tr><td style="${TD}">${item.qty}× ${e(item.name)} ${e(item.year)}</td><td align="right" style="${TD}">${money(item.total)}</td></tr>\n`;
  }
  const ship = freeLabel && o.shipping === 0 ? 'zdarma' : money(o.shipping);
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;">
${rows}    <tr><td style="${TD}">Doprava</td><td align="right" style="${TD}">${ship}</td></tr>
    <tr><td style="padding:10px 0;font-weight:bold;">Celkem</td><td align="right" style="padding:10px 0;font-weight:bold;">${money(o.total)}</td></tr>
</table>`;
}

export function mailOrderCustomer(o: Order): string {
  const s = settings();
  const dispatch = parseDay(o.dispatch_date);
  const from = parseDay(o.delivery_from);
  const to = parseDay(o.delivery_to);
  let html = `<p>Dobrý den, ${e(o.customer.name)},</p>
<p>děkujeme za objednávku č. <strong>${e(o.number)}</strong>.</p>
`;
  if (o.payment_method === 'transfer' && o.status === 'pending') {
    html += `<p style="background:#FBF1E7;padding:14px 16px;border-radius:10px;">
    <strong>Platba převodem</strong><br>
    Částka: <strong>${money(o.total)}</strong><br>
    Číslo účtu: <strong>${e(s.bank_account)}</strong><br>
    Variabilní symbol: <strong>${e(o.number)}</strong>
</p>
`;
  } else {
    html += `<p>Platba kartou proběhla v pořádku.</p>
`;
  }
  html += `<p style="background:#FBF1E7;padding:14px 16px;border-radius:10px;">
    <strong>Kdy víno dorazí</strong><br>
    `;
  if (o.shipping_method === 'pickup') {
    html += `Zvolili jste osobní odběr ve sklepě (${e(s.address)}). Ozveme se vám na telefon ${e(o.customer.phone)} a domluvíme termín.`;
  } else {
    html += `Jsme malé vinařství a objednávky posíláme jednou za ${Math.trunc(Number(s.dispatch_interval_days)) || 14} dní.
        Vaši zásilku odešleme <strong>${e(czDateWeekday(dispatch))}</strong>, dorazí <strong>${e(czDayMonth(from))} – ${e(czDate(to))}</strong>.`;
  }
  html += `
</p>

${itemsTable(o, true)}
`;
  if (o.shipping_method === 'delivery') {
    html += `<p><strong>Doručovací adresa</strong><br>${e(o.customer.name)}<br>${e(o.customer.street)}<br>${e(o.customer.zip)} ${e(o.customer.city)}</p>\n`;
  }
  if (o.note !== '') html += `<p><strong>Vaše poznámka:</strong> ${nl2brHtml(o.note)}</p>\n`;
  html += `
<p>Kdyby cokoli, stačí odpovědět na tento e-mail.<br>Na zdraví,<br>${e(s.site_name)}</p>`;
  return html;
}

export async function mailOrderAdmin(o: Order): Promise<string> {
  const c = o.customer;
  let html = `<p><strong>Objednávka č. ${e(o.number)}</strong> · ${e(czDatetime(o.created_at))}</p>
<p>
    Stav: <strong>${e(orderStatuses()[o.status] ?? o.status)}</strong><br>
    Platba: ${o.payment_method === 'card' ? 'kartou (Stripe)' : 'převodem'}<br>
    Doručení: ${o.shipping_method === 'pickup' ? 'osobní odběr' : 'balíkem'}<br>
    Expedice: <strong>${e(czDateWeekday(parseDay(o.dispatch_date)))}</strong>
</p>
<p>
    <strong>${e(c.name)}</strong><br>
    ${e(c.email)} · ${e(c.phone)}<br>
    ${o.shipping_method === 'delivery' ? `${e(c.street)}, ${e(c.zip)} ${e(c.city)}` : ''}
</p>
${itemsTable(o, false)}
`;
  if (o.note !== '') html += `<p><strong>Poznámka zákazníka:</strong> ${nl2brHtml(o.note)}</p>\n`;
  html += `<p><a href="${e(await fullUrl('/admin/objednavka/' + o.id))}">Otevřít v administraci</a></p>`;
  return html;
}

export function mailContact(name: string, email: string, message: string): string {
  return `<p><strong>Od:</strong> ${e(name)} (<a href="mailto:${e(email)}">${e(email)}</a>)</p>
<p style="background:#FBF1E7;padding:14px 16px;border-radius:10px;white-space:pre-wrap;">${e(message)}</p>
<p>Odpovězte přímo na tento e-mail – odpověď půjde zákazníkovi.</p>`;
}

export function mailStay(v: { name: string; email: string; phone: string; from: string; to: string; guests: number; note: string }): string {
  let html = `<p><strong>Poptávka ubytování</strong></p>
<p>
    Jméno: ${e(v.name)}<br>
    E-mail: <a href="mailto:${e(v.email)}">${e(v.email)}</a><br>
    Telefon: ${e(v.phone || '–')}<br>
    Termín: <strong>${e(v.from)}</strong>${v.to ? ' – <strong>' + e(v.to) + '</strong>' : ''}<br>
    Počet hostů: ${Math.trunc(v.guests)}
</p>
`;
  if (v.note !== '') html += `<p style="background:#FBF1E7;padding:14px 16px;border-radius:10px;white-space:pre-wrap;">${e(v.note)}</p>\n`;
  html += '<p>Odpovězte přímo na tento e-mail.</p>';
  return html;
}

/** Potvrzení objednávky zákazníkovi + upozornění vinařství */
export async function sendOrderEmails(order: Order): Promise<void> {
  const s = settings();
  const customerHtml = mailLayout('Potvrzení objednávky ' + order.number, mailOrderCustomer(order));
  await sendMail(order.customer.email, s.site_name + ' – objednávka č. ' + order.number, customerHtml, s.email);

  const adminHtml = mailLayout('Nová objednávka ' + order.number, await mailOrderAdmin(order));
  await sendMail(s.email, 'Nová objednávka č. ' + order.number + ' (' + money(order.total) + ')', adminHtml, order.customer.email);
}
