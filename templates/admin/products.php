<?php /** @var array $items */ ?>
<header class="admin-head">
    <h1>Vína</h1>
    <a class="btn" href="<?= url('/admin/produkt/novy') ?>">+ Nové víno</a>
</header>

<form method="post" action="<?= url('/admin/produkty/poradi') ?>" class="panel" data-sortable>
    <?= csrf_field() ?>
    <p class="muted small">Pořadí změníte tlačítky ▲▼ a uložíte. Vína označená jako „na úvodní stránce“ se zobrazují v hlavní nabídce (první 4).</p>
    <table class="table">
        <thead><tr><th></th><th>Víno</th><th>Typ</th><th>Cena</th><th>Sklad</th><th>Úvod</th><th>Aktivní</th><th></th></tr></thead>
        <tbody>
        <?php foreach ($items as $p): ?>
            <tr>
                <td class="sort-cell">
                    <input type="hidden" name="order[]" value="<?= e($p['id']) ?>">
                    <button type="button" class="mini" data-move="up" aria-label="Nahoru">▲</button>
                    <button type="button" class="mini" data-move="down" aria-label="Dolů">▼</button>
                </td>
                <td class="product-cell">
                    <img src="<?= product_image($p) ?>" alt="">
                    <a href="<?= url('/admin/produkt/' . $p['id']) ?>"><strong><?= e($p['name']) ?> <?= e($p['year']) ?></strong></a>
                    <?php if (!empty($p['badge'])): ?><span class="tag"><?= e($p['badge']) ?></span><?php endif; ?>
                </td>
                <td><?= e($p['type']) ?>, <?= e($p['taste']) ?></td>
                <td><?= money((int) $p['price']) ?></td>
                <td><?= $p['stock'] === null || $p['stock'] === '' ? '∞' : (int) $p['stock'] ?></td>
                <td><?= !empty($p['featured']) ? '●' : '' ?></td>
                <td><?= !empty($p['active']) ? 'ano' : '<span class="muted">ne</span>' ?></td>
                <td><a class="btn btn-ghost btn-small" href="<?= url('/admin/produkt/' . $p['id']) ?>">Upravit</a></td>
            </tr>
        <?php endforeach; ?>
        </tbody>
    </table>
    <div class="panel-foot"><button class="btn" type="submit">Uložit pořadí</button></div>
</form>
