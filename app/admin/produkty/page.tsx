import AdminShell from '@/components/AdminShell';
import { CsrfField } from '@/components/text';
import { products, productImage, hasStockLimit, stockOf, url } from '@/lib/store';
import { money } from '@/lib/helpers';
import { requireAdmin } from '@/lib/admin';
import { csrfToken } from '@/lib/session';

export default async function AdminProducts() {
  const sid = await requireAdmin();
  const items = products(false);
  const token = csrfToken(sid);

  return (
    <AdminShell title="Vína">
      <header className="admin-head">
        <h1>Vína</h1>
        <a className="btn" href={url('/admin/produkt/novy')}>+ Nové víno</a>
      </header>

      <form method="post" action={url('/admin/produkty/poradi')} className="panel" data-sortable="">
        <CsrfField token={token} />
        <p className="muted small">Pořadí změníte tlačítky ▲▼ a uložíte. Vína označená jako „na úvodní stránce“ se zobrazují v hlavní nabídce (první 4).</p>
        <table className="table">
          <thead><tr><th></th><th>Víno</th><th>Typ</th><th>Cena</th><th>Sklad</th><th>Úvod</th><th>Aktivní</th><th></th></tr></thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td className="sort-cell">
                  <input type="hidden" name="order[]" value={p.id} />
                  <button type="button" className="mini" data-move="up" aria-label="Nahoru">▲</button>
                  {' '}<button type="button" className="mini" data-move="down" aria-label="Dolů">▼</button>
                </td>
                <td className="product-cell">
                  <img src={productImage(p)} alt="" />
                  {' '}<a href={url('/admin/produkt/' + p.id)}><strong>{p.name} {p.year}</strong></a>
                  {p.badge && <>{' '}<span className="tag">{p.badge}</span></>}
                </td>
                <td>{p.type}, {p.taste}</td>
                <td>{money(Number(p.price))}</td>
                <td>{hasStockLimit(p) ? stockOf(p) : '∞'}</td>
                <td>{p.featured ? '●' : ''}</td>
                <td>{p.active ? 'ano' : <span className="muted">ne</span>}</td>
                <td><a className="btn btn-ghost btn-small" href={url('/admin/produkt/' + p.id)}>Upravit</a></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="panel-foot"><button className="btn" type="submit">Uložit pořadí</button></div>
      </form>
    </AdminShell>
  );
}
