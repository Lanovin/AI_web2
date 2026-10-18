import { headers } from 'next/headers';
import { config } from './config';

export async function isHttps(): Promise<boolean> {
  const h = await headers();
  return h.get('x-forwarded-proto') === 'https' || h.get('x-lanovin-proto') === 'https';
}

/** Základní URL webu (bez lomítka na konci) */
export async function baseUrl(): Promise<string> {
  const configured = config.base_url.replace(/\/+$/, '');
  if (configured !== '') return configured;
  const h = await headers();
  const scheme = (await isHttps()) ? 'https' : 'http';
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost';
  return scheme + '://' + host;
}

export async function fullUrl(path = '/'): Promise<string> {
  return (await baseUrl()) + '/' + path.replace(/^\/+/, '');
}

/** Cesta aktuálního požadavku (nastavuje proxy.ts) */
export async function currentPath(): Promise<string> {
  return (await headers()).get('x-pathname') || '/';
}

/** Cesta včetně query (obdoba $_SERVER['REQUEST_URI']) */
export async function currentUri(): Promise<string> {
  return (await headers()).get('x-uri') || '/';
}
