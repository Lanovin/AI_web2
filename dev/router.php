<?php
/**
 * Router pro vestavěný PHP server (php -S). Na hostingu ho nahrazuje .htaccess.
 */
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$file = __DIR__ . '/..' . $path;

// Zakázané složky
if (preg_match('#^/(data|src|templates|dev|_originaly)(/|$)#', $path) || $path === '/config.php') {
    http_response_code(403);
    echo 'Přístup odepřen';
    return true;
}

// Statické soubory servíruj přímo
if ($path !== '/' && is_file($file) && preg_match('#^/(assets|uploads)/#', $path)) {
    return false;
}

require __DIR__ . '/../index.php';
