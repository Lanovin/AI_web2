<header class="admin-head">
    <h1>Změna hesla</h1>
</header>
<form method="post" action="<?= url('/admin/heslo') ?>" class="panel narrow">
    <?= csrf_field() ?>
    <label class="field"><span>Současné heslo</span><input type="password" name="current" required autocomplete="current-password"></label>
    <label class="field"><span>Nové heslo (min. 8 znaků)</span><input type="password" name="new" required minlength="8" autocomplete="new-password"></label>
    <label class="field"><span>Nové heslo znovu</span><input type="password" name="confirm" required minlength="8" autocomplete="new-password"></label>
    <button class="btn" type="submit">Změnit heslo</button>
</form>
