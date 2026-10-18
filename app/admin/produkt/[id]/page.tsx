import { redirect } from 'next/navigation';
import AdminShell from '@/components/AdminShell';
import { CsrfField } from '@/components/text';
import { productById, productImage, url, type Product } from '@/lib/store';
import { currentYear } from '@/lib/helpers';
import { requireAdmin } from '@/lib/admin';
import { csrfToken } from '@/lib/session';

export default async function AdminProductForm({ params }: { params: Promise<{ id: string }> }) {
  const sid = await requireAdmin();
  const { id } = await params;
  const isNew = id === 'novy';
  const p: Product | null = isNew ? {
    id: '', name: '', year: currentYear() - 1, type: 'bílé', taste: 'suché',
    price: 0, image: '', volume: '0,75 l', alcohol: '12,5 %', short: '',
    description: '', featured: false, badge: '', stock: 0, active: true, slug: '', sort: 0,
  } : productById(decodeURIComponent(id));
  if (!p) redirect('/admin/produkty');
  const token = csrfToken(sid);

  return (
    <AdminShell title={isNew ? 'Nové víno' : 'Upravit víno'}>
      <header className="admin-head">
        <h1>{isNew ? 'Nové víno' : `${p.name} ${p.year}`}</h1>
        <a className="btn btn-ghost" href={url('/admin/produkty')}>← Zpět na seznam</a>
      </header>

      <form method="post" action={url('/admin/produkt/' + (isNew ? 'novy' : p.id))} encType="multipart/form-data" className="form-grid">
        <CsrfField token={token} />
        <div className="panel">
          <h2>Základní údaje</h2>
          <div className="field-grid">
            <label className="field"><span>Název (odrůda) *</span><input type="text" name="name" defaultValue={p.name} required /></label>
            <label className="field"><span>Ročník</span><input type="number" name="year" defaultValue={p.year} min={1990} max={2100} /></label>
            <label className="field"><span>Typ</span>
              <select name="type" defaultValue={p.type}>
                {['bílé', 'červené', 'růžové'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className="field"><span>Chuť</span>
              <select name="taste" defaultValue={p.taste}>
                {['suché', 'polosuché', 'polosladké', 'sladké'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className="field"><span>Cena (Kč) *</span><input type="number" name="price" defaultValue={p.price} min={0} required /></label>
            <label className="field"><span>Skladem (ks) – prázdné = neomezeno</span><input type="number" name="stock" defaultValue={p.stock === null ? '' : String(p.stock)} min={0} /></label>
            <label className="field"><span>Objem</span><input type="text" name="volume" defaultValue={p.volume} /></label>
            <label className="field"><span>Alkohol</span><input type="text" name="alcohol" defaultValue={p.alcohol} placeholder="12,5 %" /></label>
            <label className="field wide"><span>Krátký popis (jedna věta na kartě)</span><input type="text" name="short" defaultValue={p.short} /></label>
            <label className="field wide"><span>Popis (prázdný řádek = nový odstavec)</span><textarea name="description" rows={8} defaultValue={p.description} /></label>
          </div>
        </div>

        <div className="side-col">
          <div className="panel">
            <h2>Fotka láhve</h2>
            <div className="img-preview"><img src={productImage(p)} alt="" /></div>
            <label className="field"><span>Nahrát novou (PNG s průhledným pozadím vypadá nejlépe)</span><input type="file" name="image" accept="image/*" /></label>
            {p.image && <label className="check"><input type="checkbox" name="remove_image" /> <span>Odebrat fotku</span></label>}
          </div>
          <div className="panel">
            <h2>Zobrazení</h2>
            <label className="check"><input type="checkbox" name="active" defaultChecked={!!p.active} /> <span>Aktivní (zobrazuje se v e-shopu)</span></label>
            <label className="check"><input type="checkbox" name="featured" defaultChecked={!!p.featured} /> <span>Na úvodní stránce</span></label>
            <label className="field"><span>Štítek (např. Novinka, Podzimní tip)</span><input type="text" name="badge" defaultValue={p.badge} /></label>
          </div>
          <div className="panel-actions">
            <button className="btn" type="submit">Uložit</button>
          </div>
        </div>
      </form>

      {!isNew && (
        <form method="post" action={url('/admin/produkt/' + p.id + '/smazat')} className="danger-zone" data-confirm="Opravdu smazat toto víno? Tohle nejde vrátit.">
          <CsrfField token={token} />
          <button className="btn btn-danger btn-small" type="submit">Smazat víno</button>
        </form>
      )}
    </AdminShell>
  );
}
