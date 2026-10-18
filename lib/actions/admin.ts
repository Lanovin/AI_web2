import type { FormContext } from '../form';
import {
  Store, settings, users, verifyPassword, hashPassword, orderLoad, orderSave, orderStatuses, newId,
  type Product, type GalleryItem, type Settings,
} from '../store';
import { textDefinitions } from '../texts';
import { slugify, plural, currentYear, nowIso } from '../helpers';
import { uploadImage, makeThumb } from '../images';
import { orderMarkPaid } from '../stripe';

/* ---------- Přihlášení ---------- */

/** Vyžaduje přihlášeného správce; jinak přesměruje na přihlášení */
export function adminRequire(c: FormContext): void {
  if (!c.session().admin) {
    c.updateSession((s) => { s.admin_after_login = c.uri; });
    c.redirect('/admin/login');
  }
}

export async function adminLoginSubmit(c: FormContext) {
  c.csrfCheck();
  const user = c.post('username');
  const pass = c.post('password');

  // Jednoduchá ochrana proti hádání hesla
  const attempts = c.session().login_attempts ?? 0;
  if (attempts >= 8) {
    c.flash('error', 'Příliš mnoho pokusů. Zavřete prohlížeč a zkuste to za chvíli.');
    c.redirect('/admin/login');
  }

  const hash = Object.prototype.hasOwnProperty.call(users(), user) ? users()[user]?.password : null;
  if (hash && verifyPassword(pass, hash)) {
    c.regenerate();
    const after = c.updateSession((s) => {
      s.admin = user;
      s.login_attempts = 0;
      const a = s.admin_after_login ?? '/admin';
      delete s.admin_after_login;
      return a;
    });
    c.redirect(after.startsWith('/admin') ? after : '/admin');
  }
  c.updateSession((s) => { s.login_attempts = attempts + 1; });
  c.flash('error', 'Špatné jméno nebo heslo.');
  c.redirect('/admin/login');
}

export async function adminLogout(c: FormContext) {
  c.csrfCheck();
  c.updateSession((s) => { delete s.admin; });
  c.regenerate();
  c.redirect('/admin/login');
}

/* ---------- Produkty ---------- */

export async function adminProductsSort(c: FormContext) {
  adminRequire(c);
  c.csrfCheck();
  const order = c.list('order').filter((v): v is string => typeof v === 'string');
  Store.update<Product[]>('products', (items) => {
    for (const p of items) {
      const pos = order.indexOf(p.id);
      if (pos !== -1) p.sort = pos;
    }
    return items;
  }, []);
  c.flash('success', 'Pořadí uloženo.');
  c.redirect('/admin/produkty');
}

export async function adminProductSave(c: FormContext, id: string) {
  adminRequire(c);
  c.csrfCheck();

  const name = c.post('name');
  if (name === '') { c.flash('error', 'Název je povinný.'); c.redirect('/admin/produkt/' + id); }

  const upload = await uploadImage(c.form.get('image'), 'products', 1400);
  if (upload.error) { c.flash('error', upload.error); c.redirect('/admin/produkt/' + id); }
  const image = upload.path;

  const stockRaw = c.post('stock');
  const type = c.post('type');
  const data = {
    name,
    year: c.postInt('year', currentYear()),
    type: ['bílé', 'červené', 'růžové'].includes(type) ? type : 'bílé',
    taste: c.post('taste'),
    price: Math.max(0, c.postInt('price')),
    volume: c.post('volume', '0,75 l'),
    alcohol: c.post('alcohol'),
    short: c.post('short'),
    description: c.post('description'),
    featured: c.has('featured'),
    badge: c.post('badge'),
    stock: stockRaw === '' ? null : Math.max(0, Math.trunc(Number(stockRaw)) || 0),
    active: c.has('active'),
  };
  const removeImage = c.has('remove_image');

  Store.update<Product[]>('products', (items) => {
    const slugBase = slugify(data.name + ' ' + data.year);
    if (id === 'novy') {
      const fresh: Product = {
        ...data,
        id: newId('p_'),
        slug: slugBase,
        image: image ?? '',
        sort: items.length,
      };
      // unikátní slug
      const slugs = items.map((p) => p.slug);
      let i = 2;
      while (slugs.includes(fresh.slug)) fresh.slug = slugBase + '-' + i++;
      items.push(fresh);
    } else {
      for (let i = 0; i < items.length; i++) {
        if (items[i].id !== id) continue;
        items[i] = { ...items[i], ...data };
        if (image) items[i].image = image;
        if (removeImage && !image) items[i].image = '';
      }
    }
    return items;
  }, []);

  c.flash('success', 'Víno uloženo.');
  c.redirect('/admin/produkty');
}

export async function adminProductDelete(c: FormContext, id: string) {
  adminRequire(c);
  c.csrfCheck();
  Store.update<Product[]>('products', (items) => items.filter((p) => p.id !== id), []);
  c.flash('success', 'Víno smazáno.');
  c.redirect('/admin/produkty');
}

/* ---------- Texty ---------- */

export async function adminTextsSave(c: FormContext) {
  adminRequire(c);
  c.csrfCheck();
  const defs = textDefinitions();
  const values: Record<string, string> = {};
  for (const [key, raw] of Object.entries(c.map('t'))) {
    if (!defs[key]) continue;
    const value = raw.replace(/\r\n/g, '\n').trim();
    if (value !== '' && value !== defs[key][2]) values[key] = value;
  }
  Store.write('texts', values);
  c.flash('success', 'Texty uloženy.');
  c.redirect('/admin/texty' + (c.has('group') ? '#' + slugify(c.post('group')) : ''));
}

/* ---------- Objednávky ---------- */

