import { NextResponse } from 'next/server';
import { SESSION_COOKIE, type SessionData, readSession, updateSession, regenerateSession, flash as flashMsg, getSid } from './session';
import { isHttps } from './request';

/** Přesměrování / odpověď z obslužné funkce formuláře */
export class Halt {
  constructor(public response: Response) {}
}

/**
 * Kontext jednoho POST požadavku (obdoba $_POST + $_SESSION v PHP verzi).
 */
export class FormContext {
  private newSid: string | null = null;

  constructor(public req: Request, public form: FormData, public sid: string, public uri: string) {}

  static async create(req: Request, uri: string): Promise<FormContext> {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      form = new FormData();
    }
    return new FormContext(req, form, await getSid(), uri);
  }

  /** Přečtení vstupu z formuláře jako oříznutý text */
  post(key: string, def = ''): string {
    const value = this.form.get(key);
    if (typeof value !== 'string') return def;
    return value.trim();
  }

  postInt(key: string, def = 0): number {
    const value = this.form.get(key);
    if (typeof value !== 'string') return def;
    const s = value.trim();
    if (s === '' || !/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return def;
    return Math.trunc(Number(s));
  }

  has(key: string): boolean {
    return this.form.has(key);
  }

  /** Pole z formuláře name="prefix[klíč]" → { klíč: hodnota } */
  map(prefix: string): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [k, v] of this.form.entries()) {
      if (typeof v !== 'string') continue;
      const m = new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\[([^\\]]*)\\]$').exec(k);
      if (m) out[m[1]] = v;
    }
    return out;
  }

  /** Pole z formuláře name="prefix[]" */
  list(prefix: string): FormDataEntryValue[] {
    return this.form.getAll(prefix + '[]');
  }

  session() {
    return readSession(this.sid);
  }

  updateSession<T>(fn: (s: SessionData) => T): T {
    return updateSession(this.sid, fn);
  }

  flash(type: string, message: string): void {
    flashMsg(this.sid, type, message);
  }

  /** Obdoba session_regenerate_id(true) */
  regenerate(): void {
    this.sid = regenerateSession(this.sid, readSession(this.sid));
    this.newSid = this.sid;
  }

  csrfCheck(): void {
    const sent = this.form.get('_csrf');
    const token = this.session().csrf;
    if (typeof sent !== 'string' || !token || sent !== token) {
      throw new Halt(new Response('Neplatný formulář (CSRF). Vraťte se zpět a zkuste to znovu.', {
        status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      }));
    }
  }

  /** Přesměrování (ukončí zpracování) */
  redirect(path: string): never {
    const location = path.startsWith('http') ? path : '/' + path.replace(/^\/+/, '');
    throw new Halt(new Response(null, { status: 303, headers: { Location: location } }));
  }

  /** Dokončí odpověď – případně nastaví novou session cookie */
  async finish(res: Response): Promise<Response> {
    if (!this.newSid) return res;
    const out = new NextResponse(res.body, { status: res.status, headers: res.headers });
    out.cookies.set(SESSION_COOKIE, this.newSid, { path: '/', httpOnly: true, sameSite: 'lax', secure: await isHttps() });
    return out;
  }
}
