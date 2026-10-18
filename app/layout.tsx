import fs from 'node:fs';
import path from 'node:path';
import type { ReactNode } from 'react';
import type { Viewport } from 'next';
import { currentPath } from '@/lib/request';
import { productBySlug } from '@/lib/store';

export const dynamic = 'force-dynamic';

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

const ADMIN_ROUTE = /^\/admin(\/(login|produkty|produkt\/[^/]+|texty|objednavky|objednavka\/[^/]+|galerie|nastaveni|heslo))?\/?$/;

/** Třída <body> podle stránky (jako body_class v PHP šablonách) */
function bodyClass(p: string): string {
  const path = p.length > 1 ? p.replace(/\/+$/, '') : p;
  if (path === '/admin/login') return 'bare';
  if (ADMIN_ROUTE.test(path)) return '';
  const fixed: Record<string, string> = {
    '/': 'page-home',
    '/vina': 'theme-orange page-wines',
    '/o-nas': 'page-about',
    '/galerie': 'page-gallery',
    '/ubytovani': 'page-stay',
    '/kontakt': 'page-contact',
    '/kosik': 'theme-orange page-cart',
    '/pokladna': 'theme-orange page-checkout',
    '/objednavka/dekujeme': 'theme-orange page-thanks',
  };
  if (fixed[path] !== undefined) return fixed[path];
  const wine = /^\/vino\/([^/]+)$/.exec(path);
  if (wine && productBySlug(decodeURIComponent(wine[1]))) return 'theme-orange page-wine';
  return '';
}

/** ?v=… podle data změny souboru (obnova cache prohlížeče) */
function version(file: string): number {
  try {
    return Math.floor(fs.statSync(path.join(process.cwd(), 'public', file)).mtimeMs / 1000);
  } catch {
    return 0;
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const current = await currentPath();
  const admin = ADMIN_ROUTE.test(current.length > 1 ? current.replace(/\/+$/, '') : current);
  const cls = bodyClass(current);

  return (
    <html lang="cs" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml" />
        {admin ? (
          <>
            <meta name="robots" content="noindex,nofollow" />
            <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Karla:wght@400;500;600;700&display=swap" rel="stylesheet" />
            <link rel="stylesheet" href={`/assets/css/admin.css?v=${version('assets/css/admin.css')}`} />
          </>
        ) : (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,300;1,9..144,400&family=Karla:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Caveat:wght@500;600&display=swap" rel="stylesheet" />
            <link rel="stylesheet" href={`/assets/css/site.css?v=${version('assets/css/site.css')}`} />
            <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');" }} />
          </>
        )}
      </head>
      <body className={cls} suppressHydrationWarning>{children}</body>
    </html>
  );
}
