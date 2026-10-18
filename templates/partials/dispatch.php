<?php
/** @var array $dispatch  Informační box o expedici jednou za 14 dní */
$compact = $compact ?? false;
?>
<div class="dispatch-box <?= $compact ? 'compact' : '' ?>">
    <svg class="dispatch-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3"/></svg>
    <div>
        <p class="dispatch-title">Posíláme jednou za <?= $dispatch['interval'] ?> dní</p>
        <?php if (!$compact): ?><p class="dispatch-note"><?= e(t('shop.dispatch_note')) ?></p><?php endif; ?>
        <dl class="dispatch-dates">
            <div><dt>Objednejte do</dt><dd><?= e($dispatch['deadline_text']) ?></dd></div>
            <div><dt>Odesíláme</dt><dd><?= e($dispatch['dispatch_text']) ?></dd></div>
            <div><dt>Dorazí vám</dt><dd><?= e($dispatch['delivery_text']) ?></dd></div>
        </dl>
        <?php if (!$compact): ?><p class="dispatch-next">Další termín odeslání: <?= e(cz_date($dispatch['next_after'])) ?>. Osobní odběr ve sklepě kdykoli po domluvě.</p><?php endif; ?>
    </div>
</div>
