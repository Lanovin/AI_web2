<?php
declare(strict_types=1);

mb_internal_encoding('UTF-8');
date_default_timezone_set('Europe/Prague');

$GLOBALS['config'] = require __DIR__ . '/../config.php';

if (config('debug')) {
    ini_set('display_errors', '1');
    error_reporting(E_ALL);
} else {
    ini_set('display_errors', '0');
}

session_name('lanovin');
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'httponly' => true,
    'samesite' => 'Lax',
    'secure'   => is_https(),
]);
session_start();

require __DIR__ . '/helpers.php';
require __DIR__ . '/store.php';
require __DIR__ . '/texts.php';
require __DIR__ . '/shipping.php';
require __DIR__ . '/cart.php';
require __DIR__ . '/http.php';
require __DIR__ . '/stripe.php';
require __DIR__ . '/mail.php';
require __DIR__ . '/images.php';
require __DIR__ . '/router.php';
require __DIR__ . '/controllers/site.php';
require __DIR__ . '/controllers/shop.php';
require __DIR__ . '/controllers/admin.php';

Store::init();

function config(string $key, $default = null)
{
    return $GLOBALS['config'][$key] ?? $default;
}

function is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') return true;
    if (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') return true;
    return false;
}
