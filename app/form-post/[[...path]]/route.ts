import { FormContext, Halt } from '@/lib/form';
import * as site from '@/lib/actions/site';
import * as admin from '@/lib/actions/admin';

type Handler = (c: FormContext, ...params: string[]) => Promise<void>;

/**
 * Obsluha všech POST formulářů. proxy.ts sem interně přesměruje POST
 * na původní adresu (např. /kontakt → /form-post/kontakt).
 */
const ROUTES: [RegExp, Handler][] = [
  // Veřejný web
  [/^\/kontakt$/, site.contactSubmit],
  [/^\/ubytovani$/, site.staySubmit],
  // Obchod
  [/^\/kosik\/pridat$/, site.cartAddAction],
  [/^\/kosik\/upravit$/, site.cartUpdateAction],
  [/^\/pokladna$/, site.checkoutSubmit],
  // Administrace
  [/^\/admin\/login$/, admin.adminLoginSubmit],
  [/^\/admin\/logout$/, admin.adminLogout],
  [/^\/admin\/produkty\/poradi$/, admin.adminProductsSort],
  [/^\/admin\/produkt\/([^/]+)$/, admin.adminProductSave],
  [/^\/admin\/produkt\/([^/]+)\/smazat$/, admin.adminProductDelete],
  [/^\/admin\/texty$/, admin.adminTextsSave],
  [/^\/admin\/objednavka\/([^/]+)$/, admin.adminOrderUpdate],
  [/^\/admin\/galerie$/, admin.adminGalleryUpload],
  [/^\/admin\/galerie\/([^/]+)$/, admin.adminGalleryUpdate],
  [/^\/admin\/galerie\/([^/]+)\/smazat$/, admin.adminGalleryDelete],
  [/^\/admin\/nastaveni$/, admin.adminSettingsSave],
  [/^\/admin\/heslo$/, admin.adminPasswordSave],
];

export async function POST(req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path: parts = [] } = await params;
  const path = '/' + parts.map((p) => decodeURIComponent(p)).join('/');
  const search = new URL(req.url).search;

  for (const [regex, handler] of ROUTES) {
    const m = regex.exec(path.length > 1 ? path.replace(/\/+$/, '') : path);
    if (!m) continue;
    const c = await FormContext.create(req, path + search);
    try {
      await handler(c, ...m.slice(1));
      return c.finish(new Response(null, { status: 303, headers: { Location: '/' } }));
    } catch (err) {
      if (err instanceof Halt) return c.finish(err.response);
      throw err;
    }
  }
  return new Response('Stránka nenalezena', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
