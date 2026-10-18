import type { ReactNode } from 'react';
import { settings, url } from '@/lib/store';
import { getSid, flashPull, csrfToken } from '@/lib/session';
import { currentPath } from '@/lib/request';
import { adminUsesDefaultPassword } from '@/lib/admin';
import { CsrfField } from './text';
import AdminScripts from './AdminScripts';

const NAV: [string, string][] = [
  ['/admin', 'Přehled'],
  ['/admin/objednavky', 'Objednávky'],
  ['/admin/produkty', 'Vína'],
  ['/admin/texty', 'Texty'],
  ['/admin/galerie', 'Galerie'],
  ['/admin/nastaveni', 'Nastavení'],
];

/** Layout administrace (postranní menu, upozornění, flash zprávy) */
export default async function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  const sid = await getSid();
  const current = await currentPath();
  const active = (href: string) => href === '/admin'
    ? current === '/admin'
    : current.startsWith(href)
      || (href === '/admin/produkty' && current.startsWith('/admin/produkt/'))
      || (href === '/admin/objednavky' && current.startsWith('/admin/objednavka/'));
  const defaultPassword = adminUsesDefaultPassword();
  const flashes = flashPull(sid);
  const token = csrfToken(sid);

  return (
    <>
      <title>{`${title} – administrace`}</title>
      <div className="admin">
        <aside className="admin-side">
          <a className="admin-brand" href={url('/admin')}>{settings().site_name.toLowerCase()} <small>administrace</small></a>
          <nav>
            {NAV.map(([href, label]) => (
              <a key={href} href={url(href)} aria-current={active(href) ? 'page' : undefined}>{label}</a>
            ))}
          </nav>
          <div className="admin-side-foot">
            <a href={url('/')} target="_blank" rel="noopener">Zobrazit web ↗</a>
            <a href={url('/admin/heslo')}>Změna hesla</a>
            <form method="post" action={url('/admin/logout')}><CsrfField token={token} /><button type="submit" className="link">Odhlásit</button></form>
          </div>
        </aside>

        <main className="admin-main">
          {defaultPassword && (
            <div className="flash flash-error">Stále používáte výchozí heslo <strong>admin</strong>. <a href={url('/admin/heslo')}>Změňte ho</a>, než web pustíte ven.</div>
          )}
          {flashes.map((f, i) => (
            <div key={i} className={`flash flash-${f.type}`}>{f.message}</div>
          ))}
          {children}
        </main>
      </div>
      <AdminScripts />
    </>
  );
}

/** Holý layout (přihlášení) */
export async function BareShell({ title, children }: { title: string; children: ReactNode }) {
  const flashes = flashPull(await getSid());
  return (
    <>
      <title>{`${title} – administrace`}</title>
      <main className="bare-main">
        {flashes.map((f, i) => (
          <div key={i} className={`flash flash-${f.type}`}>{f.message}</div>
        ))}
        {children}
      </main>
    </>
  );
}
