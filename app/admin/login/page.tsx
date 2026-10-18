import { redirect } from 'next/navigation';
import { BareShell } from '@/components/AdminShell';
import { CsrfField } from '@/components/text';
import { settings, url } from '@/lib/store';
import { getSid, readSession, csrfToken } from '@/lib/session';

export default async function AdminLogin() {
  const sid = await getSid();
  if (readSession(sid).admin) redirect('/admin');
  const token = csrfToken(sid);

  return (
    <BareShell title="Přihlášení">
      <form method="post" action={url('/admin/login')} className="login-card">
        <CsrfField token={token} />
        <p className="admin-brand">{settings().site_name.toLowerCase()} <small>administrace</small></p>
        <label className="field"><span>Uživatel</span><input type="text" name="username" required autoFocus autoComplete="username" /></label>
        <label className="field"><span>Heslo</span><input type="password" name="password" required autoComplete="current-password" /></label>
        <button className="btn" type="submit">Přihlásit</button>
        <p className="muted small"><a href={url('/')}>← Zpět na web</a></p>
      </form>
    </BareShell>
  );
}
