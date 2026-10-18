<?php
/** @var string $content */
$s = settings();
$body_class = $body_class ?? '';
$cart_n = cart_count();
$current = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$nav = [
    '/vina'      => 'Vína',
    '/o-nas'     => 'O nás',
    '/galerie'   => 'Galerie',
    '/ubytovani' => 'Ubytování',
    '/kontakt'   => 'Kontakt',
];
$is_active = fn(string $href) => $href === '/' ? $current === '/' : str_starts_with($current, $href) || ($href === '/vina' && str_starts_with($current, '/vino/'));
?>
<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($title ?? $s['site_name']) ?></title>
<meta name="description" content="<?= e($meta_description ?? t('footer.claim')) ?>">
<link rel="icon" href="<?= url('assets/img/favicon.svg') ?>" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,300;1,9..144,400&family=Karla:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Caveat:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="<?= url('assets/css/site.css') ?>?v=<?= filemtime(__DIR__ . '/../assets/css/site.css') ?>">
<script>document.documentElement.classList.add('js');</script>
</head>
<body class="<?= e($body_class) ?>">
<a class="skip" href="#obsah">Přejít na obsah</a>

<header class="site-header" id="hlavicka">
    <div class="wrap header-inner">
        <a class="brand" href="<?= url('/') ?>" aria-label="<?= e($s['site_name']) ?> – úvod">
            <?php if (!empty($s['logo'])): ?>
                <img src="<?= url($s['logo']) ?>" alt="<?= e($s['site_name']) ?>">
            <?php else: ?>
                <span class="brand-mark"><?= e(mb_strtolower($s['site_name'])) ?></span>
            <?php endif; ?>
        </a>

        <nav class="main-nav" id="menu" aria-label="Hlavní menu">
            <?php foreach ($nav as $href => $label): ?>
                <a href="<?= url($href) ?>" <?= $is_active($href) ? 'aria-current="page"' : '' ?>><?= e($label) ?></a>
            <?php endforeach; ?>
        </nav>

        <div class="header-tools">
            <a class="cart-link" href="<?= url('/kosik') ?>" aria-label="Košík, <?= $cart_n ?> <?= plural($cart_n, 'položka', 'položky', 'položek') ?>">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>
                <span class="cart-count" data-cart-count <?= $cart_n === 0 ? 'hidden' : '' ?>><?= $cart_n ?></span>
            </a>
            <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle>
                <span></span><span></span>
                <span class="sr-only">Menu</span>
            </button>
        </div>
    </div>
</header>

<?php $flashes = flash_pull(); if ($flashes): ?>
<div class="flashes wrap" role="status">
    <?php foreach ($flashes as $f): ?>
        <div class="flash flash-<?= e($f['type']) ?>"><?= e($f['message']) ?></div>
    <?php endforeach; ?>
</div>
<?php endif; ?>

<main id="obsah">
<?= $content ?>
</main>

<footer class="site-footer">
    <div class="wrap footer-grid">
        <div class="footer-brand">
            <?php if (!empty($s['logo'])): ?>
                <img src="<?= url($s['logo']) ?>" alt="" class="footer-logo">
            <?php else: ?>
                <span class="brand-mark"><?= e(mb_strtolower($s['site_name'])) ?></span>
            <?php endif; ?>
            <p><?= e(t('footer.claim')) ?></p>
        </div>
        <div>
            <h4>Kontakt</h4>
            <p><a href="mailto:<?= e($s['email']) ?>"><?= e($s['email']) ?></a><br>
               <a href="tel:<?= e(preg_replace('/\s+/', '', $s['phone'])) ?>"><?= e($s['phone']) ?></a></p>
            <p><?= nl2br(e($s['address'])) ?></p>
        </div>
        <div>
            <h4>Web</h4>
            <p class="footer-links">
                <?php foreach ($nav as $href => $label): ?><a href="<?= url($href) ?>"><?= e($label) ?></a><?php endforeach; ?>
                <a href="<?= url('/kosik') ?>">Košík</a>
            </p>
        </div>
        <div>
            <h4>Sledujte nás</h4>
            <p class="footer-links">
                <?php if (!empty($s['instagram'])): ?><a href="<?= e($s['instagram']) ?>" target="_blank" rel="noopener">Instagram</a><?php endif; ?>
                <?php if (!empty($s['facebook'])): ?><a href="<?= e($s['facebook']) ?>" target="_blank" rel="noopener">Facebook</a><?php endif; ?>
                <?php if (empty($s['instagram']) && empty($s['facebook'])): ?><span class="muted">Brzy doplníme</span><?php endif; ?>
            </p>
            <?php if (!empty($s['ico'])): ?><p class="muted small">IČO <?= e($s['ico']) ?><?= !empty($s['dic']) ? ', DIČ ' . e($s['dic']) : '' ?></p><?php endif; ?>
        </div>
    </div>
    <div class="wrap footer-bottom">
        <span>© <?= date('Y') ?> <?= e($s['site_name']) ?></span>
        <span><?= e(t('shop.age_note')) ?></span>
    </div>
</footer>

<script src="<?= url('assets/js/site.js') ?>?v=<?= filemtime(__DIR__ . '/../assets/js/site.js') ?>" defer></script>
</body>
</html>
