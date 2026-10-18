/**
 * Jednoduché úložiště v JSON souborech (data/*.json).
 * Bez databáze – stačí zkopírovat složku data/ a máte zálohu.
 * Všechny operace jsou synchronní, takže úprava (read → změna → write)
 * proběhne v rámci jednoho Node procesu atomicky.
 */
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { config } from './config';
import { slugify, nowIso, currentYear, randomHex } from './helpers';

export type Settings = {
  site_name: string; tagline: string; email: string; phone: string; address: string;
  ico: string; dic: string; instagram: string; facebook: string; map_embed: string;
  logo: string; hero_image: string; cellar_image: string; stay_image: string; about_image: string;
  dispatch_anchor: string; dispatch_interval_days: number; dispatch_cutoff_days: number;
  delivery_days_min: number; delivery_days_max: number;
  shipping_price: number; free_shipping_from: number;
  pickup_enabled: boolean; payment_card: boolean; payment_transfer: boolean;
  bank_account: string; stay_booking_url: string; stay_price: string;
};

export type Product = {
  id: string; slug: string; name: string; year: number;
  type: string; taste: string; price: number; image: string;
  volume: string; alcohol: string; short: string; description: string;
  featured: boolean; badge: string; stock: number | string | null;
  active: boolean; sort: number;
};

export type GalleryItem = { id: string; image: string; thumb?: string; caption: string; sort: number };

export type OrderItem = { product_id: string; name: string; year: number; price: number; qty: number; total: number };

export type Order = {
  id: string; number: string; created_at: string; updated_at?: string; status: string;
  customer: { name: string; email: string; phone: string; street: string; city: string; zip: string };
  note: string; shipping_method: string; payment_method: string;
  items: OrderItem[]; subtotal: number; shipping: number; total: number;
  dispatch_date: string; delivery_from: string; delivery_to: string;
  admin_note: string; tracking?: string;
  stock_deducted?: boolean; emails_sent?: boolean;
  paid_at?: string; paid_via?: string; shipped_at?: string;
  stripe_session_id?: string; stripe_session_url?: string;
};

type Users = Record<string, { password: string }>;

let initialized = false;

export const Store = {
  dir(): string {
    return config.data_dir.replace(/[\\/]+$/, '');
  },

  path(name: string): string {
    return path.join(Store.dir(), name + '.json');
  },

  init(): void {
    if (initialized) return;
    const dir = Store.dir();
    fs.mkdirSync(path.join(dir, 'orders'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'sessions'), { recursive: true });
    // Disk jen pro čtení (Vercel): data z repozitáře zkopírujeme do zapisovatelného /tmp
    const seed = config.seed_data_dir;
    if (path.resolve(seed) !== path.resolve(dir) && fs.existsSync(seed)) {
      for (const f of fs.readdirSync(seed)) {
        if (!f.endsWith('.json') || fs.existsSync(path.join(dir, f))) continue;
        try { fs.copyFileSync(path.join(seed, f), path.join(dir, f)); } catch { /* nic */ }
      }
    }
    if (!fs.existsSync(Store.path('settings'))) Store.write('settings', defaultSettings());
    if (!fs.existsSync(Store.path('products'))) Store.write('products', defaultProducts());
    if (!fs.existsSync(Store.path('gallery'))) Store.write('gallery', defaultGallery());
    if (!fs.existsSync(Store.path('texts'))) Store.write('texts', {});
    if (!fs.existsSync(Store.path('users'))) {
      Store.write('users', { admin: { password: bcrypt.hashSync('admin', 10) } });
    }
    if (!fs.existsSync(Store.path('orders_index'))) Store.write('orders_index', { last_number: 0 });
    initialized = true;
  },

  read<T>(name: string, def: T): T {
    Store.init();
    const file = Store.path(name);
    if (!fs.existsSync(file)) return def;
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      return (data === null ? def : data) as T;
    } catch {
      return def;
    }
  },

  write(name: string, data: unknown): void {
    const file = Store.path(name);
    const json = JSON.stringify(data, null, 4);
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, json);
    fs.renameSync(tmp, file);
  },

  /** Atomická úprava: callback dostane data a vrátí nová */
  update<T>(name: string, fn: (data: T) => T, def: T): T {
    const data = fn(Store.read<T>(name, def));
    Store.write(name, data);
    return data;
  },
};

