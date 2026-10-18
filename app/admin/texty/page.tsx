import AdminShell from '@/components/AdminShell';
import { CsrfField } from '@/components/text';
import { url } from '@/lib/store';
import { textDefinitions, t } from '@/lib/texts';
import { slugify } from '@/lib/helpers';
import { requireAdmin } from '@/lib/admin';
import { csrfToken } from '@/lib/session';

type Field = { key: string; label: string; def: string; type: string; value: string };

export default async function AdminTexts() {
  const sid = await requireAdmin();
  const groups = new Map<string, Field[]>();
  for (const [key, [group, label, def, type]] of Object.entries(textDefinitions())) {
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push({ key, label, def, type, value: t(key) });
  }
  const token = csrfToken(sid);

  return (
    <AdminShell title="Texty">
      <header className="admin-head">
        <h1>Texty webu</h1>
      </header>
      <p className="muted">Každý text na webu můžete přepsat. Prázdné pole = použije se výchozí text. Změny se projeví hned po uložení.</p>

      <nav className="subnav">
        {[...groups.keys()].map((group) => <a key={group} href={'#' + slugify(group)}>{group}</a>)}
      </nav>

      <form method="post" action={url('/admin/texty')}>
        <CsrfField token={token} />
        {[...groups.entries()].map(([group, fields]) => (
          <section key={group} className="panel" id={slugify(group)}>
            <h2>{group}</h2>
            {fields.map((f) => (
              <label key={f.key} className="field">
                <span>{f.label}</span>
                {f.type === 'textarea' ? (
                  <textarea name={`t[${f.key}]`} rows={Math.min(10, Math.max(3, (f.value.match(/\n/g)?.length ?? 0) + 2))} defaultValue={f.value} />
                ) : (
                  <input type="text" name={`t[${f.key}]`} defaultValue={f.value} />
                )}
              </label>
            ))}
          </section>
        ))}
        <div className="sticky-actions"><button className="btn" type="submit">Uložit všechny texty</button></div>
      </form>
    </AdminShell>
  );
}
