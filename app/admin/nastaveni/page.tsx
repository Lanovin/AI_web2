import AdminShell from '@/components/AdminShell';
import { CsrfField } from '@/components/text';
import { settings, url, type Settings } from '@/lib/store';
import { czDate } from '@/lib/helpers';
import { dispatchInfo } from '@/lib/shipping';
import { config } from '@/lib/config';
import { requireAdmin } from '@/lib/admin';
import { csrfToken } from '@/lib/session';

const IMAGES: [keyof Settings, string][] = [
  ['logo', 'Logo (PNG/SVG s průhledným pozadím; prázdné = text)'],
  ['hero_image', 'Hlavní fotka na úvodu (na šířku)'],
  ['cellar_image', 'Fotka sklepa (úvod)'],
  ['stay_image', 'Fotka ubytování (na výšku)'],
  ['about_image', 'Fotka na stránce O nás'],
];

export default async function AdminSettings() {
  const sid = await requireAdmin();
  const s = settings();
  const dispatch = dispatchInfo();
  const stripeConfigured = config.stripe_secret_key !== '';
  const resendConfigured = config.resend_api_key !== '';
  const token = csrfToken(sid);
  const str = (v: unknown) => String(v ?? '');

  return (
    <AdminShell title="Nastavení">
      <header className="admin-head">
        <h1>Nastavení</h1>
      </header>

      <nav className="subnav">
        <a href="#kontakt">Kontakt</a><a href="#expedice">Expedice</a><a href="#doprava">Doprava a platba</a><a href="#ubytovani">Ubytování</a><a href="#obrazky">Obrázky</a><a href="#sluzby">Služby</a>
      </nav>

      <form method="post" action={url('/admin/nastaveni')} encType="multipart/form-data">
        <CsrfField token={token} />

        <section className="panel" id="kontakt">
          <h2>Vinařství a kontakt</h2>
          <div className="field-grid">
            <label className="field"><span>Název</span><input type="text" name="site_name" defaultValue={s.site_name} /></label>
            <label className="field"><span>Podtitul</span><input type="text" name="tagline" defaultValue={s.tagline} /></label>
            <label className="field"><span>E-mail (sem chodí objednávky a zprávy)</span><input type="email" name="email" defaultValue={s.email} /></label>
            <label className="field"><span>Telefon</span><input type="text" name="phone" defaultValue={s.phone} /></label>
            <label className="field wide"><span>Adresa</span><input type="text" name="address" defaultValue={s.address} /></label>
            <label className="field"><span>IČO</span><input type="text" name="ico" defaultValue={s.ico} /></label>
            <label className="field"><span>DIČ</span><input type="text" name="dic" defaultValue={s.dic} /></label>
            <label className="field"><span>Instagram (odkaz)</span><input type="url" name="instagram" defaultValue={s.instagram} /></label>
            <label className="field"><span>Facebook (odkaz)</span><input type="url" name="facebook" defaultValue={s.facebook} /></label>
            <label className="field wide"><span>Mapa – adresa z Google Maps „Vložit mapu“ (src=&quot;…&quot;)</span><input type="url" name="map_embed" defaultValue={s.map_embed} placeholder="https://www.google.com/maps/embed?pb=…" /></label>
          </div>
        </section>

        <section className="panel" id="expedice">
          <h2>Expedice objednávek</h2>
          <p className="muted small">Objednávky posíláte jednou za X dní. Zadejte datum jedné konkrétní expedice (kotva) – od ní se dopočítávají všechny další termíny. Nejbližší expedice podle tohoto nastavení: <strong>{dispatch.dispatch_text}</strong>, další {czDate(dispatch.next_after)}.</p>
          <div className="field-grid">
            <label className="field"><span>Datum jedné expedice (kotva)</span><input type="date" name="dispatch_anchor" defaultValue={s.dispatch_anchor} /></label>
            <label className="field"><span>Interval (dní)</span><input type="number" name="dispatch_interval_days" defaultValue={str(s.dispatch_interval_days)} min={1} /></label>
            <label className="field"><span>Uzávěrka objednávek (dní před expedicí)</span><input type="number" name="dispatch_cutoff_days" defaultValue={str(s.dispatch_cutoff_days)} min={0} /></label>
            <label className="field"><span>Doručení nejdříve (dní po expedici)</span><input type="number" name="delivery_days_min" defaultValue={str(s.delivery_days_min)} min={0} /></label>
            <label className="field"><span>Doručení nejpozději (dní po expedici)</span><input type="number" name="delivery_days_max" defaultValue={str(s.delivery_days_max)} min={0} /></label>
          </div>
        </section>

        <section className="panel" id="doprava">
          <h2>Doprava a platba</h2>
          <div className="field-grid">
            <label className="field"><span>Cena dopravy (Kč)</span><input type="number" name="shipping_price" defaultValue={str(s.shipping_price)} min={0} /></label>
            <label className="field"><span>Doprava zdarma od (Kč, 0 = nikdy)</span><input type="number" name="free_shipping_from" defaultValue={str(s.free_shipping_from)} min={0} /></label>
            <label className="field wide"><span>Číslo účtu pro platbu převodem</span><input type="text" name="bank_account" defaultValue={s.bank_account} /></label>
          </div>
          <label className="check"><input type="checkbox" name="pickup_enabled" defaultChecked={!!s.pickup_enabled} /> <span>Nabízet osobní odběr ve sklepě</span></label>
          <label className="check"><input type="checkbox" name="payment_card" defaultChecked={!!s.payment_card} /> <span>Platba kartou (Stripe) {stripeConfigured ? '' : <>– <em>klíče nejsou nastavené v proměnných prostředí, karta se zákazníkům nenabídne</em></>}</span></label>
          <label className="check"><input type="checkbox" name="payment_transfer" defaultChecked={!!s.payment_transfer} /> <span>Platba bankovním převodem</span></label>
        </section>

        <section className="panel" id="ubytovani">
          <h2>Ubytování</h2>
          <div className="field-grid">
            <label className="field"><span>Cena (text, např. „od 1 200 Kč / noc“)</span><input type="text" name="stay_price" defaultValue={s.stay_price} /></label>
            <label className="field"><span>Odkaz na externí rezervaci (Booking, Airbnb…) – prázdné = poptávkový formulář</span><input type="url" name="stay_booking_url" defaultValue={s.stay_booking_url} /></label>
          </div>
        </section>

        <section className="panel" id="obrazky">
          <h2>Obrázky webu</h2>
          <div className="img-fields">
            {IMAGES.map(([key, label]) => (
              <div key={key} className="img-field">
                <div className="img-preview small">{s[key] ? <img src={url(String(s[key]))} alt="" /> : <span className="muted">bez obrázku</span>}</div>
                <label className="field"><span>{label}</span><input type="file" name={key} accept="image/*" /></label>
                {s[key] ? <label className="check"><input type="checkbox" name={'remove_' + key} /> <span>Odebrat</span></label> : null}
              </div>
            ))}
          </div>
        </section>

        <section className="panel" id="sluzby">
          <h2>Napojené služby</h2>
          <dl className="dl">
            <dt>Stripe (platby kartou)</dt><dd>{stripeConfigured ? <span className="status status-paid">nastaveno</span> : <><span className="status status-pending">chybí klíč</span> – doplňte STRIPE_SECRET_KEY do proměnných prostředí (.env.local)</>}</dd>
            <dt>Resend (e-maily)</dt><dd>{resendConfigured ? <span className="status status-paid">nastaveno</span> : <><span className="status status-pending">chybí klíč</span> – e-maily se zatím jen zapisují do data/mail.log</>}</dd>
          </dl>
        </section>

        <div className="sticky-actions"><button className="btn" type="submit">Uložit nastavení</button></div>
      </form>
    </AdminShell>
  );
}
