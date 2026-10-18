import type { CSSProperties } from 'react';
import SiteShell from '@/components/SiteShell';
import { Paragraphs } from '@/components/text';
import { settings, gallery, url } from '@/lib/store';
import { t } from '@/lib/texts';

export default async function AboutPage() {
  const s = settings();
  const photos = gallery().slice(0, 3);

  return (
    <SiteShell title={`${t('about.title')} – ${s.site_name}`}>
      <section className="wrap page-head">
        <p className="kicker reveal">Kdo jsme</p>
        <h1 className="reveal">{t('about.title')}</h1>
        <p className="lead reveal">{t('about.lead')}</p>
      </section>

      <section className="wrap about-grid">
        <div className="about-photo reveal">
          <img src={url(s.about_image)} alt="Rodina před sklepem" loading="lazy" />
        </div>
        <div className="about-text">
          <div className="prose reveal"><Paragraphs text={t('about.text')} /></div>
          <dl className="stats reveal">
            <div><dt>{t('about.stat1_value')}</dt><dd>{t('about.stat1_label')}</dd></div>
            <div><dt>{t('about.stat2_value')}</dt><dd>{t('about.stat2_label')}</dd></div>
            <div><dt>{t('about.stat3_value')}</dt><dd>{t('about.stat3_label')}</dd></div>
          </dl>
          <div className="cellar-links reveal">
            <a className="arrow-link big" href={url('/vina')}>Naše vína <span aria-hidden="true">→</span></a>
            <a className="arrow-link big" href={url('/kontakt')}>Domluvit degustaci <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>

      {photos.length > 0 && (
        <section className="wrap section-gap">
          <div className="section-head">
            <h2>Z vinice a ze sklepa</h2>
            <a className="arrow-link" href={url('/galerie')}>Celá galerie <span aria-hidden="true">→</span></a>
          </div>
          <div className="photo-strip">
            {photos.map((ph, i) => (
              <a key={ph.id} className="photo-strip-item reveal" style={{ '--i': i } as CSSProperties} href={url(ph.image)} data-lightbox="" data-caption={ph.caption}>
                <img src={url(ph.thumb ?? ph.image)} alt={ph.caption} loading="lazy" />
              </a>
            ))}
          </div>
        </section>
      )}
    </SiteShell>
  );
}
