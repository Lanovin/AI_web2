<?php /** @var array $order */ $o = $order; $c = $o['customer']; $st = order_statuses(); ?>
<header class="admin-head">
    <h1>Objednávka <?= e($o['number']) ?> <span class="status status-<?= e($o['status']) ?>"><?= e($st[$o['status']] ?? $o['status']) ?></span></h1>
    <a class="btn btn-ghost" href="<?= url('/admin/objednavky') ?>">← Zpět</a>
</header>

<div class="form-grid">
    <div>
        <section class="panel">
            <h2>Položky</h2>
            <table class="table">
                <tbody>
                <?php foreach ($o['items'] as $item): ?>
                    <tr><td><?= $item['qty'] ?>× <?= e($item['name']) ?> <?= e($item['year']) ?></td><td class="right"><?= money($item['total']) ?></td></tr>
                <?php endforeach; ?>
                <tr><td>Doprava (<?= $o['shipping_method'] === 'pickup' ? 'osobní odběr' : 'balík' ?>)</td><td class="right"><?= money($o['shipping']) ?></td></tr>
                <tr><td><strong>Celkem</strong></td><td class="right"><strong><?= money($o['total']) ?></strong></td></tr>
                </tbody>
            </table>
        </section>

        <section class="panel">
            <h2>Zákazník</h2>
            <p><strong><?= e($c['name']) ?></strong><br>
               <a href="mailto:<?= e($c['email']) ?>"><?= e($c['email']) ?></a> · <a href="tel:<?= e($c['phone']) ?>"><?= e($c['phone']) ?></a></p>
            <?php if ($o['shipping_method'] === 'delivery'): ?>
                <p><?= e($c['street']) ?><br><?= e($c['zip']) ?> <?= e($c['city']) ?></p>
            <?php else: ?>
                <p class="muted">Osobní odběr ve sklepě.</p>
            <?php endif; ?>
            <?php if ($o['note'] !== ''): ?><p><strong>Poznámka zákazníka:</strong><br><?= nl2br(e($o['note'])) ?></p><?php endif; ?>
        </section>
    </div>

    <div class="side-col">
        <section class="panel">
            <h2>Info</h2>
            <dl class="dl">
                <dt>Vytvořeno</dt><dd><?= e(cz_datetime($o['created_at'])) ?></dd>
                <dt>Platba</dt><dd><?= $o['payment_method'] === 'card' ? 'kartou (Stripe)' : 'převodem, VS ' . e($o['number']) ?></dd>
                <?php if (!empty($o['paid_at'])): ?><dt>Zaplaceno</dt><dd><?= e(cz_datetime($o['paid_at'])) ?> (<?= e($o['paid_via'] ?? '') ?>)</dd><?php endif; ?>
                <dt>Expedice</dt><dd><?= e(cz_date_weekday(new DateTimeImmutable($o['dispatch_date']))) ?></dd>
                <dt>Slíbeno doručení</dt><dd><?= e(cz_date(new DateTimeImmutable($o['delivery_from']))) ?> – <?= e(cz_date(new DateTimeImmutable($o['delivery_to']))) ?></dd>
                <?php if (!empty($o['stripe_session_id'])): ?><dt>Stripe</dt><dd class="small"><?= e($o['stripe_session_id']) ?></dd><?php endif; ?>
            </dl>
        </section>

        <form method="post" action="<?= url('/admin/objednavka/' . $o['id']) ?>" class="panel">
            <?= csrf_field() ?>
            <h2>Vyřízení</h2>
            <label class="field"><span>Stav</span>
                <select name="status">
                    <?php foreach ($st as $key => $label): ?><option value="<?= $key ?>" <?= $o['status'] === $key ? 'selected' : '' ?>><?= e($label) ?></option><?php endforeach; ?>
                </select>
            </label>
            <?php if ($o['status'] === 'pending' && $o['payment_method'] === 'transfer'): ?>
                <p class="muted small">Až přijde platba na účet, přepněte na „Zaplaceno“ – zákazníkovi odejde potvrzení.</p>
            <?php endif; ?>
            <label class="field"><span>Číslo zásilky / sledování</span><input type="text" name="tracking" value="<?= e($o['tracking'] ?? '') ?>"></label>
            <label class="field"><span>Interní poznámka</span><textarea name="admin_note" rows="3"><?= e($o['admin_note'] ?? '') ?></textarea></label>
            <button class="btn" type="submit">Uložit</button>
        </form>
    </div>
</div>