/* ---------- Nastavení ---------- */

export function defaultSettings(): Settings {
  return {
    site_name: 'Lanovín',
    tagline: 'Rodinné vinařství',
    email: 'info@lanovin.cz',
    phone: '+420 777 000 000',
    address: 'Vinařská 1, 691 00 Naše Obec',
    ico: '',
    dic: '',
    instagram: '',
    facebook: '',
    map_embed: '',
    logo: '',
    hero_image: 'uploads/photos/vinobrani-2020.jpg',
    cellar_image: 'uploads/photos/sklep-budova.jpg',
    stay_image: 'uploads/photos/ubytovani-dum.jpg',
    about_image: 'uploads/photos/pred-sklepem.jpg',
    // Expedice
    dispatch_anchor: '2026-09-17',
    dispatch_interval_days: 14,
    dispatch_cutoff_days: 1,
    delivery_days_min: 1,
    delivery_days_max: 3,
    // Doprava a platba
    shipping_price: 149,
    free_shipping_from: 2500,
    pickup_enabled: true,
    payment_card: true,
    payment_transfer: true,
    bank_account: '123456789/0100',
    // Ubytování
    stay_booking_url: '',
    stay_price: 'od 1 200 Kč / noc',
  };
}

export function settings(): Settings {
  return { ...defaultSettings(), ...Store.read<Partial<Settings>>('settings', {}) };
}

export function setting<K extends keyof Settings>(key: K): Settings[K] {
  return settings()[key];
}

/* ---------- Produkty ---------- */

