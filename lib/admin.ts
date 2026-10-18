import { redirect } from 'next/navigation';
import { users, verifyPassword } from './store';
import { getSid, readSession, updateSession } from './session';
import { currentUri } from './request';

/** Vyžaduje přihlášeného správce (pro stránky administrace); vrací ID session */
export async function requireAdmin(): Promise<string> {
  const sid = await getSid();
  if (!readSession(sid).admin) {
    const uri = await currentUri();
    updateSession(sid, (s) => { s.admin_after_login = uri; });
    redirect('/admin/login');
  }
  return sid;
}

export function adminUsesDefaultPassword(): boolean {
  const hash = users().admin?.password;
  return !!hash && verifyPassword('admin', hash);
}
