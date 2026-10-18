import { redirect } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import DispatchBox from '@/components/DispatchBox';
import { CsrfField } from '@/components/text';
import { settings, url } from '@/lib/store';
import { money } from '@/lib/helpers';
import { dispatchInfo, shippingCost } from '@/lib/shipping';
import { getSid, csrfToken, flash, readSession } from '@/lib/session';
import { cartItems } from '@/lib/cart';
import { stripeEnabled } from '@/lib/stripe';

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const s = settings();
  const sid = await getSid();
  const items = cartItems(sid);
  if (items.length === 0) redirect('/kosik');
  if (query.zruseno !== undefined) flash(sid, 'error', 'Platba byla zrušena. Objednávku můžete dokončit znovu.');

  const old = readSession(sid).checkout ?? {};
  const subtotal = items.reduce((n, i) => n + i.total, 0);
  const dispatch = dispatchInfo();
  const shippingPrice = shippingCost(subtotal, 'delivery');
  const card = stripeEnabled();
  const transfer = !!s.payment_transfer;
  const pickup = !!s.pickup_enabled;
  const token = csrfToken(sid);

  const v = (k: string, d = '') => old[k] ?? d;
  const shipSel = old.shipping_method ?? 'delivery';
  const paySel = old.payment_method ?? (card ? 'card' : 'transfer');

  return (
    <SiteShell title={`Pokladna – ${s.site_name}`}>
      <section className="wrap page-head">
        <p className="kicker reveal">E-shop</p>
        <h1 className="reveal">Pokladna</h1>
      </section>

      <section className="wrap checkout">
        <div className="checkout-notice reveal">
          <DispatchBox dispatch={dispatch} />
        </div>

        <form method="post" action={url('/pokladna')} className="checkout-grid" id="formular" noValidate>
          <CsrfField token={token} />
          <div className="checkout-form">
            <fieldset className="card reveal">
              <legend>1. Kontakt</legend>
              <div className="field-grid">
                <label className="field"><span>Jméno a příjmení *</span><input type="text" name="name" defaultValue={v('name')} required autoComplete="name" /></label>
                <label className="field"><span>E-mail *</span><input type="email" name="email" defaultValue={v('email')} required autoComplete="email" /></label>
                <label className="field"><span>Telefon *</span><input type="tel" name="phone" defaultValue={v('phone')} required autoComplete="tel" /></label>
              </div>
            </fieldset>

            <fieldset className="card reveal">
              <legend>2. Doručení</legend>
              <div className="choice-list">
                <label className="choice">
                  <input type="radio" name="shipping_method" value="delivery" defaultChecked={shipSel === 'delivery'} data-shipping="" data-cost={shippingPrice} />
                  <span className="choice-body">
                    <span className="choice-title">Doručení balíkem na adresu</span>
                    <span className="choice-note">Odesíláme {dispatch.dispatch_text}, dorazí {dispatch.delivery_text}. Balíme do pevné krabice, láhve dorazí v pořádku.</span>
                  </span>
                  <span className="choice-price">{shippingPrice === 0 ? 'zdarma' : money(shippingPrice)}</span>
                </label>
                {pickup && (
                  <label className="choice">
                    <input type="radio" name="shipping_method" value="pickup" defaultChecked={shipSel === 'pickup'} data-shipping="" data-cost="0" />
                    <span className="choice-body">
                      <span className="choice-title">Osobní odběr ve sklepě</span>
                      <span className="choice-note">{s.address}. Připravíme do 2 dnů, termín vyzvednutí domluvíme telefonicky.</span>
                    </span>
                    <span className="choice-price">zdarma</span>
                  </label>
                )}
              </div>
              <div className="field-grid address-fields" data-address="">
                <label className="field wide"><span>Ulice a číslo popisné *</span><input type="text" name="street" defaultValue={v('street')} autoComplete="street-address" /></label>
                <label className="field"><span>Město *</span><input type="text" name="city" defaultValue={v('city')} autoComplete="address-level2" /></label>
                <label className="field"><span>PSČ *</span><input type="text" name="zip" defaultValue={v('zip')} autoComplete="postal-code" inputMode="numeric" /></label>
              </div>
            </fieldset>

            <fieldset className="card reveal">
              <legend>3. Platba</legend>
              <div className="choice-list">
                {card && (
                  <label className="choice">
                    <input type="radio" name="payment_method" value="card" defaultChecked={paySel === 'card'} />
                    <span className="choice-body">
                      <span className="choice-title">Kartou online</span>
                      <span className="choice-note">Bezpečná platba přes Stripe. Po odeslání objednávky vás přesměrujeme na platební stránku.</span>
                    </span>
                  </label>
                )}
                {transfer && (
                  <label className="choice">
                    <input type="radio" name="payment_method" value="transfer" defaultChecked={paySel === 'transfer'} />
                    <span className="choice-body">
                      <span className="choice-title">Bankovním převodem</span>
                      <span className="choice-note">Číslo účtu a variabilní symbol pošleme e-mailem. Zásilku odešleme po připsání platby.</span>
                    </span>
                  </label>
                )}
                {!card && !transfer && <p className="flash flash-error">Momentálně není dostupný žádný způsob platby. Napište nám prosím.</p>}
              </div>
              <label className="field"><span>Poznámka k objednávce</span><textarea name="note" rows={3} defaultValue={v('note')} /></label>
              <label className="check"><input type="checkbox" name="age" required /> <span>Potvrzuji, že je mi 18 a více let. *</span></label>
              <label className="check"><input type="checkbox" name="terms" required /> <span>Souhlasím se zpracováním údajů pro vyřízení objednávky a beru na vědomí, že objednávky odesíláte jednou za {dispatch.interval} dní. *</span></label>
            </fieldset>
          </div>

          <aside className="checkout-side">
            <div className="card summary reveal">
              <h3>Vaše objednávka</h3>
              <ul className="summary-items">
                {items.map((item) => (
                  <li key={item.product.id}><span>{item.qty}× {item.product.name} {item.product.year}</span><span>{money(item.total)}</span></li>
                ))}
              </ul>
              <div className="row"><span>Zboží</span><span>{money(subtotal)}</span></div>
              <div className="row"><span>Doprava</span><span data-shipping-cost="" data-format={shippingPrice}>{shipSel === 'pickup' ? 'zdarma' : (shippingPrice === 0 ? 'zdarma' : money(shippingPrice))}</span></div>
              <div className="row total"><span>Celkem</span><strong data-total="" data-subtotal={subtotal}>{money(subtotal + (shipSel === 'pickup' ? 0 : shippingPrice))}</strong></div>
              <button className="btn btn-dark wide" type="submit" disabled={!card && !transfer}>Dokončit objednávku</button>
              <p className="muted small">Odesíláme <strong>{dispatch.dispatch_text}</strong>. Potvrzení s termínem vám přijde e-mailem.</p>
              <a className="arrow-link small" href={url('/kosik')}><span aria-hidden="true">←</span> Upravit košík</a>
            </div>
          </aside>
        </form>
      </section>
    </SiteShell>
  );
}
