<?php $s = settings(); $old = $_SESSION['old'] ?? []; unset($_SESSION['old']); ?>
<section class="wrap page-head">
    <p class="kicker reveal">Kontakt</p>
    <h1 class="reveal"><?= e(t('contact.title')) ?></h1>
    <p class="lead reveal"><?= e(t('contact.intro')) ?></p>
</section>

<section class="wrap contact-grid">
    <div class="contact-info">
        <div class="contact-block reveal">
            <h3>Napište nebo zavolejte</h3>
            <p class="big-link"><a href="mailto:<?= e($s['email']) ?>"><?= e($s['email']) ?></a></p>
            <p class="big-link"><a href="tel:<?= e(preg_replace('/\s+/', '', $s['phone'])) ?>"><?= e($s['phone']) ?></a></p>
        </div>
        <div class="contact-block reveal">
            <h3>Kde nás najdete</h3>
            <p><?= nl2br(e($s['address'])) ?></p>
            <div class="prose"><?= nl2p(t('contact.hours')) ?></div>
        </div>
        <?php if (!empty($s['ico'])): ?>
        <div class="contact-block reveal">
            <h3>Fakturační údaje</h3>
            <p class="muted">IČO <?= e($s['ico']) ?><?= !empty($s['dic']) ? '<br>DIČ ' . e($s['dic']) : '' ?></p>
        </div>
        <?php endif; ?>
    </div>

    <form method="post" action="<?= url('/kontakt') ?>" class="card form-card reveal" id="formular" novalidate>
        <?= csrf_field() ?>
        <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <h3>Zpráva</h3>
        <div class="field-grid">
            <label class="field"><span>Jméno *</span><input type="text" name="name" required value="<?= e($old['name'] ?? '') ?>"></label>
            <label class="field"><span>E-mail *</span><input type="email" name="email" required value="<?= e($old['email'] ?? '') ?>"></label>
            <label class="field wide"><span>Zpráva *</span><textarea name="message" rows="5" required><?= e($old['message'] ?? '') ?></textarea></label>
        </div>
        <button class="btn btn-dark" type="submit">Odeslat zprávu</button>
    </form>
</section>

<?php if (!empty($s['map_embed'])): ?>
<section class="wrap section-gap">
    <div class="map reveal"><iframe src="<?= e($s['map_embed']) ?>" loading="lazy" title="Mapa" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
</section>
<?php endif; ?>
