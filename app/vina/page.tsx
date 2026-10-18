import type { CSSProperties } from 'react';
import SiteShell from '@/components/SiteShell';
import DispatchBox from '@/components/DispatchBox';
import { CsrfField } from '@/components/text';
import { settings, products, productInStock, productImage, url } from '@/lib/store';
import { t } from '@/lib/texts';
import { money, plural } from '@/lib/helpers';
import { dispatchInfo } from '@/lib/shipping';
import { getSid, csrfToken } from '@/lib/session';

const TYPES: [string, string][] = [['', 'Všechna'], ['bílé', 'Bílá'], ['červené', 'Červená'], ['růžové', 'Růžová']];

export default async function WinesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const filter = typeof query.typ === 'string' ? query.typ : '';
  const all = products();
  let items = all;
  if (['bílé', 'červené', 'růžové'].includes(filter)) items = all.filter((p) => p.type === filter);
  const dispatch = dispatchInfo();
  const token = csrfToken(await getSid());
  const back = url('/vina') + (filter ? '?typ=' + encodeURIComponent(filter) : '');

  return (
    <SiteShell title={`${t('shop.title')} – ${settings().site_name}`}>
      <section className="page-head wrap">
        <p className="kicker reveal">E-shop</p>
        <h1 className="reveal">{t('shop.title')}</h1>
        <p className="lead reveal">{t('shop.intro')}</p>
      </section>

      <section className="wrap shop-toolbar reveal">
        <nav className="filters" aria-label="Filtr podle typu">
          {TYPES.filter(([key]) => key === '' || all.some((p) => p.type === key)).map(([key, label]) => (
            <a key={key} href={url('/vina') + (key !== '' ? '?typ=' + encodeURIComponent(key) : '')} aria-current={filter === key ? 'true' : undefined}>{label}</a>
          ))}
        </nav>
        <p className="muted">{items.length} {plural(items.length, 'víno', 'vína', 'vín')}</p>
      </section>

      <section className="wrap">
        <div className="wine-grid">
          {items.map((p, i) => {
            const inStock = productInStock(p);
            return (
              <article key={p.id} className="wine-card reveal" style={{ '--i': i % 4 } as CSSProperties}>
                <a className="wine-card-img" href={url('/vino/' + p.slug)}>
                  <img src={productImage(p)} alt={`${p.name} ${p.year}`} loading="lazy" />
                  {p.badge && <span className="badge">{p.badge}</span>}
                  {!inStock && <span className="badge badge-dark">Vyprodáno</span>}
                </a>
                <div className="wine-card-body">
                  <p className="wine-card-meta">{p.year} · {p.type} · {p.taste}</p>
                  <h2 className="wine-card-name"><a href={url('/vino/' + p.slug)}>{p.name}</a></h2>
                  <p className="wine-card-short">{p.short}</p>
                  <div className="wine-card-foot">
                    <span className="price">{money(Number(p.price))}</span>
                    {inStock ? (
                      <form method="post" action={url('/kosik/pridat')}>
                        <CsrfField token={token} />
                        <input type="hidden" name="product_id" value={p.id} />
                        <input type="hidden" name="qty" value="1" />
                        <input type="hidden" name="back" value={back} />
                        <button className="btn btn-small btn-dark" type="submit">Do košíku</button>
                      </form>
                    ) : (
                      <span className="muted">Není skladem</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          {items.length === 0 && <p className="muted">V této kategorii teď žádné víno nemáme.</p>}
        </div>
      </section>

      <section className="wrap section-gap">
        <DispatchBox dispatch={dispatch} />
      </section>
    </SiteShell>
  );
}
