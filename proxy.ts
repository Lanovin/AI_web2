import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'lanovin';

/**
 * 1) Zajistí cookie se session (obdoba session_start()).
 * 2) Předá aplikaci cestu požadavku (hlavičky x-pathname / x-uri).
 * 3) POST formuláře na stejné adresy jako stránky (/kontakt, /pokladna, /admin/…)
 *    přesměruje interně na obslužnou route /form-post/… – adresy zůstávají stejné jako v PHP verzi.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const headers = new Headers(request.headers);

  let sid = request.cookies.get(SESSION_COOKIE)?.value ?? '';
  const isNew = !/^[a-f0-9]{32}$/.test(sid);
  if (isNew) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    sid = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    const others = (headers.get('cookie') ?? '')
      .split(';')
      .map((c) => c.trim())
      .filter((c) => c !== '' && !c.startsWith(SESSION_COOKIE + '='));
    headers.set('cookie', [...others, `${SESSION_COOKIE}=${sid}`].join('; '));
  }

  const proto = request.nextUrl.protocol === 'https:' ? 'https' : 'http';
  headers.set('x-pathname', pathname);
  headers.set('x-uri', pathname + search);
  headers.set('x-lanovin-proto', headers.get('x-forwarded-proto') ?? proto);

  let response: NextResponse;
  if (request.method === 'POST' && pathname !== '/stripe/webhook' && !pathname.startsWith('/form-post/')) {
    const target = request.nextUrl.clone();
    target.pathname = '/form-post' + (pathname === '/' ? '' : pathname);
    response = NextResponse.rewrite(target, { request: { headers } });
  } else {
    response = NextResponse.next({ request: { headers } });
  }

  if (isNew) {
    response.cookies.set(SESSION_COOKIE, sid, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: (headers.get('x-lanovin-proto') ?? proto) === 'https',
    });
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/|assets/|uploads/|favicon.ico).*)'],
};
