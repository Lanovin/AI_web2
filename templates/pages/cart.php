<?php /** @var array $items @var int $subtotal @var array $dispatch */ ?>
<section class="wrap page-head">
    <p class="kicker reveal">E-shop</p>
    <h1 class="reveal">Košík</h1>
</section>

<section class="wrap cart">
<?php if (!$items): ?>
    <div class="card empty reveal">
        <p>Košík je zatím prázdný.</p>
        <a class="btn btn-dark" href="<?= url('/vina') ?>">Vybrat víno</a>
    </div>
<?php else: ?>
    <form method="post" action="<?= url('/kosik/upravit') ?>" class="cart-grid">
        <?= csrf_field() ?>
        <div class="card cart-items reveal">
            <?php foreach ($items as $item): $p = $item['product']; ?>
                <div class="cart-row">
                    <a class="cart-thumb" href="<?= url('/vino/' . $p['slug']) ?>"><img src="<?= product_image($p) ?>" alt=""></a>
                    <div class="cart-name">
                        <a href="<?= url('/vino/' . $p['slug']) ?>"><?= e($p['name']) ?> <?= e($p['year']) ?></a>
                        <span class="muted small"><?= e($p['type']) ?> · <?= e($p['volume']) ?> · <?= money((int) $p['price']) ?>/ks</span>
                    </div>
                    <div class="qty" data-qty>
                        <button type="button" data-qty-minus aria-label="Méně">−</button>
                        <input type="number" name="qty[<?= e($p['id']) ?>]" value="<?= $item['qty'] ?>" min="0" max="60" inputmode="numeric" aria-label="Počet lahví">
                        <button type="button" data-qty-plus aria-label="Více">+</button>
                    </div>
                    <div class="cart-total"><?= money($item['total']) ?></div>
                    <button class="icon-btn" type="submit" name="remove" value="<?= e($p['id']) ?>" aria-label="Odebrat">×</button>
                </div>
            <?php endforeach; ?>
            <div class="cart-actions">
                <a class="arrow-link" href="<?= url('/vina') ?>"><span aria-hidden="true">←</span> Zpět k vínům</a>
                <button class="btn btn-ghost btn-small" type="submit">Přepočítat</button>
            </div>
        </div>

        <aside class="cart-side">
            <div class="card summary reveal">
                <div class="row"><span>Zboží</span><strong><?= money($subtotal) ?></strong></div>
                <div class="row">
                    <span>Doprava</span>
                    <span><?php $ship = shipping_cost($subtotal, 'delivery'); echo $ship === 0 ? 'zdarma' : money($ship); ?></span>
                </div>
                <?php $free = (int) setting('free_shipping_from'); if ($free > 0 && $subtotal < $free): ?>
                    <p class="muted small">Doprava zdarma od <?= money($free) ?> – chybí vám <?= money($free - $subtotal) ?>.</p>
                <?php endif; ?>
                <div class="row total"><span>Celkem</span><strong><?= money($subtotal + $ship) ?></strong></div>
                <a class="btn btn-dark wide" href="<?= url('/pokladna') ?>">Pokračovat k objednávce</a>
                <p class="muted small">Osobní odběr ve sklepě je zdarma – vyberete v dalším kroku.</p>
            </div>
            <div class="reveal"><?php $compact = false; require __DIR__ . '/../partials/dispatch.php'; ?></div>
        </aside>
    </form>
<?php endif; ?>
</section>
