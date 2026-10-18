import SiteShell from '@/components/SiteShell';
import { url } from '@/lib/store';
import { currentPath } from '@/lib/request';

export default async function NotFound() {
  const path = await currentPath();
  return (
    <SiteShell peekFlash title={path.startsWith('/vino/') ? 'Víno nenalezeno' : 'Stránka nenalezena'}>
      <section className="wrap page-head notfound">
        <p className="kicker">Chyba 404</p>
        <h1>Tady žádné víno neroste.</h1>
        <p className="lead">Stránka, kterou hledáte, neexistuje nebo byla přesunuta.</p>
        <a className="btn btn-dark" href={url('/')}>Zpět na úvod</a>
      </section>
    </SiteShell>
  );
}
