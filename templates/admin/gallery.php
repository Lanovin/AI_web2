<?php /** @var array $photos */ ?>
<header class="admin-head">
    <h1>Galerie</h1>
</header>

<form method="post" action="<?= url('/admin/galerie') ?>" enctype="multipart/form-data" class="panel">
    <?= csrf_field() ?>
    <h2>Nahrát fotky</h2>
    <p class="muted small">Můžete vybrat víc souborů najednou. Fotky se automaticky zmenší.</p>
    <div class="inline-form">
        <input type="file" name="photos[]" accept="image/*" multiple required>
        <button class="btn" type="submit">Nahrát</button>
    </div>
</form>

<div class="gallery-admin">
    <?php foreach ($photos as $ph): ?>
        <form method="post" action="<?= url('/admin/galerie/' . $ph['id']) ?>" class="gallery-admin-item">
            <?= csrf_field() ?>
            <img src="<?= url($ph['thumb'] ?? $ph['image']) ?>" alt="">
            <input type="text" name="caption" value="<?= e($ph['caption']) ?>" placeholder="Popisek">
            <div class="gallery-admin-actions">
                <button type="submit" name="move" value="up" class="mini" aria-label="Posunout dopředu">◀</button>
                <button type="submit" name="move" value="down" class="mini" aria-label="Posunout dozadu">▶</button>
                <button type="submit" class="btn btn-small">Uložit</button>
                <button type="submit" class="btn btn-danger btn-small" formaction="<?= url('/admin/galerie/' . $ph['id'] . '/smazat') ?>" data-confirm="Odebrat fotku z galerie?">Odebrat</button>
            </div>
        </form>
    <?php endforeach; ?>
</div>
