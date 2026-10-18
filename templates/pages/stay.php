<?php /** @var array $features */ $s = settings(); $old = $_SESSION['old'] ?? []; unset($_SESSION['old']); ?>
<section class="wrap page-head">
    <p class="kicker reveal">Ubytování</p>
    <h1 class="reveal"><?= e(t('stay.title')) ?></h1>
    <p class="lead reveal"><?= e(t('stay.lead')) ?></p>
</section>

<section class="wrap stay-page-grid">
    <div class="stay-page-photo reveal">
        <img src="<?= url($s['stay_image']) ?>" alt="Ubytování nad sklepem" loading="lazy">
    </div>
    <div class="stay-page-text">
        <div class="prose reveal"><?= nl2p(t('stay.text')) ?></div>
        <ul class="features reveal">
            <?php foreach ($features as $f): ?><li><?= e($f) ?></li><?php endforeach; ?>
        </ul>
        <p class="stay-price reveal"><?= e($s['stay_price']) ?></p>
        <?php if (!empty($s['stay_booking_url'])): ?>
            <a class="btn btn-dark reveal" href="<?= e($s['stay_booking_url']) ?>" target="_blank" rel="noopener">Rezervovat online</a>
        <?php else: ?>
            <a class="btn btn-dark reveal" href="#rezervace">Poslat poptávku</a>
        <?php endif; ?>
    </div>
</section>

<section class="stay-panel" id="rezervace">
    <div class="wrap">
        <div class="section-head">
            <h2>Poptávka termínu</h2>
            <p class="muted">Ozveme se do dvou dnů s potvrzením.</p>
        </div>
        <form method="post" action="<?= url('/ubytovani') ?>" class="card form-card reveal" novalidate>
            <?= csrf_field() ?>
            <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
            <div class="field-grid">
                <label class="field"><span>Jméno *</span><input type="text" name="name" required value="<?= e($old['name'] ?? '') ?>"></label>
                <label class="field"><span>E-mail *</span><input type="email" name="email" required value="<?= e($old['email'] ?? '') ?>"></label>
                <label class="field"><span>Telefon</span><input type="tel" name="phone" value="<?= e($old['phone'] ?? '') ?>"></label>
                <label class="field"><span>Počet hostů</span><input type="number" name="guests" min="1" max="6" value="<?= e($old['guests'] ?? 2) ?>"></label>
                <label class="field"><span>Příjezd *</span><input type="date" name="date_from" required value="<?= e($old['from'] ?? '') ?>"></label>
                <label class="field"><span>Odjezd</span><input type="date" name="date_to" value="<?= e($old['to'] ?? '') ?>"></label>
                <label class="field wide"><span>Vzkaz</span><textarea name="message" rows="3"><?= e($old['note'] ?? '') ?></textarea></label>
            </div>
            <button class="btn btn-dark" type="submit">Odeslat poptávku</button>
        </form>
    </div>
</section>
