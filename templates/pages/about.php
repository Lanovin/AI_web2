<?php /** @var array $photos */ $s = settings(); ?>
<section class="wrap page-head">
    <p class="kicker reveal">Kdo jsme</p>
    <h1 class="reveal"><?= e(t('about.title')) ?></h1>
    <p class="lead reveal"><?= e(t('about.lead')) ?></p>
</section>

<section class="wrap about-grid">
    <div class="about-photo reveal">
        <img src="<?= url($s['about_image']) ?>" alt="Rodina před sklepem" loading="lazy">
    </div>
    <div class="about-text">
        <div class="prose reveal"><?= nl2p(t('about.text')) ?></div>
        <dl class="stats reveal">
            <div><dt><?= e(t('about.stat1_value')) ?></dt><dd><?= e(t('about.stat1_label')) ?></dd></div>
            <div><dt><?= e(t('about.stat2_value')) ?></dt><dd><?= e(t('about.stat2_label')) ?></dd></div>
            <div><dt><?= e(t('about.stat3_value')) ?></dt><dd><?= e(t('about.stat3_label')) ?></dd></div>
        </dl>
        <div class="cellar-links reveal">
            <a class="arrow-link big" href="<?= url('/vina') ?>">Naše vína <span aria-hidden="true">→</span></a>
            <a class="arrow-link big" href="<?= url('/kontakt') ?>">Domluvit degustaci <span aria-hidden="true">→</span></a>
        </div>
    </div>
</section>

<?php if ($photos): ?>
<section class="wrap section-gap">
    <div class="section-head">
        <h2>Z vinice a ze sklepa</h2>
        <a class="arrow-link" href="<?= url('/galerie') ?>">Celá galerie <span aria-hidden="true">→</span></a>
    </div>
    <div class="photo-strip">
        <?php foreach ($photos as $i => $ph): ?>
            <a class="photo-strip-item reveal" style="--i:<?= $i ?>" href="<?= url($ph['image']) ?>" data-lightbox data-caption="<?= e($ph['caption']) ?>">
                <img src="<?= url($ph['thumb'] ?? $ph['image']) ?>" alt="<?= e($ph['caption']) ?>" loading="lazy">
            </a>
        <?php endforeach; ?>
    </div>
</section>
<?php endif; ?>
