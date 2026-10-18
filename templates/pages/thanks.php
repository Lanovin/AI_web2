<?php /** @var array $order */
$o = $order;
$dispatch = new DateTimeImmutable($o['dispatch_date']);
$from = new DateTimeImmutable($o['delivery_from']);
$to = new DateTimeImmutable($o['delivery_to']);
$paid = in_array($o['status'], ['paid', 'shipped', 'done'], true);
?>
<section class="wrap page-head">
    <p class="kicker reveal">Objednávka č. <?= e($o['number']) ?></p>
    <h1 class="reveal"><?= $paid ? 'Děkujeme, víno je vaše.' : ($o['payment_method'] === 'card' ? 'Čekáme na potvrzení platby' : 'Děkujeme za objednávku') ?></h1>
</section>

<section class="wrap thanks-grid">
    <div class="card reveal">
        <?php if ($o['payment_method'] === 'transfer'): ?>
            <h3>Jak zaplatit</h3>
            <p>Pošlete prosím <strong><?= money($o['total']) ?></strong> na účet <strong><?= e(setting('bank_account')) ?></strong>, variabilní symbol <strong><?= e($o['number']) ?></strong>. Jakmile platba dorazí, dáme vám vědět. Údaje máte i v e-mailu.</p>
        <?php elseif (!$paid): ?>
            <h3>Platba ještě není potvrzená</h3>
            <p>Pokud jste platbu dokončili, potvrzení dorazí během chvíle e-mailem. Pokud ne, <a href="<?= url('/pokladna') ?>">vraťte se do pokladny</a> a zkuste to znovu, nebo zvolte platbu převodem.</p>
        <?php else: ?>
            <h3>Platba proběhla v pořádku</h3>
            <p>Potvrzení jsme poslali na <strong><?= e($o['customer']['email']) ?></strong>.</p>
        <?php endif; ?>

        <h3>Kdy víno dorazí</h3>
        <?php if ($o['shipping_method'] === 'pickup'): ?>
            <p>Zvolili jste osobní odběr ve sklepě (<?= e(setting('address')) ?>). Ozveme se na <?= e($o['customer']['phone']) ?> a domluvíme, kdy se vám to hodí.</p>
        <?php else: ?>
            <p>Jsme malé vinařství a objednávky posíláme jednou za <?= (int) setting('dispatch_interval_days', 14) ?> dní. Vaši zásilku odešleme <strong><?= e(cz_date_weekday($dispatch)) ?></strong> a dorazí <strong><?= e($from->format('j. n.')) ?> – <?= e(cz_date($to)) ?></strong>.</p>
        <?php endif; ?>
    </div>

    <div class="card summary reveal">
        <h3>Souhrn</h3>
        <ul class="summary-items">
            <?php foreach ($o['items'] as $item): ?>
                <li><span><?= $item['qty'] ?>× <?= e($item['name']) ?> <?= e($item['year']) ?></span><span><?= money($item['total']) ?></span></li>
            <?php endforeach; ?>
        </ul>
        <div class="row"><span>Doprava</span><span><?= $o['shipping'] === 0 ? 'zdarma' : money($o['shipping']) ?></span></div>
        <div class="row total"><span>Celkem</span><strong><?= money($o['total']) ?></strong></div>
        <p class="muted small"><?= e($o['customer']['name']) ?><?= $o['shipping_method'] === 'delivery' ? ', ' . e($o['customer']['street']) . ', ' . e($o['customer']['zip']) . ' ' . e($o['customer']['city']) : '' ?></p>
        <a class="btn btn-ghost wide" href="<?= url('/') ?>">Zpět na úvod</a>
    </div>
</section>
