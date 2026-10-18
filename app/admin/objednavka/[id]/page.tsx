import { redirect } from 'next/navigation';
import AdminShell from '@/components/AdminShell';
import { CsrfField, Nl2br } from '@/components/text';
import { orderLoad, orderStatuses, url } from '@/lib/store';
import { money, czDate, czDatetime, czDateWeekday, parseDay } from '@/lib/helpers';
import { requireAdmin } from '@/lib/admin';
import { csrfToken } from '@/lib/session';

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const sid = await requireAdmin();
  const { id } = await params;
  const o = orderLoad(decodeURIComponent(id));
  if (!o) redirect('/admin/objednavky');
  const c = o.customer;
  const st = orderStatuses();
  const token = csrfToken(sid);

  return (
    <AdminShell title={`Objednávka ${o.number}`}>
      <header className="admin-head">
        <h1>Objednávka {o.number} <span className={`status status-${o.status}`}>{st[o.status] ?? o.status}</span></h1>
        <a className="btn btn-ghost" href={url('/admin/objednavky')}>← Zpět</a>
      </header>

      <div className="form-grid">
        <div>
          <section className="panel">
            <h2>Položky</h2>
            <table className="table">
              <tbody>
                {o.items.map((item, i) => (
                  <tr key={i}><td>{item.qty}× {item.name} {item.year}</td><td className="right">{money(item.total)}</td></tr>
                ))}
                <tr><td>Doprava ({o.shipping_method === 'pickup' ? 'osobní odběr' : 'balík'})</td><td className="right">{money(o.shipping)}</td></tr>
                <tr><td><strong>Celkem</strong></td><td className="right"><strong>{money(o.total)}</strong></td></tr>
              </tbody>
            </table>
          </section>

          <section className="panel">
            <h2>Zákazník</h2>
            <p><strong>{c.name}</strong><br />
              <a href={`mailto:${c.email}`}>{c.email}</a> · <a href={`tel:${c.phone}`}>{c.phone}</a></p>
            {o.shipping_method === 'delivery' ? (
              <p>{c.street}<br />{c.zip} {c.city}</p>
            ) : (
              <p className="muted">Osobní odběr ve sklepě.</p>
            )}
            {o.note !== '' && <p><strong>Poznámka zákazníka:</strong><br /><Nl2br text={o.note} /></p>}
          </section>
        </div>

        <div className="side-col">
          <section className="panel">
            <h2>Info</h2>
            <dl className="dl">
              <dt>Vytvořeno</dt><dd>{czDatetime(o.created_at)}</dd>
              <dt>Platba</dt><dd>{o.payment_method === 'card' ? 'kartou (Stripe)' : `převodem, VS ${o.number}`}</dd>
              {o.paid_at && <><dt>Zaplaceno</dt><dd>{czDatetime(o.paid_at)} ({o.paid_via ?? ''})</dd></>}
              <dt>Expedice</dt><dd>{czDateWeekday(parseDay(o.dispatch_date))}</dd>
              <dt>Slíbeno doručení</dt><dd>{czDate(parseDay(o.delivery_from))} – {czDate(parseDay(o.delivery_to))}</dd>
              {o.stripe_session_id && <><dt>Stripe</dt><dd className="small">{o.stripe_session_id}</dd></>}
            </dl>
          </section>

          <form method="post" action={url('/admin/objednavka/' + o.id)} className="panel">
            <CsrfField token={token} />
            <h2>Vyřízení</h2>
            <label className="field"><span>Stav</span>
              <select name="status" defaultValue={o.status}>
                {Object.entries(st).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            {o.status === 'pending' && o.payment_method === 'transfer' && (
              <p className="muted small">Až přijde platba na účet, přepněte na „Zaplaceno“ – zákazníkovi odejde potvrzení.</p>
            )}
            <label className="field"><span>Číslo zásilky / sledování</span><input type="text" name="tracking" defaultValue={o.tracking ?? ''} /></label>
            <label className="field"><span>Interní poznámka</span><textarea name="admin_note" rows={3} defaultValue={o.admin_note ?? ''} /></label>
            <button className="btn" type="submit">Uložit</button>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
