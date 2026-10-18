<?php /** @var array $product @var array $others @var array $dispatch */
$p = $product; $in_stock = product_in_stock($p); ?>
<section class="wrap product">
    <nav class="crumbs reveal" aria-label="Drobečková navigace">
        <a href="<?= url('/vina') ?>">Vína</a> <span aria-hidden="true">/</span> <span><?= e($p['name']) ?> <?= e($p['year']) ?></span>
    </nav>

    <div class="product-grid">
        <div class="product-img reveal">
            <img src="<?= product_image($p) ?>" alt="<?= e($p['name'] . ' ' . $p['year']) ?>">
        </div>

        <div class="product-info">
            <?php if (!empty($p['badge'])): ?><span class="badge reveal"><?= e($p['badge']) ?></span><?php endif; ?>
            <h1 class="reveal"><?= e($p['name']) ?> <span class="year"><?= e($p['year']) ?></span></h1>
            <p class="product-meta reveal"><?= e($p['type']) ?> · <?= e($p['taste']) ?> · <?= e($p['volume']) ?><?= $p['alcohol'] ? ' · ' . e($p['alcohol']) . ' obj.' : '' ?></p>
            <p class="lead reveal"><?= e($p['short']) ?></p>
            <div class="prose reveal"><?= nl2p((string) $p['description']) ?></div>

            <div class="buy-box reveal">
                <div class="buy-price">
                    <span class="price big"><?= money((int) $p['price']) ?></span>
                    <span class="muted">za láhev <?= e($p['volume']) ?></span>
                </div>
                <?php if ($in_stock): ?>
                <form method="post" action="<?= url('/kosik/pridat') ?>" class="buy-form">
                    <?= csrf_field() ?>
                    <input type="hidden" name="product_id" value="<?= e($p['id']) ?>">
                    <input type="hidden" name="back" value="<?= url('/vino/' . $p['slug']) ?>">
                    <div class="qty" data-qty>
                        <button type="button" data-qty-minus aria-label="Méně">−</button>
                        <input type="number" name="qty" value="1" min="1" max="<?= $p['stock'] !== null && $p['stock'] !== '' ? (int) $p['stock'] : 60 ?>" inputmode="numeric" aria-label="Počet lahví">
                        <button type="button" data-qty-plus aria-label="Více">+</button>
                    </div>
                    <button class="btn btn-dark" type="submit">Přidat do košíku</button>
                </form>
                <?php if ($p['stock'] !== null && $p['stock'] !== '' && (int) $p['stock'] <= 6): ?>
                    <p class="muted small">Skladem posledních <?= (int) $p['stock'] ?> <?= plural((int) $p['stock'], 'láhev', 'láhve', 'lahví') ?>.</p>
                <?php endif; ?>
                <?php else: ?>
                    <p class="soldout">Momentálně vyprodáno. <a href="<?= url('/kontakt') ?>">Napište nám</a>, dáme vědět, až bude.</p>
                <?php endif; ?>
            </div>

            <div class="reveal">
                <?php $compact = true; require __DIR__ . '/../partials/dispatch.php'; ?>
            </div>
        </div>
    </div>
</section>

<?php if ($others): ?>
<section class="wrap section-gap">
    <div class="section-head">
        <h2>Mohlo by vám chutnat</h2>
        <a class="arrow-link" href="<?= url('/vina') ?>">Všechna vína <span aria-hidden="true">→</span></a>
    </div>
    <div class="wine-grid three">
        <?php foreach ($others as $i => $o): ?>
            <article class="wine-card reveal" style="--i:<?= $i ?>">
                <a class="wine-card-img" href="<?= url('/vino/' . $o['slug']) ?>"><img src="<?= product_image($o) ?>" alt="" loading="lazy"></a>
                <div class="wine-card-body">
                    <p class="wine-card-meta"><?= e($o['year']) ?> · <?= e($o['type']) ?></p>
                    <h3 class="wine-card-name"><a href="<?= url('/vino/' . $o['slug']) ?>"><?= e($o['name']) ?></a></h3>
                    <div class="wine-card-foot"><span class="price"><?= money((int) $o['price']) ?></span></div>
                </div>
            </article>
        <?php endforeach; ?>
    </div>
</section>
<?php endif; ?>
