/**
 * Serverová session v souborech data/sessions/<id>.json (obdoba PHP session).
 * Cookie "lanovin" s ID nastavuje proxy.ts; tady se jen čte a zapisuje obsah.
 */
import fs from 'node:fs';
import path from 'node:path';
import { cookies } from 'next/headers';
import { Store } from './store';
import { randomHex } from './helpers';

export const SESSION_COOKIE = 'lanovin';
const MAX_IDLE_MS = 3 * 24 * 3600 * 1000;

export type Flash = { type: string; message: string };

export type SessionData = {
  cart?: Record<string, number>;
  csrf?: string;
  flash?: Flash[];
  checkout?: Record<string, string>;
  old?: Record<string, string | number>;
  admin?: string;
  admin_after_login?: string;
  login_attempts?: number;
  last_order?: string;
};

export function isValidSid(sid: string | undefined | null): sid is string {
  return typeof sid === 'string' && /^[a-f0-9]{32}$/.test(sid);
}

export function newSid(): string {
  return randomHex(16);
}

function file(sid: string): string {
  return path.join(Store.dir(), 'sessions', sid + '.json');
}

/** ID session z cookie aktuálního požadavku */
export async function getSid(): Promise<string> {
  const jar = await cookies();
  const sid = jar.get(SESSION_COOKIE)?.value;
  return isValidSid(sid) ? sid : '';
}

export function readSession(sid: string): SessionData {
  if (!isValidSid(sid)) return {};
  Store.init();
  try {
    return JSON.parse(fs.readFileSync(file(sid), 'utf8')) || {};
  } catch {
    return {};
  }
}

export function writeSession(sid: string, data: SessionData): void {
  if (!isValidSid(sid)) return;
  Store.init();
  fs.writeFileSync(file(sid), JSON.stringify(data));
  maybeCleanup();
}

/** Úprava session: callback data přímo mění */
export function updateSession<T>(sid: string, fn: (s: SessionData) => T): T {
  const data = readSession(sid);
  const result = fn(data);
  writeSession(sid, data);
  return result;
}

/** Přenese data na nové ID (obdoba session_regenerate_id) */
export function regenerateSession(oldSid: string, data: SessionData): string {
  const sid = newSid();
  writeSession(sid, data);
  if (isValidSid(oldSid)) {
    try { fs.unlinkSync(file(oldSid)); } catch { /* nic */ }
  }
  return sid;
}

/** Občas smaže staré session soubory */
function maybeCleanup(): void {
  if (Math.random() > 0.01) return;
  const dir = path.join(Store.dir(), 'sessions');
  const now = Date.now();
  for (const f of fs.readdirSync(dir)) {
    try {
      const p = path.join(dir, f);
      if (now - fs.statSync(p).mtimeMs > MAX_IDLE_MS) fs.unlinkSync(p);
    } catch { /* nic */ }
  }
}

/* ---------- Flash zprávy a CSRF ---------- */

export function flash(sid: string, type: string, message: string): void {
  updateSession(sid, (s) => { (s.flash ??= []).push({ type, message }); });
}

export function flashPull(sid: string): Flash[] {
  return updateSession(sid, (s) => {
    const messages = s.flash ?? [];
    delete s.flash;
    return messages;
  });
}

export function csrfToken(sid: string): string {
  const existing = readSession(sid).csrf;
  if (existing) return existing;
  return updateSession(sid, (s) => {
    if (!s.csrf) s.csrf = randomHex(16);
    return s.csrf;
  });
}
