import type { CSSProperties } from 'react';
import SiteShell from '@/components/SiteShell';
import { settings, gallery, url } from '@/lib/store';
import { t } from '@/lib/texts';

export default async function GalleryPage() {
  const photos = gallery();

  return (
    <SiteShell title={`${t('gallery.title')} – ${settings().site_name}`}>
      <section className="wrap page-head">
        <p className="kicker reveal">Galerie</p>
        <h1 className="reveal">{t('gallery.title')}</h1>
        <p className="lead reveal">{t('gallery.intro')}</p>
      </section>

      <section className="wrap">
        <div className="masonry">
          {photos.map((ph, i) => (
            <a key={ph.id} className="masonry-item reveal" style={{ '--i': i % 6 } as CSSProperties} href={url(ph.image)} data-lightbox="" data-caption={ph.caption}>
              <img src={url(ph.thumb ?? ph.image)} alt={ph.caption} loading="lazy" />
              {ph.caption !== '' && <span className="caption">{ph.caption}</span>}
            </a>
          ))}
        </div>
        {photos.length === 0 && <p className="muted">Fotky brzy doplníme.</p>}
      </section>
    </SiteShell>
  );
}
