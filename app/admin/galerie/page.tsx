import AdminShell from '@/components/AdminShell';
import { CsrfField } from '@/components/text';
import { gallery, url } from '@/lib/store';
import { requireAdmin } from '@/lib/admin';
import { csrfToken } from '@/lib/session';

export default async function AdminGallery() {
  const sid = await requireAdmin();
  const photos = gallery();
  const token = csrfToken(sid);

  return (
    <AdminShell title="Galerie">
      <header className="admin-head">
        <h1>Galerie</h1>
      </header>

      <form method="post" action={url('/admin/galerie')} encType="multipart/form-data" className="panel">
        <CsrfField token={token} />
        <h2>Nahrát fotky</h2>
        <p className="muted small">Můžete vybrat víc souborů najednou. Fotky se automaticky zmenší.</p>
        <div className="inline-form">
          <input type="file" name="photos[]" accept="image/*" multiple required />
          {' '}<button className="btn" type="submit">Nahrát</button>
        </div>
      </form>

      <div className="gallery-admin">
        {photos.map((ph) => (
          <form key={ph.id} method="post" action={url('/admin/galerie/' + ph.id)} className="gallery-admin-item">
            <CsrfField token={token} />
            <img src={url(ph.thumb ?? ph.image)} alt="" />
            <input type="text" name="caption" defaultValue={ph.caption} placeholder="Popisek" />
            <div className="gallery-admin-actions">
              <button type="submit" name="move" value="up" className="mini" aria-label="Posunout dopředu">◀</button>
              {' '}<button type="submit" name="move" value="down" className="mini" aria-label="Posunout dozadu">▶</button>
              {' '}<button type="submit" className="btn btn-small">Uložit</button>
              {' '}<button type="submit" className="btn btn-danger btn-small" formAction={url('/admin/galerie/' + ph.id + '/smazat')} data-confirm="Odebrat fotku z galerie?">Odebrat</button>
            </div>
          </form>
        ))}
      </div>
    </AdminShell>
  );
}
