<?php /** @var array $photos */ ?>
<section class="wrap page-head">
    <p class="kicker reveal">Galerie</p>
    <h1 class="reveal"><?= e(t('gallery.title')) ?></h1>
    <p class="lead reveal"><?= e(t('gallery.intro')) ?></p>
</section>

<section class="wrap">
    <div class="masonry">
        <?php foreach ($photos as $i => $ph): ?>
            <a class="masonry-item reveal" style="--i:<?= $i % 6 ?>" href="<?= url($ph['image']) ?>" data-lightbox data-caption="<?= e($ph['caption']) ?>">
                <img src="<?= url($ph['thumb'] ?? $ph['image']) ?>" alt="<?= e($ph['caption']) ?>" loading="lazy">
                <?php if ($ph['caption'] !== ''): ?><span class="caption"><?= e($ph['caption']) ?></span><?php endif; ?>
            </a>
        <?php endforeach; ?>
    </div>
    <?php if (!$photos): ?><p class="muted">Fotky brzy doplníme.</p><?php endif; ?>
</section>
