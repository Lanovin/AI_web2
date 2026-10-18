<?php
/** @var array $featured @var array $dispatch */
$s = settings();
?>
<section class="hero<?= isset($_GET['otevrit']) ? ' is-open' : '' ?>" data-hero>
    <noscript><style>
        /* bez JavaScriptu ukážeme fotku i vína rovnou */
        .hero-curtain, .hero-hint { display: none; }
        .hero-shade { opacity: 1; }
        .hero-wines { transform: none; }
        .wine-mini { opacity: 1; transform: none; }
    </style></noscript>
    <div class="hero-stage">
        <div class="hero-photo" data-hero-photo>
            <img src="<?= url($s['hero_image']) ?>" alt="Vinice <?= e($s['site_name']) ?>" fetchpriority="high">
            <div class="hero-shade" aria-hidden="true"></div>
            <div class="hero-caption">
                <p class="kicker light"><?= e(t('home.hero.kicker')) ?></p>
                <h1 class="hero-title"><?= e(t('home.hero.title')) ?></h1>
            </div>

            <div class="hero-wines" data-hero-wines>
                <div class="hero-wines-head">
                    <span class="kicker light"><?= e(t('home.featured.title')) ?></span>
                    <a class="arrow-link light" href="<?= url('/vina') ?>">Všechna vína <span aria-hidden="true">→</span></a>
                </div>
                <div class="hero-wine-grid">
                    <?php foreach ($featured as $i => $p): ?>
                        <a class="wine-mini" href="<?= url('/vino/' . $p['slug']) ?>" style="--i:<?= $i ?>">
                            <span class="wine-mini-img"><img src="<?= product_image($p) ?>" alt="" loading="lazy"></span>
                            <span class="wine-mini-body">
                                <?php if (!empty($p['badge'])): ?><span class="badge"><?= e($p['badge']) ?></span><?php endif; ?>
                                <span class="wine-mini-name"><?= e($p['name']) ?></span>
                                <span class="wine-mini-meta"><?= e($p['year']) ?> · <?= e($p['type']) ?> <?= e($p['taste']) ?></span>
                                <span class="wine-mini-price"><?= money((int) $p['price']) ?></span>
                            </span>
                        </a>
                    <?php endforeach; ?>
                </div>
            </div>

            <span class="hero-curtain left" aria-hidden="true"></span>
            <span class="hero-curtain right" aria-hidden="true"></span>
        </div>

        <button class="hero-hint" type="button" data-hero-open>
            <span><?= e(t('home.hero.hint')) ?></span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </button>
    </div>

    <div class="wrap hero-cta">
        <a class="btn btn-small" href="<?= url('/vina') ?>"><?= e(t('home.hero.button')) ?> <span aria-hidden="true">→</span></a>
        <p class="hero-dispatch">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>
            Nejbližší expedice <strong><?= e($dispatch['dispatch_text']) ?></strong>
        </p>
    </div>
</section>

<section class="cellar">
    <div class="wrap cellar-grid">
        <div class="cellar-photo reveal">
            <img src="<?= url($s['cellar_image']) ?>" alt="Náš sklep" loading="lazy">
        </div>
        <div class="cellar-text">
            <p class="kicker reveal"><?= e(t('home.cellar.kicker')) ?></p>
            <h2 class="reveal"><?= e(t('home.cellar.title')) ?></h2>
            <div class="prose reveal"><?= nl2p(t('home.cellar.text')) ?></div>
            <div class="cellar-links reveal">
                <a class="arrow-link big" href="<?= url('/vina') ?>"><?= e(t('home.cellar.link1')) ?> <span aria-hidden="true">→</span></a>
                <a class="arrow-link big" href="<?= url('/galerie') ?>"><?= e(t('home.cellar.link2')) ?> <span aria-hidden="true">→</span></a>
            </div>
        </div>
    </div>
</section>

<section class="stay-panel">
    <div class="wrap stay-grid">
        <div class="stay-photo reveal">
            <img src="<?= url($s['stay_image']) ?>" alt="Ubytování nad sklepem" loading="lazy">
        </div>
        <div class="stay-text">
            <p class="kicker reveal"><?= e(t('home.stay.kicker')) ?></p>
            <h2 class="reveal"><?= e(t('home.stay.title')) ?></h2>
            <div class="prose reveal"><?= nl2p(t('home.stay.text')) ?></div>
            <p class="stay-price reveal"><?= e($s['stay_price']) ?></p>
            <a class="btn btn-dark reveal" href="<?= url('/ubytovani') ?>"><?= e(t('home.stay.button')) ?></a>
        </div>
    </div>
</section>
