<form method="post" action="<?= url('/admin/login') ?>" class="login-card">
    <?= csrf_field() ?>
    <p class="admin-brand"><?= e(mb_strtolower((string) setting('site_name'))) ?> <small>administrace</small></p>
    <label class="field"><span>Uživatel</span><input type="text" name="username" required autofocus autocomplete="username"></label>
    <label class="field"><span>Heslo</span><input type="password" name="password" required autocomplete="current-password"></label>
    <button class="btn" type="submit">Přihlásit</button>
    <p class="muted small"><a href="<?= url('/') ?>">← Zpět na web</a></p>
</form>
