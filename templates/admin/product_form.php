<?php /** @var array $product @var bool $is_new */ $p = $product; ?>
<header class="admin-head">
    <h1><?= $is_new ? 'Nové víno' : e($p['name'] . ' ' . $p['year']) ?></h1>
    <a class="btn btn-ghost" href="<?= url('/admin/produkty') ?>">← Zpět na seznam</a>
</header>

<form method="post" action="<?= url('/admin/produkt/' . ($is_new ? 'novy' : $p['id'])) ?>" enctype="multipart/form-data" class="form-grid">
    <?= csrf_field() ?>
    <div class="panel">
        <h2>Základní údaje</h2>
        <div class="field-grid">
            <label class="field"><span>Název (odrůda) *</span><input type="text" name="name" value="<?= e($p['name']) ?>" required></label>
            <label class="field"><span>Ročník</span><input type="number" name="year" value="<?= e($p['year']) ?>" min="1990" max="2100"></label>
            <label class="field"><span>Typ</span>
                <select name="type">
                    <?php foreach (['bílé', 'červené', 'růžové'] as $t): ?><option <?= $p['type'] === $t ? 'selected' : '' ?>><?= $t ?></option><?php endforeach; ?>
                </select>
            </label>
            <label class="field"><span>Chuť</span>
                <select name="taste">
                    <?php foreach (['suché', 'polosuché', 'polosladké', 'sladké'] as $t): ?><option <?= $p['taste'] === $t ? 'selected' : '' ?>><?= $t ?></option><?php endforeach; ?>
                </select>
            </label>
            <label class="field"><span>Cena (Kč) *</span><input type="number" name="price" value="<?= e($p['price']) ?>" min="0" required></label>
            <label class="field"><span>Skladem (ks) – prázdné = neomezeno</span><input type="number" name="stock" value="<?= $p['stock'] === null ? '' : e($p['stock']) ?>" min="0"></label>
            <label class="field"><span>Objem</span><input type="text" name="volume" value="<?= e($p['volume']) ?>"></label>
            <label class="field"><span>Alkohol</span><input type="text" name="alcohol" value="<?= e($p['alcohol']) ?>" placeholder="12,5 %"></label>
            <label class="field wide"><span>Krátký popis (jedna věta na kartě)</span><input type="text" name="short" value="<?= e($p['short']) ?>"></label>
            <label class="field wide"><span>Popis (prázdný řádek = nový odstavec)</span><textarea name="description" rows="8"><?= e($p['description']) ?></textarea></label>
        </div>
    </div>

    <div class="side-col">
        <div class="panel">
            <h2>Fotka láhve</h2>
            <div class="img-preview"><img src="<?= product_image($p) ?>" alt=""></div>
            <label class="field"><span>Nahrát novou (PNG s průhledným pozadím vypadá nejlépe)</span><input type="file" name="image" accept="image/*"></label>
            <?php if (!empty($p['image'])): ?><label class="check"><input type="checkbox" name="remove_image"> <span>Odebrat fotku</span></label><?php endif; ?>
        </div>
        <div class="panel">
            <h2>Zobrazení</h2>
            <label class="check"><input type="checkbox" name="active" <?= !empty($p['active']) ? 'checked' : '' ?>> <span>Aktivní (zobrazuje se v e-shopu)</span></label>
            <label class="check"><input type="checkbox" name="featured" <?= !empty($p['featured']) ? 'checked' : '' ?>> <span>Na úvodní stránce</span></label>
            <label class="field"><span>Štítek (např. Novinka, Podzimní tip)</span><input type="text" name="badge" value="<?= e($p['badge']) ?>"></label>
        </div>
        <div class="panel-actions">
            <button class="btn" type="submit">Uložit</button>
        </div>
    </div>
</form>

<?php if (!$is_new): ?>
<form method="post" action="<?= url('/admin/produkt/' . $p['id'] . '/smazat') ?>" class="danger-zone" data-confirm="Opravdu smazat toto víno? Tohle nejde vrátit.">
    <?= csrf_field() ?>
    <button class="btn btn-danger btn-small" type="submit">Smazat víno</button>
</form>
<?php endif; ?>
