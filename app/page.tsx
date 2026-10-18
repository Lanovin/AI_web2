import type { CSSProperties } from 'react';
import SiteShell from '@/components/SiteShell';
import { Paragraphs } from '@/components/text';
import { settings, featuredProducts, productImage, url } from '@/lib/store';
import { t } from '@/lib/texts';
import { money } from '@/lib/helpers';
import { dispatchInfo } from '@/lib/shipping';

const NOSCRIPT_CSS = `<style>
        /* bez JavaScriptu ukážeme fotku i vína rovnou */
        .hero-curtain, .hero-hint { display: none; }
        .hero-shade { opacity: 1; }
        .hero-wines { transform: none; }
        .wine-mini { opacity: 1; transform: none; }
    </style>`;

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const s = settings();
  const featured = featuredProducts(4);
  const dispatch = dispatchInfo();

  return (
    <SiteShell title={`${s.site_name} – ${s.tagline}`}>
      <section className={`hero${query.otevrit !== undefined ? ' is-open' : ''}`} data-hero="">
        <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} />
        <div className="hero-stage">
          <div className="hero-photo" data-hero-photo="">
            <img src={url(s.hero_image)} alt={`Vinice ${s.site_name}`} fetchPriority="high" />
            <div className="hero-shade" aria-hidden="true"></div>
            <div className="hero-caption">
              <p className="kicker light">{t('home.hero.kicker')}</p>
              <h1 className="hero-title">{t('home.hero.title')}</h1>
            </div>

            <div className="hero-wines" data-hero-wines="">
              <div className="hero-wines-head">
                <span className="kicker light">{t('home.featured.title')}</span>
                <a className="arrow-link light" href={url('/vina')}>Všechna vína <span aria-hidden="true">→</span></a>
              </div>
              <div className="hero-wine-grid">
                {featured.map((p, i) => (
                  <a key={p.id} className="wine-mini" href={url('/vino/' + p.slug)} style={{ '--i': i } as CSSProperties}>
                    <span className="wine-mini-img"><img src={productImage(p)} alt="" loading="lazy" /></span>
                    <span className="wine-mini-body">
                      {p.badge && <span className="badge">{p.badge}</span>}
                      <span className="wine-mini-name">{p.name}</span>
                      <span className="wine-mini-meta">{p.year} · {p.type} {p.taste}</span>
                      <span className="wine-mini-price">{money(Number(p.price))}</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <span className="hero-curtain left" aria-hidden="true"></span>
            <span className="hero-curtain right" aria-hidden="true"></span>
          </div>

          <button className="hero-hint" type="button" data-hero-open="">
            <span>{t('home.hero.hint')}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
        </div>

        <div className="wrap hero-cta">
          <a className="btn btn-small" href={url('/vina')}>{t('home.hero.button')} <span aria-hidden="true">→</span></a>
          <p className="hero-dispatch">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
            {' '}Nejbližší expedice <strong>{dispatch.dispatch_text}</strong>
          </p>
        </div>
      </section>

      <section className="cellar">
        <div className="wrap cellar-grid">
          <div className="cellar-photo reveal">
            <img src={url(s.cellar_image)} alt="Náš sklep" loading="lazy" />
          </div>
          <div className="cellar-text">
            <p className="kicker reveal">{t('home.cellar.kicker')}</p>
            <h2 className="reveal">{t('home.cellar.title')}</h2>
            <div className="prose reveal"><Paragraphs text={t('home.cellar.text')} /></div>
            <div className="cellar-links reveal">
              <a className="arrow-link big" href={url('/vina')}>{t('home.cellar.link1')} <span aria-hidden="true">→</span></a>
              <a className="arrow-link big" href={url('/galerie')}>{t('home.cellar.link2')} <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </div>
      </section>

      <section className="stay-panel">
        <div className="wrap stay-grid">
          <div className="stay-photo reveal">
            <img src={url(s.stay_image)} alt="Ubytování nad sklepem" loading="lazy" />
          </div>
          <div className="stay-text">
            <p className="kicker reveal">{t('home.stay.kicker')}</p>
            <h2 className="reveal">{t('home.stay.title')}</h2>
            <div className="prose reveal"><Paragraphs text={t('home.stay.text')} /></div>
            <p className="stay-price reveal">{s.stay_price}</p>
            <a className="btn btn-dark reveal" href={url('/ubytovani')}>{t('home.stay.button')}</a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
