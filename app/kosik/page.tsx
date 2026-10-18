import SiteShell from '@/components/SiteShell';
import DispatchBox from '@/components/DispatchBox';
import { CsrfField } from '@/components/text';
import { settings, productImage, url } from '@/lib/store';
import { money } from '@/lib/helpers';
import { dispatchInfo, shippingCost } from '@/lib/shipping';
import { getSid, csrfToken } from '@/lib/session';
import { cartItems } from '@/lib/cart';

export default async function CartPage() {
  const s = settings();
  const sid = await getSid();
  const items = cartItems(sid);
  const subtotal = items.reduce((n, i) => n + i.total, 0);
  const dispatch = dispatchInfo();
  const token = csrfToken(sid);
  const ship = shippingCost(subtotal, 'delivery');
  const free = Math.trunc(Number(s.free_shipping_from)) || 0;

  return (
    <SiteShell title={`Košík – ${s.site_name}`}>
      <section className="wrap page-head">
        <p className="kicker reveal">E-shop</p>
        <h1 className="reveal">Košík</h1>
      </section>

      <section className="wrap cart">
        {items.length === 0 ? (
          <div className="card empty reveal">
            <p>Košík je zatím prázdný.</p>
            <a className="btn btn-dark" href={url('/vina')}>Vybrat víno</a>
          </div>
        ) : (
          <form method="post" action={url('/kosik/upravit')} className="cart-grid">
            <CsrfField token={token} />
            <div className="card cart-items reveal">
              {items.map(({ product: p, qty, total }) => (
                <div key={p.id} className="cart-row">
                  <a className="cart-thumb" href={url('/vino/' + p.slug)}><img src={productImage(p)} alt="" /></a>
                  <div className="cart-name">
                    <a href={url('/vino/' + p.slug)}>{p.name} {p.year}</a>
                    {' '}<span className="muted small">{p.type} · {p.volume} · {money(Number(p.price))}/ks</span>
                  </div>
                  <div className="qty" data-qty="">
                    <button type="button" data-qty-minus="" aria-label="Méně">−</button>
                    <input type="number" name={`qty[${p.id}]`} defaultValue={qty} min={0} max={60} inputMode="numeric" aria-label="Počet lahví" />
                    <button type="button" data-qty-plus="" aria-label="Více">+</button>
                  </div>
                  <div className="cart-total">{money(total)}</div>
                  <button className="icon-btn" type="submit" name="remove" value={p.id} aria-label="Odebrat">×</button>
                </div>
              ))}
              <div className="cart-actions">
                <a className="arrow-link" href={url('/vina')}><span aria-hidden="true">←</span> Zpět k vínům</a>
                <button className="btn btn-ghost btn-small" type="submit">Přepočítat</button>
              </div>
            </div>

            <aside className="cart-side">
              <div className="card summary reveal">
                <div className="row"><span>Zboží</span><strong>{money(subtotal)}</strong></div>
                <div className="row">
                  <span>Doprava</span>
                  <span>{ship === 0 ? 'zdarma' : money(ship)}</span>
                </div>
                {free > 0 && subtotal < free && (
                  <p className="muted small">Doprava zdarma od {money(free)} – chybí vám {money(free - subtotal)}.</p>
                )}
                <div className="row total"><span>Celkem</span><strong>{money(subtotal + ship)}</strong></div>
                <a className="btn btn-dark wide" href={url('/pokladna')}>Pokračovat k objednávce</a>
                <p className="muted small">Osobní odběr ve sklepě je zdarma – vyberete v dalším kroku.</p>
              </div>
              <div className="reveal"><DispatchBox dispatch={dispatch} /></div>
            </aside>
          </form>
        )}
      </section>
    </SiteShell>
  );
}
