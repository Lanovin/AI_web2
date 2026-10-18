<?php /** @var array $orders @var int $orders_count @var array $for_dispatch @var array $pending @var array $low_stock @var array $dispatch */ $st = order_statuses(); ?>
<header class="admin-head">
    <h1>Přehled</h1>
    <a class="btn" href="<?= url('/admin/produkt/novy') ?>">+ Nové víno</a>
</header>

<div class="tiles">
    <div class="tile accent">
        <span class="tile-label">Nejbližší expedice</span>
        <strong><?= e($dispatch['dispatch_text']) ?></strong>
        <span class="tile-sub">Objednávky do <?= e(cz_date($dispatch['deadline'])) ?> · další <?= e(cz_date($dispatch['next_after'])) ?></span>
    </div>
    <div class="tile">
        <span class="tile-label">K odeslání v této expedici</span>
        <strong><?= count($for_dispatch) ?></strong>
        <span class="tile-sub"><?= count($pending) ?> čeká na platbu</span>
    </div>
    <div class="tile">
        <span class="tile-label">Objednávek celkem</span>
        <strong><?= $orders_count ?></strong>
        <span class="tile-sub"><a href="<?= url('/admin/objednavky') ?>">Zobrazit vše</a></span>
    </div>
    <div class="tile <?= $low_stock ? 'warn' : '' ?>">
        <span class="tile-label">Dochází sklad</span>
        <strong><?= count($low_stock) ?></strong>
        <span class="tile-sub"><?= $low_stock ? e(implode(', ', array_map(fn($p) => $p['name'] . ' (' . (int) $p['stock'] . ')', array_slice($low_stock, 0, 3)))) : 'Vše v pořádku' ?></span>
    </div>
</div>

<section class="panel">
    <div class="panel-head"><h2>Poslední objednávky</h2><a href="<?= url('/admin/objednavky') ?>">Všechny →</a></div>
    <?php if (!$orders): ?><p class="muted">Zatím žádné objednávky. Až někdo objedná, uvidíte to tady.</p><?php else: ?>
    <table class="table">
        <thead><tr><th>Číslo</th><th>Datum</th><th>Zákazník</th><th>Celkem</th><th>Expedice</th><th>Stav</th></tr></thead>
        <tbody>
        <?php foreach ($orders as $o): ?>
            <tr>
                <td><a href="<?= url('/admin/objednavka/' . $o['id']) ?>"><strong><?= e($o['number']) ?></strong></a></td>
                <td><?= e(cz_datetime($o['created_at'])) ?></td>
                <td><?= e($o['customer']['name']) ?></td>
                <td><?= money($o['total']) ?></td>
                <td><?= $o['shipping_method'] === 'pickup' ? 'osobní odběr' : e(cz_date(new DateTimeImmutable($o['dispatch_date']))) ?></td>
                <td><span class="status status-<?= e($o['status']) ?>"><?= e($st[$o['status']] ?? $o['status']) ?></span></td>
            </tr>
        <?php endforeach; ?>
        </tbody>
    </table>
    <?php endif; ?>
</section>
