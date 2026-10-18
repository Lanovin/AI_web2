<?php
declare(strict_types=1);

require __DIR__ . '/src/bootstrap.php';

$router = new Router();
require __DIR__ . '/src/routes.php';

$router->dispatch(
    $_SERVER['REQUEST_METHOD'],
    parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/'
);
