<?php /** @var array $order */ $o = $order; $c = $o['customer']; $td = 'padding:6px 0;border-bottom:1px solid #EDE9E1;'; ?>
<p><strong>Objednávka č. <?= e($o['number']) ?></strong> · <?= e(cz_datetime($o['created_at'])) ?></p>
<p>
    Stav: <strong><?= e(order_statuses()[$o['status']] ?? $o['status']) ?></strong><br>
    Platba: <?= $o['payment_method'] === 'card' ? 'kartou (Stripe)' : 'převodem' ?><br>
    Doručení: <?= $o['shipping_method'] === 'pickup' ? 'osobní odběr' : 'balíkem' ?><br>
    Expedice: <strong><?= e(cz_date_weekday(new DateTimeImmutable($o['dispatch_date']))) ?></strong>
</p>
<p>
    <strong><?= e($c['name']) ?></strong><br>
    <?= e($c['email']) ?> · <?= e($c['phone']) ?><br>
    <?php if ($o['shipping_method'] === 'delivery'): ?><?= e($c['street']) ?>, <?= e($c['zip']) ?> <?= e($c['city']) ?><?php endif; ?>
</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;">
<?php foreach ($o['items'] as $item): ?>
    <tr><td style="<?= $td ?>"><?= $item['qty'] ?>× <?= e($item['name']) ?> <?= e($item['year']) ?></td><td align="right" style="<?= $td ?>"><?= money($item['total']) ?></td></tr>
<?php endforeach; ?>
    <tr><td style="<?= $td ?>">Doprava</td><td align="right" style="<?= $td ?>"><?= money($o['shipping']) ?></td></tr>
    <tr><td style="padding:10px 0;font-weight:bold;">Celkem</td><td align="right" style="padding:10px 0;font-weight:bold;"><?= money($o['total']) ?></td></tr>
</table>
<?php if ($o['note'] !== ''): ?><p><strong>Poznámka zákazníka:</strong> <?= nl2br(e($o['note'])) ?></p><?php endif; ?>
<p><a href="<?= e(full_url('/admin/objednavka/' . $o['id'])) ?>">Otevřít v administraci</a></p>
