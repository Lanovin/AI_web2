import SiteShell from '@/components/SiteShell';
import { CsrfField, Paragraphs } from '@/components/text';
import { settings, url } from '@/lib/store';
import { t } from '@/lib/texts';
import { getSid, csrfToken, updateSession } from '@/lib/session';

export default async function StayPage() {
  const s = settings();
  const sid = await getSid();
  const old = updateSession(sid, (sess) => { const o = sess.old ?? {}; delete sess.old; return o; });
  const token = csrfToken(sid);
  const features = t('stay.features').split('\n').map((f) => f.trim()).filter((f) => f !== '');
  const v = (k: string, d: string | number = '') => String(old[k] ?? d);

  return (
    <SiteShell title={`${t('stay.title')} – ${s.site_name}`}>
      <section className="wrap page-head">
        <p className="kicker reveal">Ubytování</p>
        <h1 className="reveal">{t('stay.title')}</h1>
        <p className="lead reveal">{t('stay.lead')}</p>
      </section>

      <section className="wrap stay-page-grid">
        <div className="stay-page-photo reveal">
          <img src={url(s.stay_image)} alt="Ubytování nad sklepem" loading="lazy" />
        </div>
        <div className="stay-page-text">
          <div className="prose reveal"><Paragraphs text={t('stay.text')} /></div>
          <ul className="features reveal">
            {features.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
          <p className="stay-price reveal">{s.stay_price}</p>
          {s.stay_booking_url ? (
            <a className="btn btn-dark reveal" href={s.stay_booking_url} target="_blank" rel="noopener">Rezervovat online</a>
          ) : (
            <a className="btn btn-dark reveal" href="#rezervace">Poslat poptávku</a>
          )}
        </div>
      </section>

      <section className="stay-panel" id="rezervace">
        <div className="wrap">
          <div className="section-head">
            <h2>Poptávka termínu</h2>
            <p className="muted">Ozveme se do dvou dnů s potvrzením.</p>
          </div>
          <form method="post" action={url('/ubytovani')} className="card form-card reveal" noValidate>
            <CsrfField token={token} />
            <input type="text" name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="field-grid">
              <label className="field"><span>Jméno *</span><input type="text" name="name" required defaultValue={v('name')} /></label>
              <label className="field"><span>E-mail *</span><input type="email" name="email" required defaultValue={v('email')} /></label>
              <label className="field"><span>Telefon</span><input type="tel" name="phone" defaultValue={v('phone')} /></label>
              <label className="field"><span>Počet hostů</span><input type="number" name="guests" min={1} max={6} defaultValue={v('guests', 2)} /></label>
              <label className="field"><span>Příjezd *</span><input type="date" name="date_from" required defaultValue={v('from')} /></label>
              <label className="field"><span>Odjezd</span><input type="date" name="date_to" defaultValue={v('to')} /></label>
              <label className="field wide"><span>Vzkaz</span><textarea name="message" rows={3} defaultValue={v('note')} /></label>
            </div>
            <button className="btn btn-dark" type="submit">Odeslat poptávku</button>
          </form>
        </div>
      </section>
    </SiteShell>
  );
}
