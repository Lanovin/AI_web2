import { randomBytes } from 'node:crypto';

export const TZ = 'Europe/Prague';

/** Náhodný hex řetězec o daném počtu bajtů */
export function randomHex(bytes: number): string {
  return randomBytes(bytes).toString('hex');
}

/** Cena v Kč: 245 Kč (s nezlomitelnými mezerami) */
export function money(amount: number): string {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '-' : '';
  const formatted = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return sign + formatted + ' Kč';
}

/** Textový slug z českého názvu */
export function slugify(text: string): string {
  const map: Record<string, string> = { á: 'a', č: 'c', ď: 'd', é: 'e', ě: 'e', í: 'i', ň: 'n', ó: 'o', ř: 'r', š: 's', ť: 't', ú: 'u', ů: 'u', ý: 'y', ž: 'z', ö: 'o', ü: 'u', ä: 'a' };
  let s = text.trim().toLowerCase();
  s = s.replace(/[áčďéěíňóřšťúůýžöüä]/g, (ch) => map[ch] ?? ch);
  s = s.replace(/[^a-z0-9]+/g, '-');
  s = s.replace(/^-+|-+$/g, '');
  return s || 'polozka';
}

/** České skloňování: 1 láhev, 2 láhve, 5 lahví */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}

/** Odpovídá PHP is_numeric + (int) */
export function toInt(value: unknown, def = 0): number {
  if (typeof value !== 'string' && typeof value !== 'number') return def;
  const s = String(value).trim();
  if (s === '' || !/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return def;
  return Math.trunc(Number(s));
}

export function isEmail(value: string): boolean {
  return /^[^\s@"(),:;<>[\]\\]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(value);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/* ---------- Datum (kalendářní dny v časovém pásmu Europe/Prague) ----------
   Den reprezentujeme jako Date na půlnoci UTC – výpočty dnů jsou pak bez posunů letního času. */

function pragueParts(date: Date): Record<string, string> {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const out: Record<string, string> = {};
  for (const p of parts) out[p.type] = p.value;
  return out;
}

/** Dnešní datum v Praze */
export function today(): Date {
  const p = pragueParts(new Date());
  return new Date(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day)));
}

/** 'YYYY-MM-DD' → den */
export function parseDay(ymd: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd);
  if (!m) return today();
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

export function addDays(day: Date, n: number): Date {
  return new Date(day.getTime() + n * 86400000);
}

export function diffDays(a: Date, b: Date): number {
  return Math.round(Math.abs(b.getTime() - a.getTime()) / 86400000);
}

export function ymd(day: Date): string {
  return day.toISOString().slice(0, 10);
}

/** Formát data: 17. 9. 2026 */
export function czDate(day: Date): string {
  return `${day.getUTCDate()}. ${day.getUTCMonth() + 1}. ${day.getUTCFullYear()}`;
}

/** Krátký formát: 17. 9. */
export function czDayMonth(day: Date): string {
  return `${day.getUTCDate()}. ${day.getUTCMonth() + 1}.`;
}

/** Formát data se dnem v týdnu: čtvrtek 17. 9. 2026 */
export function czDateWeekday(day: Date): string {
  const days = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];
  return days[day.getUTCDay()] + ' ' + czDate(day);
}

/** ISO datum a čas (jako PHP date('c')) v pražském čase, např. 2026-10-18T12:00:00+02:00 */
export function nowIso(): string {
  const now = new Date();
  now.setMilliseconds(0);
  const p = pragueParts(now);
  const local = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  const offsetMin = Math.round((local - now.getTime()) / 60000);
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const off = sign + String(Math.floor(abs / 60)).padStart(2, '0') + ':' + String(abs % 60).padStart(2, '0');
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${off}`;
}

/** Aktuální rok v Praze */
export function currentYear(): number {
  return Number(pragueParts(new Date()).year);
}

/** 17. 9. 2026 14:05 */
export function czDatetime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const p = pragueParts(d);
  return `${Number(p.day)}. ${Number(p.month)}. ${p.year} ${p.hour}:${p.minute}`;
}

/** HTML escape (pro e-maily) */
export function e(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** PHP nl2br(e(...)) pro e-maily */
export function nl2brHtml(text: string): string {
  return e(text).replace(/(\r\n|\n|\r)/g, '<br />$1');
}

/** Rozdělení textu na odstavce (prázdný řádek = nový odstavec) */
export function paragraphs(text: string): string[] {
  return text.trim().replace(/\r\n/g, '\n').split(/[\r\n]{2,}/).map((p) => p.trim()).filter((p) => p !== '');
}
