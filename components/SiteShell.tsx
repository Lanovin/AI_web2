import type { ReactNode } from 'react';
import { settings, url } from '@/lib/store';
import { t } from '@/lib/texts';
import { plural, currentYear } from '@/lib/helpers';
import { getSid, flashPull, readSession } from '@/lib/session';
import { cartCount } from '@/lib/cart';
import { currentPath } from '@/lib/request';
import { Nl2br } from './text';
import SiteScripts from './SiteScripts';

const NAV: [string, string][] = [
  ['/vina', 'Vína'],
  ['/o-nas', 'O nás'],
  ['/galerie', 'Galerie'],
  ['/ubytovani', 'Ubytování'],
  ['/kontakt', 'Kontakt'],
];

/**
 * Hlavní layout veřejného webu (hlavička, flash zprávy, patička).
 * Stránka ho vykreslí až po svých úpravách session, takže flash zprávy jsou vždy aktuální.
 */
export default async function SiteShell({ title, metaDescription, peekFlash = false, children }: { title?: string; metaDescription?: string; peekFlash?: boolean; children: ReactNode }) {
  const s = settings();
  const sid = await getSid();
  const cartN = cartCount(sid);
  const current = await currentPath();
  const isActive = (href: string) => (href === '/' ? current === '/' : current.startsWith(href) || (href === '/vina' && current.startsWith('/vino/')));
  // Stránku 404 Next.js vykresluje dopředu i u běžných stránek – ta zprávy jen ukáže, nemaže je
  const flashes = peekFlash ? (readSession(sid).flash ?? []) : flashPull(sid);

  return (
    <>
      <title>{title ?? s.site_name}</title>
      <meta name="description" content={metaDescription ?? t('footer.claim')} />
      <a className="skip" href="#obsah">Přejít na obsah</a>

      <header className="site-header" id="hlavicka">
        <div className="wrap header-inner">
          <a className="brand" href={url('/')} aria-label={`${s.site_name} – úvod`}>
            {s.logo ? (
              <img src={url(s.logo)} alt={s.site_name} />
            ) : (
              <span className="brand-mark">{s.site_name.toLowerCase()}</span>
            )}
          </a>

          <nav className="main-nav" id="menu" aria-label="Hlavní menu">
            {NAV.map(([href, label]) => (
              <a key={href} href={url(href)} aria-current={isActive(href) ? 'page' : undefined}>{label}</a>
            ))}
          </nav>

          <div className="header-tools">
            <a className="cart-link" href={url('/kosik')} aria-label={`Košík, ${cartN} ${plural(cartN, 'položka', 'položky', 'položek')}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7V5a3 3 0 0 1 6 0v2" /></svg>
              <span className="cart-count" data-cart-count="" hidden={cartN === 0}>{cartN}</span>
            </a>
            <button className="menu-toggle" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle="">
              <span></span><span></span>
              <span className="sr-only">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {flashes.length > 0 && (
        <div className="flashes wrap" role="status">
          {flashes.map((f, i) => (
            <div key={i} className={`flash flash-${f.type}`}>{f.message}</div>
          ))}
        </div>
      )}

      <main id="obsah">
        {children}
      </main>

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            {s.logo ? (
              <img src={url(s.logo)} alt="" className="footer-logo" />
            ) : (
              <span className="brand-mark">{s.site_name.toLowerCase()}</span>
            )}
            <p>{t('footer.claim')}</p>
          </div>
          <div>
            <h4>Kontakt</h4>
            <p><a href={`mailto:${s.email}`}>{s.email}</a><br />
              <a href={`tel:${s.phone.replace(/\s+/g, '')}`}>{s.phone}</a></p>
            <p><Nl2br text={s.address} /></p>
          </div>
          <div>
            <h4>Web</h4>
            <p className="footer-links">
              {NAV.map(([href, label]) => <a key={href} href={url(href)}>{label}</a>)}
              <a href={url('/kosik')}>Košík</a>
            </p>
          </div>
          <div>
            <h4>Sledujte nás</h4>
            <p className="footer-links">
              {s.instagram && <a href={s.instagram} target="_blank" rel="noopener">Instagram</a>}
              {s.facebook && <a href={s.facebook} target="_blank" rel="noopener">Facebook</a>}
              {!s.instagram && !s.facebook && <span className="muted">Brzy doplníme</span>}
            </p>
            {s.ico && <p className="muted small">IČO {s.ico}{s.dic ? `, DIČ ${s.dic}` : ''}</p>}
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {currentYear()} {s.site_name}</span>
          <span>{t('shop.age_note')}</span>
        </div>
      </footer>

      <SiteScripts />
    </>
  );
}
