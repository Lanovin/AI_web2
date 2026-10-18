<?php
/**
 * Lanovín – konfigurace.
 * Sem patří pouze tajné klíče a nastavení serveru. Vše ostatní (kontakty, texty,
 * termíny expedice, ceny dopravy…) se upravuje v administraci (/admin).
 */

return [
    // Základní URL webu bez lomítka na konci (např. https://lanovin.cz).
    // Prázdné = zjistí se automaticky z požadavku.
    'base_url' => getenv('LANOVIN_BASE_URL') ?: '',

    // Stripe – https://dashboard.stripe.com/apikeys
    'stripe_secret_key'      => getenv('STRIPE_SECRET_KEY') ?: '',
    'stripe_publishable_key' => getenv('STRIPE_PUBLISHABLE_KEY') ?: '',
    // Tajný klíč webhooku (endpoint: /stripe/webhook, událost checkout.session.completed)
    'stripe_webhook_secret'  => getenv('STRIPE_WEBHOOK_SECRET') ?: '',

    // Resend – https://resend.com/api-keys
    'resend_api_key' => getenv('RESEND_API_KEY') ?: '',
    // Odesílatel e-mailů. Doména musí být ověřená v Resend.
    'mail_from'      => getenv('LANOVIN_MAIL_FROM') ?: 'Lanovín <objednavky@lanovin.cz>',

    // Cesta k datům (JSON soubory) a k nahraným souborům
    'data_dir'    => __DIR__ . '/data',
    'uploads_dir' => __DIR__ . '/uploads',

    // Zobrazovat chyby (na produkci nechat false)
    'debug' => (bool) getenv('LANOVIN_DEBUG'),
];
