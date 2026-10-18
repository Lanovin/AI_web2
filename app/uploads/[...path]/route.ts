import fs from 'node:fs';
import path from 'node:path';
import { config } from '@/lib/config';
import { uploadsPath } from '@/lib/images';

const TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif',
};

/** Fotky z uploads/ – soubory nahrané v administraci se servírují bez nového buildu */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const rel = parts.map((p) => decodeURIComponent(p)).join('/');
  let file = uploadsPath(rel);
  // Fotky přiložené v repozitáři (když se nahrané ukládají jinam, např. do /tmp)
  if (file && !fs.existsSync(file)) {
    const seed = path.resolve(config.seed_uploads_dir, rel);
    if (seed.startsWith(path.resolve(config.seed_uploads_dir) + path.sep)) file = seed;
  }
  const type = file ? TYPES[path.extname(file).toLowerCase()] : undefined;
  if (!file || !type || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return new Response('Nenalezeno', { status: 404 });
  }
  return new Response(fs.readFileSync(file), {
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=604800' },
  });
}
