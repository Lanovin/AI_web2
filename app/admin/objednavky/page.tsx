import AdminShell from '@/components/AdminShell';
import { ordersAll, orderStatuses, url } from '@/lib/store';
import { money, czDate, czDatetime, parseDay } from '@/lib/helpers';
import { requireAdmin } from '@/lib/admin';

export default async function AdminOrders({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const query = await searchParams;
  const status = typeof query.stav === 'string' ? query.stav : '';
  const st = orderStatuses();
  let orders = ordersAll();
  if (status !== '' && st[status] !== undefined) orders = orders.filter((o) => o.status === status);

  return (
    <AdminShell title="Objednávky">
      <header className="admin-head">
        <h1>Objednávky</h1>
      </header>

      <nav className="subnav">
        <a href={url('/admin/objednavky')} aria-current={status === '' ? 'true' : undefined}>Všechny</a>
        {Object.entries(st).map(([key, label]) => (
          <a key={key} href={url('/admin/objednavky?stav=' + key)} aria-current={status === key ? 'true' : undefined}>{label}</a>
        ))}
      </nav>

      <section className="panel">
        {orders.length === 0 ? (
          <p className="muted">Žádné objednávky.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Číslo</th><th>Datum</th><th>Zákazník</th><th>Položky</th><th>Celkem</th><th>Platba</th><th>Expedice</th><th>Stav</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><a href={url('/admin/objednavka/' + o.id)}><strong>{o.number}</strong></a></td>
                  <td>{czDatetime(o.created_at)}</td>
                  <td>{o.customer.name}<br /><span className="muted small">{o.customer.email}</span></td>
                  <td>{o.items.reduce((n, i) => n + Number(i.qty), 0)} ks</td>
                  <td>{money(o.total)}</td>
                  <td>{o.payment_method === 'card' ? 'karta' : 'převod'}</td>
                  <td>{o.shipping_method === 'pickup' ? 'odběr' : czDate(parseDay(o.dispatch_date))}</td>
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
