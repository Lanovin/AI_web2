import type { CSSProperties } from 'react';
import { notFound } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import DispatchBox from '@/components/DispatchBox';
import { CsrfField, Paragraphs } from '@/components/text';
import { settings, products, productBySlug, productInStock, productImage, hasStockLimit, stockOf, url } from '@/lib/store';
import { money, plural } from '@/lib/helpers';
import { dispatchInfo } from '@/lib/shipping';
import { getSid, csrfToken } from '@/lib/session';

export default async function WinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = productBySlug(decodeURIComponent(slug));
  if (!p) notFound();

  const others = products().filter((o) => o.id !== p.id);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const shown = others.slice(0, 3);
  const inStock = productInStock(p);
  const dispatch = dispatchInfo();
  const token = csrfToken(await getSid());

  return (
    <SiteShell title={`${p.name} ${p.year} – ${settings().site_name}`} metaDescription={p.short}>
      <section className="wrap product">
        <nav className="crumbs reveal" aria-label="Drobečková navigace">
          <a href={url('/vina')}>Vína</a> <span aria-hidden="true">/</span> <span>{p.name} {p.year}</span>
        </nav>

        <div className="product-grid">
          <div className="product-img reveal">
            <img src={productImage(p)} alt={`${p.name} ${p.year}`} />
          </div>

          <div className="product-info">
            {p.badge && <span className="badge reveal">{p.badge}</span>}
            <h1 className="reveal">{p.name} <span className="year">{p.year}</span></h1>
            <p className="product-meta reveal">{p.type} · {p.taste} · {p.volume}{p.alcohol ? ` · ${p.alcohol} obj.` : ''}</p>
            <p className="lead reveal">{p.short}</p>
            <div className="prose reveal"><Paragraphs text={String(p.description ?? '')} /></div>

            <div className="buy-box reveal">
              <div className="buy-price">
                <span className="price big">{money(Number(p.price))}</span>
                {' '}<span className="muted">za láhev {p.volume}</span>
              </div>
              {inStock ? (
                <>
                  <form method="post" action={url('/kosik/pridat')} className="buy-form">
                    <CsrfField token={token} />
                    <input type="hidden" name="product_id" value={p.id} />
                    <input type="hidden" name="back" value={url('/vino/' + p.slug)} />
                    <div className="qty" data-qty="">
                      <button type="button" data-qty-minus="" aria-label="Méně">−</button>
                      <input type="number" name="qty" defaultValue={1} min={1} max={hasStockLimit(p) ? stockOf(p) : 60} inputMode="numeric" aria-label="Počet lahví" />
                      <button type="button" data-qty-plus="" aria-label="Více">+</button>
                    </div>
                    <button className="btn btn-dark" type="submit">Přidat do košíku</button>
                  </form>
                  {hasStockLimit(p) && stockOf(p) <= 6 && (
                    <p className="muted small">Skladem posledních {stockOf(p)} {plural(stockOf(p), 'láhev', 'láhve', 'lahví')}.</p>
                  )}
                </>
              ) : (
                <p className="soldout">Momentálně vyprodáno. <a href={url('/kontakt')}>Napište nám</a>, dáme vědět, až bude.</p>
              )}
            </div>

            <div className="reveal">
              <DispatchBox dispatch={dispatch} compact />
            </div>
          </div>
        </div>
      </section>

      {shown.length > 0 && (
        <section className="wrap section-gap">
          <div className="section-head">
            <h2>Mohlo by vám chutnat</h2>
            <a className="arrow-link" href={url('/vina')}>Všechna vína <span aria-hidden="true">→</span></a>
          </div>
          <div className="wine-grid three">
            {shown.map((o, i) => (
              <article key={o.id} className="wine-card reveal" style={{ '--i': i } as CSSProperties}>
                <a className="wine-card-img" href={url('/vino/' + o.slug)}><img src={productImage(o)} alt="" loading="lazy" /></a>
                <div className="wine-card-body">
                  <p className="wine-card-meta">{o.year} · {o.type}</p>
                  <h3 className="wine-card-name"><a href={url('/vino/' + o.slug)}>{o.name}</a></h3>
                  <div className="wine-card-foot"><span className="price">{money(Number(o.price))}</span></div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </SiteShell>
  );
}
