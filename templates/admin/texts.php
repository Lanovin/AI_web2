<?php /** @var array $groups */ ?>
<header class="admin-head">
    <h1>Texty webu</h1>
</header>
<p class="muted">Každý text na webu můžete přepsat. Prázdné pole = použije se výchozí text. Změny se projeví hned po uložení.</p>

<nav class="subnav">
    <?php foreach ($groups as $group => $_): ?><a href="#<?= e(slugify($group)) ?>"><?= e($group) ?></a><?php endforeach; ?>
</nav>

<form method="post" action="<?= url('/admin/texty') ?>">
    <?= csrf_field() ?>
    <?php foreach ($groups as $group => $fields): ?>
        <section class="panel" id="<?= e(slugify($group)) ?>">
            <h2><?= e($group) ?></h2>
            <?php foreach ($fields as $f): ?>
                <label class="field">
                    <span><?= e($f['label']) ?></span>
                    <?php if ($f['type'] === 'textarea'): ?>
                        <textarea name="t[<?= e($f['key']) ?>]" rows="<?= min(10, max(3, substr_count($f['value'], "\n") + 2)) ?>"><?= e($f['value']) ?></textarea>
                    <?php else: ?>
                        <input type="text" name="t[<?= e($f['key']) ?>]" value="<?= e($f['value']) ?>">
                    <?php endif; ?>
                </label>
            <?php endforeach; ?>
        </section>
    <?php endforeach; ?>
    <div class="sticky-actions"><button class="btn" type="submit">Uložit všechny texty</button></div>
</form>
