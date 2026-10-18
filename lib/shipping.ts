/**
 * Expedice objednávek jednou za N dní (výchozí 14).
 * Kotva = datum některé známé expedice; z ní se počítají další termíny.
 */
import { settings } from './store';
import { today, parseDay, addDays, diffDays, czDate, czDateWeekday, czDayMonth } from './helpers';

const int = (v: unknown, d: number) => {
  const n = Math.trunc(Number(v));
  return Number.isFinite(n) ? n : d;
};

export function nextDispatch(from?: Date): Date {
  const s = settings();
  const start = from ?? today();
  const interval = Math.max(1, int(s.dispatch_interval_days, 14));
  const cutoff = Math.max(0, int(s.dispatch_cutoff_days, 1));
  const anchor = parseDay(String(s.dispatch_anchor || '2026-09-17'));

  // Objednávka musí přijít nejpozději $cutoff dní před expedicí
  const earliest = addDays(start, cutoff);
  if (earliest.getTime() <= anchor.getTime()) return anchor;

  const days = diffDays(anchor, earliest);
  const k = Math.ceil(days / interval);
  return addDays(anchor, k * interval);
}

export function dispatchAfter(dispatch: Date): Date {
  const interval = Math.max(1, int(settings().dispatch_interval_days, 14));
  return addDays(dispatch, interval);
}

/** Odhad doručení: [od, do] */
export function deliveryWindow(dispatch: Date): [Date, Date] {
  const s = settings();
  const min = Math.max(0, int(s.delivery_days_min, 1));
  const max = Math.max(min, int(s.delivery_days_max, 3));
  return [addDays(dispatch, min), addDays(dispatch, max)];
}

export type DispatchInfo = {
  dispatch: Date; dispatch_text: string;
  deadline: Date; deadline_text: string;
  delivery_from: Date; delivery_to: Date; delivery_text: string;
  interval: number; next_after: Date;
};

/** Souhrn pro šablony */
export function dispatchInfo(): DispatchInfo {
  const s = settings();
  const dispatch = nextDispatch();
  const [from, to] = deliveryWindow(dispatch);
  const cutoff = Math.max(0, int(s.dispatch_cutoff_days, 1));
  const deadline = addDays(dispatch, -cutoff);
  return {
    dispatch,
    dispatch_text: czDateWeekday(dispatch),
    deadline,
    deadline_text: czDateWeekday(deadline),
    delivery_from: from,
    delivery_to: to,
    delivery_text: czDayMonth(from) + ' – ' + czDate(to),
    interval: int(s.dispatch_interval_days, 14),
    next_after: dispatchAfter(dispatch),
  };
}

export function shippingCost(subtotal: number, method: string): number {
  if (method === 'pickup') return 0;
  const s = settings();
  const freeFrom = int(s.free_shipping_from, 0);
  if (freeFrom > 0 && subtotal >= freeFrom) return 0;
  return int(s.shipping_price, 149);
}
