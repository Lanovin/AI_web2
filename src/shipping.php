<?php
declare(strict_types=1);

/**
 * Expedice objednávek jednou za N dní (výchozí 14).
 * Kotva = datum některé známé expedice; z ní se počítají další termíny.
 */
function next_dispatch(?DateTimeImmutable $from = null): DateTimeImmutable
{
    $from = $from ?? new DateTimeImmutable('today');
    $interval = max(1, (int) setting('dispatch_interval_days', 14));
    $cutoff   = max(0, (int) setting('dispatch_cutoff_days', 1));
    $anchor   = new DateTimeImmutable((string) setting('dispatch_anchor', '2026-09-17'));

    // Objednávka musí přijít nejpozději $cutoff dní před expedicí
    $earliest = $from->modify("+{$cutoff} days");
    if ($earliest <= $anchor) return $anchor;

    $days = (int) $anchor->diff($earliest)->days;
    $k = (int) ceil($days / $interval);
    return $anchor->modify('+' . ($k * $interval) . ' days');
}

function dispatch_after(DateTimeImmutable $dispatch): DateTimeImmutable
{
    $interval = max(1, (int) setting('dispatch_interval_days', 14));
    return $dispatch->modify("+{$interval} days");
}

/** Odhad doručení: [od, do] */
function delivery_window(DateTimeImmutable $dispatch): array
{
    $min = max(0, (int) setting('delivery_days_min', 1));
    $max = max($min, (int) setting('delivery_days_max', 3));
    return [$dispatch->modify("+{$min} days"), $dispatch->modify("+{$max} days")];
}

/** Souhrn pro šablony */
function dispatch_info(): array
{
    $dispatch = next_dispatch();
    [$from, $to] = delivery_window($dispatch);
    $cutoff = max(0, (int) setting('dispatch_cutoff_days', 1));
    $deadline = $dispatch->modify("-{$cutoff} days");
    return [
        'dispatch'       => $dispatch,
        'dispatch_text'  => cz_date_weekday($dispatch),
        'deadline'       => $deadline,
        'deadline_text'  => cz_date_weekday($deadline),
        'delivery_from'  => $from,
        'delivery_to'    => $to,
        'delivery_text'  => $from->format('j. n.') . ' – ' . cz_date($to),
        'interval'       => (int) setting('dispatch_interval_days', 14),
        'next_after'     => dispatch_after($dispatch),
    ];
}

function shipping_cost(int $subtotal, string $method): int
{
    if ($method === 'pickup') return 0;
    $free_from = (int) setting('free_shipping_from', 0);
    if ($free_from > 0 && $subtotal >= $free_from) return 0;
    return (int) setting('shipping_price', 149);
}
