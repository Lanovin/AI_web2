import AdminShell from '@/components/AdminShell';
import { CsrfField } from '@/components/text';
import { url } from '@/lib/store';
import { requireAdmin } from '@/lib/admin';
import { csrfToken } from '@/lib/session';

export default async function AdminPassword() {
  const sid = await requireAdmin();
  const token = csrfToken(sid);

  return (
    <AdminShell title="Změna hesla">
      <header className="admin-head">
        <h1>Změna hesla</h1>
      </header>
      <form method="post" action={url('/admin/heslo')} className="panel narrow">
        <CsrfField token={token} />
        <label className="field"><span>Současné heslo</span><input type="password" name="current" required autoComplete="current-password" /></label>
        <label className="field"><span>Nové heslo (min. 8 znaků)</span><input type="password" name="new" required minLength={8} autoComplete="new-password" /></label>
        <label className="field"><span>Nové heslo znovu</span><input type="password" name="confirm" required minLength={8} autoComplete="new-password" /></label>
        <button className="btn" type="submit">Změnit heslo</button>
      </form>
    </AdminShell>
  );
}