export function defaultProducts(): Product[] {
  let sort = 0;
  const mk = (name: string, year: number, type: string, taste: string, price: number, image: string, short: string, description: string, featured: boolean, badge = '', stock = 60): Product => ({
    id: 'p_' + slugify(name + ' ' + year),
    slug: slugify(name + ' ' + year),
    name,
    year,
    type,          // bílé | červené | růžové
    taste,         // suché, polosuché, polosladké, sladké
    price,
    image,
    volume: '0,75 l',
    alcohol: '12,5 %',
    short,
    description,
    featured,
    badge,
    stock,
    active: true,
    sort: sort++,
  });

  return [
    mk('Ryzlink vlašský', 2023, 'bílé', 'suché', 210, 'uploads/products/ryzlink-vlassky-2023.png',
      'Svěží, minerální, s tóny zeleného jablka a lipového květu.',
      'Ryzlink vlašský je naše vlajková loď. Hrozny sbíráme ručně na konci září, víno kvasí pomalu a v klidu sklepa zraje na jemných kalech.\n\nVe skle je slámově žluté, ve vůni najdete zelené jablko, lipový květ a špetku minerality. Skvěle se hodí k rybám, lehkým salátům i jen tak k posezení na dvoře.',
      true, 'Podzimní tip'),
    mk('Sauvignon', 2023, 'bílé', 'suché', 240, 'uploads/products/sauvignon-2023.png',
      'Aromatické, plné angreštu a černého rybízu.',
      'Sauvignon z naší nejmladší vinice. Výrazná aromatika angreštu, kopřivy a černého rybízu, v chuti šťavnatá kyselinka a dlouhý dozvuk.\n\nDoporučujeme ke kozímu sýru, chřestu a k letním večerům.',
      true, 'Nejoblíbenější'),
    mk('Frankovka', 2022, 'červené', 'suché', 260, 'uploads/products/frankovka-2022.png',
      'Rubínová, s vůní višní, pepře a jemným tříslem.',
      'Frankovka zrála 12 měsíců ve starých dubových sudech, aby si zachovala ovocnost a získala jemnou strukturu.\n\nVišně, černý pepř a tabák, v chuti hebké třísloviny. K pečenému masu, zvěřině a dlouhým zimním večerům.',
      true, 'Novinka'),
    mk('Veltlínské zelené', 2023, 'bílé', 'suché', 195, '',
      'Lehké, pepřité, s mandlovou dochutí.',
      'Klasika jižní Moravy. Lehké a pitelné víno s typickou pepřitostí, tóny hrušky a jemnou mandlovou dochutí v závěru.\n\nIdeální k moravské kuchyni, k drůbeži i jako aperitiv.',
      true),
    mk('Rulandské šedé', 2023, 'bílé', 'polosuché', 250, '',
      'Plné, hebké, s vůní hrušky a medu.',
      'Rulandské šedé s plnějším tělem a zbytkovým cukrem, který krásně vyvažuje kyselinku. Hruška, sušené meruňky a med.\n\nK sýrům, krémovým omáčkám a podzimním jídlům.',
      false),
    mk('Zweigeltrebe', 2022, 'červené', 'suché', 230, '',
      'Ovocné, měkké, s tóny malin a třešní.',
      'Zweigeltrebe je naše nejpitelnější červené. Maliny, třešně a jemný nádech vanilky ze sudu. Měkké tříslo, lehké tělo.\n\nK těstovinám, grilování a k sýrům.',
      false),
    mk('André', 2022, 'červené', 'suché', 235, '',
      'Tmavé, kořeněné, s ostružinou a čokoládou.',
      'André je odrůda vyšlechtěná na jižní Moravě a u nás má své pevné místo. Ostružiny, hořká čokoláda a koření.\n\nVíno, které si zaslouží pomalé pití a dobrou společnost.',
      false),
  ];
}

export function products(onlyActive = true): Product[] {
  let items = Store.read<Product[]>('products', []);
  if (onlyActive) items = items.filter((p) => !!p.active);
  return [...items].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
}

export function productBySlug(slug: string): Product | null {
  return products().find((p) => p.slug === slug) ?? null;
}

export function productById(id: string, onlyActive = false): Product | null {
  return products(onlyActive).find((p) => p.id === id) ?? null;
}

export function featuredProducts(limit = 4): Product[] {
  const all = products();
  const items = all.filter((p) => !!p.featured);
  if (items.length < limit) {
    for (const p of all) {
      if (items.length >= limit) break;
      if (!items.includes(p)) items.push(p);
    }
  }
  return items.slice(0, limit);
}

/** Má produkt omezený sklad? (prázdný sklad = neomezeno) */
export function hasStockLimit(p: Product): boolean {
  return p.stock !== null && p.stock !== undefined && p.stock !== '';
}

export function stockOf(p: Product): number {
  return Math.trunc(Number(p.stock)) || 0;
}

/** Je produkt skladem? */
export function productInStock(p: Product): boolean {
  if (!hasStockLimit(p)) return true;
  return stockOf(p) > 0;
}

export function url(p: string): string {
  return '/' + p.replace(/^\/+/, '');
}

export function productImage(p: Product): string {
  if (p.image) return url(p.image);
  return url('assets/img/lahev-' + (p.type === 'červené' ? 'cervene' : 'bile') + '.svg');
}

/* ---------- Galerie ---------- */

