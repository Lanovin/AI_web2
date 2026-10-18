<?php /** @var array $orders @var string $status */ $st = order_statuses(); ?>
<header class="admin-head">
    <h1>Objednávky</h1>
</header>

<nav class="subnav">
    <a href="<?= url('/admin/objednavky') ?>" <?= $status === '' ? 'aria-current="true"' : '' ?>>Všechny</a>
    <?php foreach ($st as $key => $label): ?>
        <a href="<?= url('/admin/objednavky?stav=' . $key) ?>" <?= $status === $key ? 'aria-current="true"' : '' ?>><?= e($label) ?></a>
    <?php endforeach; ?>
</nav>

<section class="panel">
    <?php if (!$orders): ?><p class="muted">Žádné objednávky.</p><?php else: ?>
    <table class="table">
        <thead><tr><th>Číslo</th><th>Datum</th><th>Zákazník</th><th>Položky</th><th>Celkem</th><th>Platba</th><th>Expedice</th><th>Stav</th></tr></thead>
        <tbody>
        <?php foreach ($orders as $o): ?>
            <tr>
                <td><a href="<?= url('/admin/objednavka/' . $o['id']) ?>"><strong><?= e($o['number']) ?></strong></a></td>
                <td><?= e(cz_datetime($o['created_at'])) ?></td>
                <td><?= e($o['customer']['name']) ?><br><span class="muted small"><?= e($o['customer']['email']) ?></span></td>
                <td><?= array_sum(array_column($o['items'], 'qty')) ?> ks</td>
                <td><?= money($o['total']) ?></td>
                <td><?= $o['payment_method'] === 'card' ? 'karta' : 'převod' ?></td>
                <td><?= $o['shipping_method'] === 'pickup' ? 'odběr' : e(cz_date(new DateTimeImmutable($o['dispatch_date']))) ?></td>
                <td><span class="status status-<?= e($o['status']) ?>"><?= e($st[$o['status']] ?? $o['status']) ?></span></td>
            </tr>
        <?php endforeach; ?>
        </tbody>
    </table>
    <?php endif; ?>
</section>
