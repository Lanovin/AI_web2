import SiteShell from '@/components/SiteShell';
import { CsrfField, Nl2br, Paragraphs } from '@/components/text';
import { settings, url } from '@/lib/store';
import { t } from '@/lib/texts';
import { getSid, csrfToken, updateSession } from '@/lib/session';

export default async function ContactPage() {
  const s = settings();
  const sid = await getSid();
  const old = updateSession(sid, (sess) => { const o = sess.old ?? {}; delete sess.old; return o; });
  const token = csrfToken(sid);
  const v = (k: string) => String(old[k] ?? '');

  return (
    <SiteShell title={`Kontakt – ${s.site_name}`}>
      <section className="wrap page-head">
        <p className="kicker reveal">Kontakt</p>
        <h1 className="reveal">{t('contact.title')}</h1>
        <p className="lead reveal">{t('contact.intro')}</p>
      </section>

      <section className="wrap contact-grid">
        <div className="contact-info">
          <div className="contact-block reveal">
            <h3>Napište nebo zavolejte</h3>
            <p className="big-link"><a href={`mailto:${s.email}`}>{s.email}</a></p>
            <p className="big-link"><a href={`tel:${s.phone.replace(/\s+/g, '')}`}>{s.phone}</a></p>
          </div>
          <div className="contact-block reveal">
            <h3>Kde nás najdete</h3>
            <p><Nl2br text={s.address} /></p>
            <div className="prose"><Paragraphs text={t('contact.hours')} /></div>
          </div>
          {s.ico && (
            <div className="contact-block reveal">
              <h3>Fakturační údaje</h3>
              <p className="muted">IČO {s.ico}{s.dic && <><br />DIČ {s.dic}</>}</p>
            </div>
          )}
        </div>

        <form method="post" action={url('/kontakt')} className="card form-card reveal" id="formular" noValidate>
          <CsrfField token={token} />
          <input type="text" name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <h3>Zpráva</h3>
          <div className="field-grid">
            <label className="field"><span>Jméno *</span><input type="text" name="name" required defaultValue={v('name')} /></label>
            <label className="field"><span>E-mail *</span><input type="email" name="email" required defaultValue={v('email')} /></label>
            <label className="field wide"><span>Zpráva *</span><textarea name="message" rows={5} required defaultValue={v('message')} /></label>
          </div>
          <button className="btn btn-dark" type="submit">Odeslat zprávu</button>
        </form>
      </section>

      {s.map_embed && (
        <section className="wrap section-gap">
          <div className="map reveal"><iframe src={s.map_embed} loading="lazy" title="Mapa" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe></div>
        </section>
      )}
    </SiteShell>
  );
}