export function defaultGallery(): GalleryItem[] {
  const items: [string, string][] = [
    ['vinobrani-2024.jpg', 'Vinobraní 2024'],
    ['vinohrad-podzim.jpg', 'Vinohrad na podzim'],
    ['zrale-hrozny.jpg', 'Zralé hrozny před sběrem'],
    ['sber-hroznu.jpg', 'Sběr hroznů'],
    ['vchod-do-sklepa.jpg', 'Vchod do sklepa'],
    ['modre-hrozny.jpg', 'Modré hrozny'],
    ['jaro-ve-vinici.jpg', 'Jaro ve vinici'],
    ['nase-odrudy.jpg', 'Naše odrůdy'],
    ['degustace-stul.jpg', 'Degustační stůl'],
    ['prace-ve-sklepe.jpg', 'Práce ve sklepě'],
    ['rez-revy-1.jpg', 'Zimní řez révy'],
    ['dvur-vinarstvi.jpg', 'Dvůr vinařství'],
    ['hrozny-ve-vinici.jpg', 'Hrozny ve vinici'],
    ['listy-revy.jpg', 'Listy révy'],
    ['u-reky.jpg', 'U řeky za vinicí'],
    ['rez-revy-2.jpg', 'Řez révy'],
    ['vinobrani-2020.jpg', 'Vinobraní 2020'],
    ['pred-sklepem.jpg', 'Před sklepem'],
  ];
  return items.map(([file, caption], i) => ({
    id: 'g_' + (i + 1),
    image: 'uploads/photos/' + file,
    thumb: 'uploads/thumbs/' + file,
    caption,
    sort: i,
  }));
}

export function gallery(): GalleryItem[] {
  return [...Store.read<GalleryItem[]>('gallery', [])].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
}

/* ---------- Objednávky ---------- */

function orderPath(id: string): string {
  return path.join(Store.dir(), 'orders', id.replace(/[^a-z0-9_\-]/gi, '') + '.json');
}

export function orderLoad(id: string): Order | null {
  Store.init();
  const file = orderPath(id);
  if (!id || !fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) || null;
  } catch {
    return null;
  }
}

export function orderSave(order: Order): void {
  order.updated_at = nowIso();
  fs.writeFileSync(orderPath(order.id), JSON.stringify(order, null, 4));
}

export function ordersAll(): Order[] {
  Store.init();
  const dir = path.join(Store.dir(), 'orders');
  const orders: Order[] = [];
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    try {
      const o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (o) orders.push(o);
    } catch { /* poškozený soubor přeskočíme */ }
  }
  orders.sort((a, b) => (b.created_at < a.created_at ? -1 : b.created_at > a.created_at ? 1 : 0));
  return orders;
}

export function nextOrderNumber(): string {
  const index = Store.update<{ last_number: number }>('orders_index', (idx) => ({ ...idx, last_number: (idx.last_number ?? 0) + 1 }), { last_number: 0 });
  return currentYear() + String(index.last_number).padStart(4, '0');
}

export function orderStatuses(): Record<string, string> {
  return {
    pending: 'Čeká na platbu',
    paid: 'Zaplaceno',
    shipped: 'Expedováno',
    done: 'Vyřízeno',
    canceled: 'Zrušeno',
  };
}

/** Odečte zboží ze skladu (jen jednou na objednávku) */
export function orderDeductStock(order: Order): Order {
  if (order.stock_deducted) return order;
  Store.update<Product[]>('products', (items) => {
    for (const p of items) {
      for (const item of order.items) {
        if (p.id === item.product_id && hasStockLimit(p)) {
          p.stock = Math.max(0, stockOf(p) - Math.trunc(item.qty));
        }
      }
    }
    return items;
  }, []);
  return { ...order, stock_deducted: true };
}

/* ---------- Uživatelé ---------- */

export function users(): Users {
  return Store.read<Users>('users', {});
}

/** Ověření hesla – zvládne i hashe z PHP (password_hash, $2y$) */
export function verifyPassword(plain: string, hash: string | undefined | null): boolean {
  if (!hash) return false;
  try {
    return bcrypt.compareSync(plain, hash.replace(/^\$2y\$/, '$2b$'));
  } catch {
    return false;
  }
}

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export function newId(prefix: string): string {
  return prefix + randomHex(4).slice(0, 8);
}
