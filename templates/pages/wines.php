<?php /** @var array $items @var string $filter @var array $dispatch */ ?>
<section class="page-head wrap">
    <p class="kicker reveal">E-shop</p>
    <h1 class="reveal"><?= e(t('shop.title')) ?></h1>
    <p class="lead reveal"><?= e(t('shop.intro')) ?></p>
</section>

<section class="wrap shop-toolbar reveal">
    <nav class="filters" aria-label="Filtr podle typu">
        <?php $types = ['' => 'Všechna', 'bílé' => 'Bílá', 'červené' => 'Červená', 'růžové' => 'Růžová'];
        foreach ($types as $key => $label):
            if ($key !== '' && !array_filter(products(), fn($p) => $p['type'] === $key)) continue; ?>
            <a href="<?= url('/vina') . ($key !== '' ? '?typ=' . rawurlencode($key) : '') ?>" <?= $filter === $key ? 'aria-current="true"' : '' ?>><?= e($label) ?></a>
        <?php endforeach; ?>
    </nav>
    <p class="muted"><?= count($items) ?> <?= plural(count($items), 'víno', 'vína', 'vín') ?></p>
</section>

<section class="wrap">
    <div class="wine-grid">
        <?php foreach ($items as $i => $p): $in_stock = product_in_stock($p); ?>
            <article class="wine-card reveal" style="--i:<?= $i % 4 ?>">
                <a class="wine-card-img" href="<?= url('/vino/' . $p['slug']) ?>">
                    <img src="<?= product_image($p) ?>" alt="<?= e($p['name'] . ' ' . $p['year']) ?>" loading="lazy">
                    <?php if (!empty($p['badge'])): ?><span class="badge"><?= e($p['badge']) ?></span><?php endif; ?>
                    <?php if (!$in_stock): ?><span class="badge badge-dark">Vyprodáno</span><?php endif; ?>
                </a>
                <div class="wine-card-body">
                    <p class="wine-card-meta"><?= e($p['year']) ?> · <?= e($p['type']) ?> · <?= e($p['taste']) ?></p>
                    <h2 class="wine-card-name"><a href="<?= url('/vino/' . $p['slug']) ?>"><?= e($p['name']) ?></a></h2>
                    <p class="wine-card-short"><?= e($p['short']) ?></p>
                    <div class="wine-card-foot">
                        <span class="price"><?= money((int) $p['price']) ?></span>
                        <?php if ($in_stock): ?>
                        <form method="post" action="<?= url('/kosik/pridat') ?>">
                            <?= csrf_field() ?>
                            <input type="hidden" name="product_id" value="<?= e($p['id']) ?>">
                            <input type="hidden" name="qty" value="1">
                            <input type="hidden" name="back" value="<?= url('/vina') . ($filter ? '?typ=' . rawurlencode($filter) : '') ?>">
                            <button class="btn btn-small btn-dark" type="submit">Do košíku</button>
                        </form>
                        <?php else: ?>
                            <span class="muted">Není skladem</span>
                        <?php endif; ?>
                    </div>
                </div>
            </article>
        <?php endforeach; ?>
        <?php if (!$items): ?><p class="muted">V této kategorii teď žádné víno nemáme.</p><?php endif; ?>
    </div>
</section>

<section class="wrap section-gap">
    <?php $compact = false; require __DIR__ . '/../partials/dispatch.php'; ?>
</section>
