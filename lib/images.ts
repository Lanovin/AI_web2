import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { config } from './config';
import { slugify, randomHex } from './helpers';

// Málo paměti na serveru: jeden obrázek po druhém, bez cache
sharp.concurrency(1);
sharp.cache(false);

export function uploadsDir(): string {
  return config.uploads_dir.replace(/[\\/]+$/, '');
}

/** Relativní cesta "uploads/…" → absolutní cesta na disku (null, pokud míří mimo uploads) */
export function uploadsPath(relative: string): string | null {
  const rest = relative.replace(/^\/*uploads\//, '');
  const full = path.resolve(uploadsDir(), rest);
  return full.startsWith(path.resolve(uploadsDir()) + path.sep) ? full : null;
}

/** Je ve formuláři opravdu vybraný soubor? */
export function isFile(value: FormDataEntryValue | null): value is File {
  return typeof value === 'object' && value !== null && value.size > 0 && value.name !== '';
}

/**
 * Nahrání obrázku z formuláře. Zmenší a uloží do uploads/$folder.
 * Vrací relativní cestu (uploads/...), nebo null (případná chyba v result.error).
 */
export async function uploadImage(file: FormDataEntryValue | null, folder: string, maxSide = 2000): Promise<{ path: string | null; error: string | null }> {
  if (!isFile(file)) return { path: null, error: null };
  const buf = Buffer.from(await file.arrayBuffer());

  let format: string | undefined;
  try {
    format = (await sharp(buf).metadata()).format;
  } catch {
    return { path: null, error: 'Soubor není obrázek.' };
  }
  const ext = format === 'jpeg' ? 'jpg' : format === 'png' ? 'png' : format === 'webp' ? 'webp' : null;
  if (!format) return { path: null, error: 'Soubor není obrázek.' };
  if (!ext) return { path: null, error: 'Podporujeme JPG, PNG a WEBP.' };

  const dir = path.join(uploadsDir(), folder);
  fs.mkdirSync(dir, { recursive: true });
  const base = slugify(path.parse(file.name).name);
  const name = base + '-' + randomHex(3).slice(0, 6) + '.' + ext;
  const dest = path.join(dir, name);

  try {
    let img = sharp(buf).rotate().resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true });
    if (ext === 'jpg') img = img.jpeg({ quality: 84 });
    else if (ext === 'png') img = img.png({ compressionLevel: 6 });
    else img = img.webp({ quality: 84 });
    await img.toFile(dest);
  } catch {
    fs.writeFileSync(dest, buf);
  }

  return { path: 'uploads/' + folder + '/' + name, error: null };
}

/** Vytvoří náhled (thumbnail) k obrázku; vrací cestu, nebo původní obrázek */
export async function makeThumb(relative: string, maxSide = 800): Promise<string> {
  const src = uploadsPath(relative);
  if (!src || !fs.existsSync(src)) return relative;
  const dir = path.join(uploadsDir(), 'thumbs');
  fs.mkdirSync(dir, { recursive: true });
  const name = path.parse(relative).name + '.jpg';
  try {
    await sharp(src)
      .resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#000000' })
      .jpeg({ quality: 80 })
      .toFile(path.join(dir, name));
  } catch {
    return relative;
  }
  return 'uploads/thumbs/' + name;
}