export async function adminOrderUpdate(c: FormContext, id: string) {
  adminRequire(c);
  c.csrfCheck();
  let order = orderLoad(id);
  if (!order) c.redirect('/admin/objednavky');

  const status = c.post('status');
  if (orderStatuses()[status] !== undefined && status !== order.status) {
    if (status === 'paid' && order.status === 'pending') {
      order = await orderMarkPaid(order, 'admin');
    } else {
      order.status = status;
      if (status === 'shipped') order.shipped_at = nowIso();
    }
  }
  order.admin_note = c.post('admin_note');
  order.tracking = c.post('tracking');
  orderSave(order);
  c.flash('success', 'Objednávka uložena.');
  c.redirect('/admin/objednavka/' + id);
}

/* ---------- Galerie ---------- */

export async function adminGalleryUpload(c: FormContext) {
  adminRequire(c);
  c.csrfCheck();
  const files = c.list('photos');
  if (files.length === 0) c.redirect('/admin/galerie');

  let added = 0;
  for (const file of files) {
    const upload = await uploadImage(file, 'photos', 2000);
    if (!upload.path) continue;
    const imagePath = upload.path;
    const thumb = await makeThumb(imagePath, 800);
    Store.update<GalleryItem[]>('gallery', (g) => {
      g.push({ id: newId('g_'), image: imagePath, thumb, caption: '', sort: g.length });
      return g;
    }, []);
    added++;
  }
  c.flash('success', `Nahráno ${added} ${plural(added, 'fotka', 'fotky', 'fotek')}.`);
  c.redirect('/admin/galerie');
}

export async function adminGalleryUpdate(c: FormContext, id: string) {
  adminRequire(c);
  c.csrfCheck();
  const caption = c.post('caption');
  const dir = c.post('move');
  Store.update<GalleryItem[]>('gallery', (items) => {
    const g = [...items].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
    const i = g.findIndex((p) => p.id === id);
    if (i !== -1) {
      g[i].caption = caption;
      if (dir === 'up' && i > 0) [g[i - 1], g[i]] = [g[i], g[i - 1]];
      else if (dir === 'down' && i < g.length - 1) [g[i + 1], g[i]] = [g[i], g[i + 1]];
    }
    g.forEach((p, idx) => { p.sort = idx; });
    return g;
  }, []);
  c.redirect('/admin/galerie');
}

export async function adminGalleryDelete(c: FormContext, id: string) {
  adminRequire(c);
  c.csrfCheck();
  Store.update<GalleryItem[]>('gallery', (g) => g.filter((p) => p.id !== id), []);
  c.flash('success', 'Fotka odebrána z galerie.');
  c.redirect('/admin/galerie');
}

/* ---------- Nastavení ---------- */

export async function adminSettingsSave(c: FormContext) {
  adminRequire(c);
  c.csrfCheck();
  const s: Settings = settings();
  const textKeys = ['site_name', 'tagline', 'email', 'phone', 'address', 'ico', 'dic', 'instagram', 'facebook', 'map_embed', 'bank_account', 'stay_booking_url', 'stay_price'] as const;
  for (const k of textKeys) s[k] = c.post(k);
  const anchor = c.post('dispatch_anchor');
  if (/^\d{4}-\d{2}-\d{2}$/.test(anchor)) s.dispatch_anchor = anchor;
  s.dispatch_interval_days = Math.max(1, c.postInt('dispatch_interval_days', 14));
  s.dispatch_cutoff_days = Math.max(0, c.postInt('dispatch_cutoff_days', 1));
  s.delivery_days_min = Math.max(0, c.postInt('delivery_days_min', 1));
  s.delivery_days_max = Math.max(s.delivery_days_min, c.postInt('delivery_days_max', 3));
  s.shipping_price = Math.max(0, c.postInt('shipping_price', 149));
  s.free_shipping_from = Math.max(0, c.postInt('free_shipping_from', 0));
  s.pickup_enabled = c.has('pickup_enabled');
  s.payment_card = c.has('payment_card');
  s.payment_transfer = c.has('payment_transfer');

  const images: [keyof Settings & ('logo' | 'hero_image' | 'cellar_image' | 'stay_image' | 'about_image'), number][] = [
    ['logo', 600], ['hero_image', 2200], ['cellar_image', 1800], ['stay_image', 1600], ['about_image', 1800],
  ];
  for (const [field, size] of images) {
    const upload = await uploadImage(c.form.get(field), 'site', size);
    if (upload.error) c.flash('error', upload.error);
    if (upload.path) s[field] = upload.path;
    if (c.has('remove_' + field)) s[field] = '';
  }

  Store.write('settings', s);
  c.flash('success', 'Nastavení uloženo.');
  c.redirect('/admin/nastaveni');
}

/* ---------- Heslo ---------- */

export async function adminPasswordSave(c: FormContext) {
  adminRequire(c);
  c.csrfCheck();
  const all = users();
  const user = String(c.session().admin);
  if (!verifyPassword(c.post('current'), all[user]?.password)) {
    c.flash('error', 'Současné heslo nesouhlasí.');
    c.redirect('/admin/heslo');
  }
  const fresh = c.post('new');
  if ([...fresh].length < 8) { c.flash('error', 'Nové heslo musí mít alespoň 8 znaků.'); c.redirect('/admin/heslo'); }
  if (fresh !== c.post('confirm')) { c.flash('error', 'Hesla se neshodují.'); c.redirect('/admin/heslo'); }
  all[user] = { ...(all[user] ?? {}), password: hashPassword(fresh) };
  Store.write('users', all);
  c.flash('success', 'Heslo změněno.');
  c.redirect('/admin');
}
