import AdminShell from '@/components/AdminShell';
import { ordersAll, orderStatuses, products, hasStockLimit, stockOf, url } from '@/lib/store';
import { money, czDate, czDatetime, parseDay, ymd } from '@/lib/helpers';
import { dispatchInfo } from '@/lib/shipping';
import { requireAdmin } from '@/lib/admin';

export default async function AdminDashboard() {
  await requireAdmin();
  const all = ordersAll();
  const dispatch = dispatchInfo();
  const dispatchYmd = ymd(dispatch.dispatch);
  const forDispatch = all.filter((o) => ['paid', 'pending'].includes(o.status) && (o.dispatch_date ?? '') <= dispatchYmd);
  const pending = all.filter((o) => o.status === 'pending');
  const lowStock = products(false).filter((p) => hasStockLimit(p) && stockOf(p) <= 6);
  const orders = all.slice(0, 8);
  const st = orderStatuses();

  return (
    <AdminShell title="Přehled">
      <header className="admin-head">
        <h1>Přehled</h1>
        <a className="btn" href={url('/admin/produkt/novy')}>+ Nové víno</a>
      </header>

      <div className="tiles">
        <div className="tile accent">
          <span className="tile-label">Nejbližší expedice</span>
          <strong>{dispatch.dispatch_text}</strong>
          <span className="tile-sub">Objednávky do {czDate(dispatch.deadline)} · další {czDate(dispatch.next_after)}</span>
        </div>
        <div className="tile">
          <span className="tile-label">K odeslání v této expedici</span>
          <strong>{forDispatch.length}</strong>
          <span className="tile-sub">{pending.length} čeká na platbu</span>
        </div>
        <div className="tile">
          <span className="tile-label">Objednávek celkem</span>
          <strong>{all.length}</strong>
          <span className="tile-sub"><a href={url('/admin/objednavky')}>Zobrazit vše</a></span>
        </div>
        <div className={`tile ${lowStock.length ? 'warn' : ''}`}>
          <span className="tile-label">Dochází sklad</span>
          <strong>{lowStock.length}</strong>
          <span className="tile-sub">{lowStock.length ? lowStock.slice(0, 3).map((p) => `${p.name} (${stockOf(p)})`).join(', ') : 'Vše v pořádku'}</span>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head"><h2>Poslední objednávky</h2><a href={url('/admin/objednavky')}>Všechny →</a></div>
        {orders.length === 0 ? (
          <p className="muted">Zatím žádné objednávky. Až někdo objedná, uvidíte to tady.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Číslo</th><th>Datum</th><th>Zákazník</th><th>Celkem</th><th>Expedice</th><th>Stav</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><a href={url('/admin/objednavka/' + o.id)}><strong>{o.number}</strong></a></td>
                  <td>{czDatetime(o.created_at)}</td>
                  <td>{o.customer.name}</td>
                  <td>{money(o.total)}</td>
                  <td>{o.shipping_method === 'pickup' ? 'osobní odběr' : czDate(parseDay(o.dispatch_date))}</td>
                  <td><span className={`status status-${o.status}`}>{st[o.status] ?? o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </AdminShell>
  );
}
