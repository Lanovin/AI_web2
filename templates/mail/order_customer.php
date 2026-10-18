<?php /** @var array $order */ $o = $order;
$dispatch = new DateTimeImmutable($o['dispatch_date']);
$from = new DateTimeImmutable($o['delivery_from']);
$to = new DateTimeImmutable($o['delivery_to']);
$td = 'padding:6px 0;border-bottom:1px solid #EDE9E1;';
?>
<p>Dobrý den, <?= e($o['customer']['name']) ?>,</p>
<p>děkujeme za objednávku č. <strong><?= e($o['number']) ?></strong>.</p>

<?php if ($o['payment_method'] === 'transfer' && $o['status'] === 'pending'): ?>
<p style="background:#FBF1E7;padding:14px 16px;border-radius:10px;">
    <strong>Platba převodem</strong><br>
    Částka: <strong><?= money($o['total']) ?></strong><br>
    Číslo účtu: <strong><?= e(setting('bank_account')) ?></strong><br>
    Variabilní symbol: <strong><?= e($o['number']) ?></strong>
</p>
<?php else: ?>
<p>Platba kartou proběhla v pořádku.</p>
<?php endif; ?>

<p style="background:#FBF1E7;padding:14px 16px;border-radius:10px;">
    <strong>Kdy víno dorazí</strong><br>
    <?php if ($o['shipping_method'] === 'pickup'): ?>
        Zvolili jste osobní odběr ve sklepě (<?= e(setting('address')) ?>). Ozveme se vám na telefon <?= e($o['customer']['phone']) ?> a domluvíme termín.
    <?php else: ?>
        Jsme malé vinařství a objednávky posíláme jednou za <?= (int) setting('dispatch_interval_days', 14) ?> dní.
        Vaši zásilku odešleme <strong><?= e(cz_date_weekday($dispatch)) ?></strong>, dorazí <strong><?= e($from->format('j. n.')) ?> – <?= e(cz_date($to)) ?></strong>.
    <?php endif; ?>
</p>

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;">
<?php foreach ($o['items'] as $item): ?>
    <tr><td style="<?= $td ?>"><?= $item['qty'] ?>× <?= e($item['name']) ?> <?= e($item['year']) ?></td><td align="right" style="<?= $td ?>"><?= money($item['total']) ?></td></tr>
<?php endforeach; ?>
    <tr><td style="<?= $td ?>">Doprava</td><td align="right" style="<?= $td ?>"><?= $o['shipping'] === 0 ? 'zdarma' : money($o['shipping']) ?></td></tr>
    <tr><td style="padding:10px 0;font-weight:bold;">Celkem</td><td align="right" style="padding:10px 0;font-weight:bold;"><?= money($o['total']) ?></td></tr>
</table>

<?php if ($o['shipping_method'] === 'delivery'): ?>
<p><strong>Doručovací adresa</strong><br><?= e($o['customer']['name']) ?><br><?= e($o['customer']['street']) ?><br><?= e($o['customer']['zip']) ?> <?= e($o['customer']['city']) ?></p>
<?php endif; ?>
<?php if ($o['note'] !== ''): ?><p><strong>Vaše poznámka:</strong> <?= nl2br(e($o['note'])) ?></p><?php endif; ?>

<p>Kdyby cokoli, stačí odpovědět na tento e-mail.<br>Na zdraví,<br><?= e(setting('site_name')) ?></p>
