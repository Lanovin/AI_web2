import { productById, productInStock, hasStockLimit, stockOf, type Product } from './store';
import { readSession, updateSession } from './session';

export type CartItem = { product: Product; qty: number; total: number };

export function cartItems(sid: string): CartItem[] {
  const cart = readSession(sid).cart ?? {};
  const items: CartItem[] = [];
  for (const [id, rawQty] of Object.entries(cart)) {
    const product = productById(id, true);
    if (!product) continue;
    const qty = Math.max(1, Math.trunc(Number(rawQty)) || 0);
    items.push({ product, qty, total: qty * Math.trunc(Number(product.price)) });
  }
  return items;
}

export function cartCount(sid: string): number {
  return cartItems(sid).reduce((n, i) => n + i.qty, 0);
}

export function cartSubtotal(sid: string): number {
  return cartItems(sid).reduce((n, i) => n + i.total, 0);
}

export function cartAdd(sid: string, id: string, qty: number): boolean {
  const product = productById(id, true);
  if (!product || !productInStock(product)) return false;
  const current = Math.trunc(Number(readSession(sid).cart?.[id] ?? 0)) || 0;
  cartSet(sid, id, current + Math.max(1, qty));
  return true;
}

export function cartSet(sid: string, id: string, qty: number): void {
  updateSession(sid, (s) => {
    const cart = (s.cart ??= {});
    if (qty <= 0) { delete cart[id]; return; }
    const product = productById(id, true);
    if (!product) { delete cart[id]; return; }
    if (hasStockLimit(product)) qty = Math.min(qty, stockOf(product));
    if (qty <= 0) { delete cart[id]; return; }
    cart[id] = qty;
  });
}

export function cartClear(sid: string): void {
  updateSession(sid, (s) => { delete s.cart; });
}
