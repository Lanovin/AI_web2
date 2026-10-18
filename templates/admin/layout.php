<?php /** @var string $content @var string $title @var bool $default_password */
$current = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$nav = [
    '/admin'            => 'Přehled',
    '/admin/objednavky' => 'Objednávky',
    '/admin/produkty'   => 'Vína',
    '/admin/texty'      => 'Texty',
    '/admin/galerie'    => 'Galerie',
    '/admin/nastaveni'  => 'Nastavení',
];
$active = fn($href) => $href === '/admin' ? $current === '/admin' : (str_starts_with($current, $href) || ($href === '/admin/produkty' && str_starts_with($current, '/admin/produkt/')) || ($href === '/admin/objednavky' && str_starts_with($current, '/admin/objednavka/')));
?>
<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title><?= e($title) ?> – administrace</title>
<link rel="icon" href="<?= url('assets/img/favicon.svg') ?>" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Karla:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="<?= url('assets/css/admin.css') ?>?v=<?= filemtime(__DIR__ . '/../../assets/css/admin.css') ?>">
</head>
<body>
<div class="admin">
    <aside class="admin-side">
        <a class="admin-brand" href="<?= url('/admin') ?>"><?= e(mb_strtolower((string) setting('site_name'))) ?> <small>administrace</small></a>
        <nav>
            <?php foreach ($nav as $href => $label): ?>
                <a href="<?= url($href) ?>" <?= $active($href) ? 'aria-current="page"' : '' ?>><?= e($label) ?></a>
            <?php endforeach; ?>
        </nav>
        <div class="admin-side-foot">
            <a href="<?= url('/') ?>" target="_blank" rel="noopener">Zobrazit web ↗</a>
            <a href="<?= url('/admin/heslo') ?>">Změna hesla</a>
            <form method="post" action="<?= url('/admin/logout') ?>"><?= csrf_field() ?><button type="submit" class="link">Odhlásit</button></form>
        </div>
    </aside>

    <main class="admin-main">
        <?php if ($default_password): ?>
            <div class="flash flash-error">Stále používáte výchozí heslo <strong>admin</strong>. <a href="<?= url('/admin/heslo') ?>">Změňte ho</a>, než web pustíte ven.</div>
        <?php endif; ?>
        <?php foreach (flash_pull() as $f): ?>
            <div class="flash flash-<?= e($f['type']) ?>"><?= e($f['message']) ?></div>
        <?php endforeach; ?>
        <?= $content ?>
    </main>
</div>
<script src="<?= url('assets/js/admin.js') ?>?v=<?= filemtime(__DIR__ . '/../../assets/js/admin.js') ?>" defer></script>
</body>
</html>
