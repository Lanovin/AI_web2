import { redirect } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import { settings, orderLoad, url } from '@/lib/store';
import { money, parseDay, czDateWeekday, czDayMonth, czDate } from '@/lib/helpers';
import { getSid, readSession, updateSession } from '@/lib/session';
import { cartClear } from '@/lib/cart';
import { stripeSession, orderMarkPaid } from '@/lib/stripe';

export default async function ThanksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const s = settings();
  const sid = await getSid();
  const id = typeof query.o === 'string' ? query.o : '';
  let o = id !== '' ? orderLoad(id) : null;
  if (!o) redirect('/');

  // Návrat ze Stripe: ověříme session přímo u Stripe (nezávisle na webhooku)
  const sessionId = typeof query.session === 'string' ? query.session : '';
  if (sessionId !== '' && o.status === 'pending') {
    const session = await stripeSession(sessionId);
    if (session && session.client_reference_id === o.id && session.payment_status === 'paid') {
      o = await orderMarkPaid({ ...o, stripe_session_id: sessionId }, 'stripe-return');
    }
  }
  const cart = readSession(sid).cart;
  if (o.payment_method === 'card' && o.status === 'paid' && cart && Object.keys(cart).length > 0) {
    cartClear(sid);
    updateSession(sid, (sess) => { delete sess.checkout; });
  }

  const dispatch = parseDay(o.dispatch_date);
  const from = parseDay(o.delivery_from);
  const to = parseDay(o.delivery_to);
  const paid = ['paid', 'shipped', 'done'].includes(o.status);

  return (
    <SiteShell title={`Děkujeme za objednávku – ${s.site_name}`}>
      <section className="wrap page-head">
        <p className="kicker reveal">Objednávka č. {o.number}</p>
        <h1 className="reveal">{paid ? 'Děkujeme, víno je vaše.' : (o.payment_method === 'card' ? 'Čekáme na potvrzení platby' : 'Děkujeme za objednávku')}</h1>
      </section>

      <section className="wrap thanks-grid">
        <div className="card reveal">
          {o.payment_method === 'transfer' ? (
            <>
              <h3>Jak zaplatit</h3>
              <p>Pošlete prosím <strong>{money(o.total)}</strong> na účet <strong>{s.bank_account}</strong>, variabilní symbol <strong>{o.number}</strong>. Jakmile platba dorazí, dáme vám vědět. Údaje máte i v e-mailu.</p>
            </>
          ) : !paid ? (
            <>
              <h3>Platba ještě není potvrzená</h3>
              <p>Pokud jste platbu dokončili, potvrzení dorazí během chvíle e-mailem. Pokud ne, <a href={url('/pokladna')}>vraťte se do pokladny</a> a zkuste to znovu, nebo zvolte platbu převodem.</p>
            </>
          ) : (
            <>
              <h3>Platba proběhla v pořádku</h3>
              <p>Potvrzení jsme poslali na <strong>{o.customer.email}</strong>.</p>
            </>
          )}

          <h3>Kdy víno dorazí</h3>
          {o.shipping_method === 'pickup' ? (
            <p>Zvolili jste osobní odběr ve sklepě ({s.address}). Ozveme se na {o.customer.phone} a domluvíme, kdy se vám to hodí.</p>
          ) : (
            <p>Jsme malé vinařství a objednávky posíláme jednou za {Math.trunc(Number(s.dispatch_interval_days)) || 14} dní. Vaši zásilku odešleme <strong>{czDateWeekday(dispatch)}</strong> a dorazí <strong>{czDayMonth(from)} – {czDate(to)}</strong>.</p>
          )}
        </div>

        <div className="card summary reveal">
          <h3>Souhrn</h3>
          <ul className="summary-items">
            {o.items.map((item, i) => (
              <li key={i}><span>{item.qty}× {item.name} {item.year}</span><span>{money(item.total)}</span></li>
            ))}
          </ul>
          <div className="row"><span>Doprava</span><span>{o.shipping === 0 ? 'zdarma' : money(o.shipping)}</span></div>
          <div className="row total"><span>Celkem</span><strong>{money(o.total)}</strong></div>
          <p className="muted small">{o.customer.name}{o.shipping_method === 'delivery' ? `, ${o.customer.street}, ${o.customer.zip} ${o.customer.city}` : ''}</p>
          <a className="btn btn-ghost wide" href={url('/')}>Zpět na úvod</a>
        </div>
      </section>
    </SiteShell>
  );
}
