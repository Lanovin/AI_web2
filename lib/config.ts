/**
 * Lanovín – konfigurace.
 * Sem patří pouze tajné klíče a nastavení serveru (proměnné prostředí, viz .env.example).
 * Vše ostatní (kontakty, texty, termíny expedice, ceny dopravy…) se upravuje v administraci (/admin).
 */
import path from 'node:path';

const root = process.cwd();
// Na Vercelu (a podobných serverless službách) je disk jen pro čtení, zapisovat jde jen do /tmp.
// Data se pak berou z balíčku (seed) a změny se ukládají do /tmp – a po restartu funkce zmizí.
const readOnlyHost = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const tmpRoot = path.join(process.env.TMPDIR || '/tmp', 'lanovin');

export const config = {
  // Základní URL webu bez lomítka na konci (např. https://lanovin.cz).
  // Prázdné = zjistí se automaticky z požadavku.
  base_url: process.env.LANOVIN_BASE_URL || '',

  // Stripe – https://dashboard.stripe.com/apikeys
  stripe_secret_key: process.env.STRIPE_SECRET_KEY || '',
  stripe_publishable_key: process.env.STRIPE_PUBLISHABLE_KEY || '',
  // Tajný klíč webhooku (endpoint: /stripe/webhook, událost checkout.session.completed)
  stripe_webhook_secret: process.env.STRIPE_WEBHOOK_SECRET || '',

  // Resend – https://resend.com/api-keys
  resend_api_key: process.env.RESEND_API_KEY || '',
  // Odesílatel e-mailů. Doména musí být ověřená v Resend.
  mail_from: process.env.LANOVIN_MAIL_FROM || 'Lanovín <objednavky@lanovin.cz>',

  // Cesta k datům (JSON soubory) a k nahraným souborům
  data_dir: process.env.LANOVIN_DATA_DIR || (readOnlyHost ? path.join(tmpRoot, 'data') : path.join(root, 'data')),
  uploads_dir: process.env.LANOVIN_UPLOADS_DIR || (readOnlyHost ? path.join(tmpRoot, 'uploads') : path.join(root, 'uploads')),

  // Přiložená (seed) data a fotky z repozitáře – použijí se, když je disk jen pro čtení
  seed_data_dir: path.join(root, 'data'),
  seed_uploads_dir: path.join(root, 'uploads'),
  read_only_host: readOnlyHost,

  // Zobrazovat chyby (na produkci nechat false)
  debug: Boolean(process.env.LANOVIN_DEBUG),
};
