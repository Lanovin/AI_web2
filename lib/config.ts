/**
 * Lanovín – konfigurace.
 * Sem patří pouze tajné klíče a nastavení serveru (proměnné prostředí, viz .env.example).
 * Vše ostatní (kontakty, texty, termíny expedice, ceny dopravy…) se upravuje v administraci (/admin).
 */
import path from 'node:path';

const root = process.cwd();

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
  data_dir: process.env.LANOVIN_DATA_DIR || path.join(root, 'data'),
  uploads_dir: process.env.LANOVIN_UPLOADS_DIR || path.join(root, 'uploads'),

  // Zobrazovat chyby (na produkci nechat false)
  debug: Boolean(process.env.LANOVIN_DEBUG),
};
