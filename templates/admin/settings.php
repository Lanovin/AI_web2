<?php /** @var array $s @var array $dispatch @var bool $stripe_configured @var bool $resend_configured */ ?>
<header class="admin-head">
    <h1>Nastavení</h1>
</header>

<nav class="subnav">
    <a href="#kontakt">Kontakt</a><a href="#expedice">Expedice</a><a href="#doprava">Doprava a platba</a><a href="#ubytovani">Ubytování</a><a href="#obrazky">Obrázky</a><a href="#sluzby">Služby</a>
</nav>

<form method="post" action="<?= url('/admin/nastaveni') ?>" enctype="multipart/form-data">
    <?= csrf_field() ?>

    <section class="panel" id="kontakt">
        <h2>Vinařství a kontakt</h2>
        <div class="field-grid">
            <label class="field"><span>Název</span><input type="text" name="site_name" value="<?= e($s['site_name']) ?>"></label>
            <label class="field"><span>Podtitul</span><input type="text" name="tagline" value="<?= e($s['tagline']) ?>"></label>
            <label class="field"><span>E-mail (sem chodí objednávky a zprávy)</span><input type="email" name="email" value="<?= e($s['email']) ?>"></label>
            <label class="field"><span>Telefon</span><input type="text" name="phone" value="<?= e($s['phone']) ?>"></label>
            <label class="field wide"><span>Adresa</span><input type="text" name="address" value="<?= e($s['address']) ?>"></label>
            <label class="field"><span>IČO</span><input type="text" name="ico" value="<?= e($s['ico']) ?>"></label>
            <label class="field"><span>DIČ</span><input type="text" name="dic" value="<?= e($s['dic']) ?>"></label>
            <label class="field"><span>Instagram (odkaz)</span><input type="url" name="instagram" value="<?= e($s['instagram']) ?>"></label>
            <label class="field"><span>Facebook (odkaz)</span><input type="url" name="facebook" value="<?= e($s['facebook']) ?>"></label>
            <label class="field wide"><span>Mapa – adresa z Google Maps „Vložit mapu“ (src="…")</span><input type="url" name="map_embed" value="<?= e($s['map_embed']) ?>" placeholder="https://www.google.com/maps/embed?pb=…"></label>
        </div>
    </section>

    <section class="panel" id="expedice">
        <h2>Expedice objednávek</h2>
        <p class="muted small">Objednávky posíláte jednou za X dní. Zadejte datum jedné konkrétní expedice (kotva) – od ní se dopočítávají všechny další termíny. Nejbližší expedice podle tohoto nastavení: <strong><?= e($dispatch['dispatch_text']) ?></strong>, další <?= e(cz_date($dispatch['next_after'])) ?>.</p>
        <div class="field-grid">
            <label class="field"><span>Datum jedné expedice (kotva)</span><input type="date" name="dispatch_anchor" value="<?= e($s['dispatch_anchor']) ?>"></label>
            <label class="field"><span>Interval (dní)</span><input type="number" name="dispatch_interval_days" value="<?= e($s['dispatch_interval_days']) ?>" min="1"></label>
            <label class="field"><span>Uzávěrka objednávek (dní před expedicí)</span><input type="number" name="dispatch_cutoff_days" value="<?= e($s['dispatch_cutoff_days']) ?>" min="0"></label>
            <label class="field"><span>Doručení nejdříve (dní po expedici)</span><input type="number" name="delivery_days_min" value="<?= e($s['delivery_days_min']) ?>" min="0"></label>
            <label class="field"><span>Doručení nejpozději (dní po expedici)</span><input type="number" name="delivery_days_max" value="<?= e($s['delivery_days_max']) ?>" min="0"></label>
        </div>
    </section>

    <section class="panel" id="doprava">
        <h2>Doprava a platba</h2>
        <div class="field-grid">
            <label class="field"><span>Cena dopravy (Kč)</span><input type="number" name="shipping_price" value="<?= e($s['shipping_price']) ?>" min="0"></label>
            <label class="field"><span>Doprava zdarma od (Kč, 0 = nikdy)</span><input type="number" name="free_shipping_from" value="<?= e($s['free_shipping_from']) ?>" min="0"></label>
            <label class="field wide"><span>Číslo účtu pro platbu převodem</span><input type="text" name="bank_account" value="<?= e($s['bank_account']) ?>"></label>
        </div>
        <label class="check"><input type="checkbox" name="pickup_enabled" <?= $s['pickup_enabled'] ? 'checked' : '' ?>> <span>Nabízet osobní odběr ve sklepě</span></label>
        <label class="check"><input type="checkbox" name="payment_card" <?= $s['payment_card'] ? 'checked' : '' ?>> <span>Platba kartou (Stripe) <?= $stripe_configured ? '' : '– <em>klíče nejsou nastavené v config.php, karta se zákazníkům nenabídne</em>' ?></span></label>
        <label class="check"><input type="checkbox" name="payment_transfer" <?= $s['payment_transfer'] ? 'checked' : '' ?>> <span>Platba bankovním převodem</span></label>
    </section>

    <section class="panel" id="ubytovani">
        <h2>Ubytování</h2>
        <div class="field-grid">
            <label class="field"><span>Cena (text, např. „od 1 200 Kč / noc“)</span><input type="text" name="stay_price" value="<?= e($s['stay_price']) ?>"></label>
            <label class="field"><span>Odkaz na externí rezervaci (Booking, Airbnb…) – prázdné = poptávkový formulář</span><input type="url" name="stay_booking_url" value="<?= e($s['stay_booking_url']) ?>"></label>
        </div>
    </section>

    <section class="panel" id="obrazky">
        <h2>Obrázky webu</h2>
        <div class="img-fields">
            <?php foreach (['logo' => 'Logo (PNG/SVG s průhledným pozadím; prázdné = text)', 'hero_image' => 'Hlavní fotka na úvodu (na šířku)', 'cellar_image' => 'Fotka sklepa (úvod)', 'stay_image' => 'Fotka ubytování (na výšku)', 'about_image' => 'Fotka na stránce O nás'] as $key => $label): ?>
                <div class="img-field">
                    <div class="img-preview small"><?php if (!empty($s[$key])): ?><img src="<?= url($s[$key]) ?>" alt=""><?php else: ?><span class="muted">bez obrázku</span><?php endif; ?></div>
                    <label class="field"><span><?= e($label) ?></span><input type="file" name="<?= $key ?>" accept="image/*"></label>
                    <?php if (!empty($s[$key])): ?><label class="check"><input type="checkbox" name="remove_<?= $key ?>"> <span>Odebrat</span></label><?php endif; ?>
                </div>
            <?php endforeach; ?>
        </div>
    </section>

    <section class="panel" id="sluzby">
        <h2>Napojené služby</h2>
        <dl class="dl">
            <dt>Stripe (platby kartou)</dt><dd><?= $stripe_configured ? '<span class="status status-paid">nastaveno</span>' : '<span class="status status-pending">chybí klíč</span> – doplňte STRIPE_SECRET_KEY do config.php' ?></dd>
            <dt>Resend (e-maily)</dt><dd><?= $resend_configured ? '<span class="status status-paid">nastaveno</span>' : '<span class="status status-pending">chybí klíč</span> – e-maily se zatím jen zapisují do data/mail.log' ?></dd>
        </dl>
    </section>

    <div class="sticky-actions"><button class="btn" type="submit">Uložit nastavení</button></div>
</form>
