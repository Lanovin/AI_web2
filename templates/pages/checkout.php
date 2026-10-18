<?php /** @var array $items @var int $subtotal @var array $dispatch @var array $old @var int $shipping_price @var bool $card @var bool $transfer @var bool $pickup */
$v = fn(string $k, string $d = '') => e($old[$k] ?? $d);
$ship_sel = $old['shipping_method'] ?? 'delivery';
$pay_sel  = $old['payment_method'] ?? ($card ? 'card' : 'transfer');
?>
<section class="wrap page-head">
    <p class="kicker reveal">E-shop</p>
    <h1 class="reveal">Pokladna</h1>
</section>

<section class="wrap checkout">
    <div class="checkout-notice reveal">
        <?php $compact = false; require __DIR__ . '/../partials/dispatch.php'; ?>
    </div>

    <form method="post" action="<?= url('/pokladna') ?>" class="checkout-grid" id="formular" novalidate>
        <?= csrf_field() ?>
        <div class="checkout-form">
            <fieldset class="card reveal">
                <legend>1. Kontakt</legend>
                <div class="field-grid">
                    <label class="field"><span>Jméno a příjmení *</span><input type="text" name="name" value="<?= $v('name') ?>" required autocomplete="name"></label>
                    <label class="field"><span>E-mail *</span><input type="email" name="email" value="<?= $v('email') ?>" required autocomplete="email"></label>
                    <label class="field"><span>Telefon *</span><input type="tel" name="phone" value="<?= $v('phone') ?>" required autocomplete="tel"></label>
                </div>
            </fieldset>

            <fieldset class="card reveal">
                <legend>2. Doručení</legend>
                <div class="choice-list">
                    <label class="choice">
                        <input type="radio" name="shipping_method" value="delivery" <?= $ship_sel === 'delivery' ? 'checked' : '' ?> data-shipping data-cost="<?= $shipping_price ?>">
                        <span class="choice-body">
                            <span class="choice-title">Doručení balíkem na adresu</span>
                            <span class="choice-note">Odesíláme <?= e($dispatch['dispatch_text']) ?>, dorazí <?= e($dispatch['delivery_text']) ?>. Balíme do pevné krabice, láhve dorazí v pořádku.</span>
                        </span>
                        <span class="choice-price"><?= $shipping_price === 0 ? 'zdarma' : money($shipping_price) ?></span>
                    </label>
                    <?php if ($pickup): ?>
                    <label class="choice">
                        <input type="radio" name="shipping_method" value="pickup" <?= $ship_sel === 'pickup' ? 'checked' : '' ?> data-shipping data-cost="0">
                        <span class="choice-body">
                            <span class="choice-title">Osobní odběr ve sklepě</span>
                            <span class="choice-note"><?= e(setting('address')) ?>. Připravíme do 2 dnů, termín vyzvednutí domluvíme telefonicky.</span>
                        </span>
                        <span class="choice-price">zdarma</span>
                    </label>
                    <?php endif; ?>
                </div>
                <div class="field-grid address-fields" data-address>
                    <label class="field wide"><span>Ulice a číslo popisné *</span><input type="text" name="street" value="<?= $v('street') ?>" autocomplete="street-address"></label>
                    <label class="field"><span>Město *</span><input type="text" name="city" value="<?= $v('city') ?>" autocomplete="address-level2"></label>
                    <label class="field"><span>PSČ *</span><input type="text" name="zip" value="<?= $v('zip') ?>" autocomplete="postal-code" inputmode="numeric"></label>
                </div>
            </fieldset>

            <fieldset class="card reveal">
                <legend>3. Platba</legend>
                <div class="choice-list">
                    <?php if ($card): ?>
                    <label class="choice">
                        <input type="radio" name="payment_method" value="card" <?= $pay_sel === 'card' ? 'checked' : '' ?>>
                        <span class="choice-body">
                            <span class="choice-title">Kartou online</span>
                            <span class="choice-note">Bezpečná platba přes Stripe. Po odeslání objednávky vás přesměrujeme na platební stránku.</span>
                        </span>
                    </label>
                    <?php endif; ?>
                    <?php if ($transfer): ?>
                    <label class="choice">
                        <input type="radio" name="payment_method" value="transfer" <?= $pay_sel === 'transfer' ? 'checked' : '' ?>>
                        <span class="choice-body">
                            <span class="choice-title">Bankovním převodem</span>
                            <span class="choice-note">Číslo účtu a variabilní symbol pošleme e-mailem. Zásilku odešleme po připsání platby.</span>
                        </span>
                    </label>
                    <?php endif; ?>
                    <?php if (!$card && !$transfer): ?><p class="flash flash-error">Momentálně není dostupný žádný způsob platby. Napište nám prosím.</p><?php endif; ?>
                </div>
                <label class="field"><span>Poznámka k objednávce</span><textarea name="note" rows="3"><?= $v('note') ?></textarea></label>
                <label class="check"><input type="checkbox" name="age" required <?= isset($old['name']) ? '' : '' ?>> <span>Potvrzuji, že je mi 18 a více let. *</span></label>
                <label class="check"><input type="checkbox" name="terms" required> <span>Souhlasím se zpracováním údajů pro vyřízení objednávky a beru na vědomí, že objednávky odesíláte jednou za <?= $dispatch['interval'] ?> dní. *</span></label>
            </fieldset>
        </div>

        <aside class="checkout-side">
            <div class="card summary reveal">
                <h3>Vaše objednávka</h3>
                <ul class="summary-items">
                    <?php foreach ($items as $item): ?>
                        <li><span><?= $item['qty'] ?>× <?= e($item['product']['name']) ?> <?= e($item['product']['year']) ?></span><span><?= money($item['total']) ?></span></li>
                    <?php endforeach; ?>
                </ul>
                <div class="row"><span>Zboží</span><span><?= money($subtotal) ?></span></div>
                <div class="row"><span>Doprava</span><span data-shipping-cost data-format="<?= $shipping_price ?>"><?= $ship_sel === 'pickup' ? 'zdarma' : ($shipping_price === 0 ? 'zdarma' : money($shipping_price)) ?></span></div>
                <div class="row total"><span>Celkem</span><strong data-total data-subtotal="<?= $subtotal ?>"><?= money($subtotal + ($ship_sel === 'pickup' ? 0 : $shipping_price)) ?></strong></div>
                <button class="btn btn-dark wide" type="submit" <?= (!$card && !$transfer) ? 'disabled' : '' ?>>Dokončit objednávku</button>
                <p class="muted small">Odesíláme <strong><?= e($dispatch['dispatch_text']) ?></strong>. Potvrzení s termínem vám přijde e-mailem.</p>
                <a class="arrow-link small" href="<?= url('/kosik') ?>"><span aria-hidden="true">←</span> Upravit košík</a>
            </div>
        </aside>
    </form>
</section>
