<?php
declare(strict_types=1);

function cart_items(): array
{
    $cart = $_SESSION['cart'] ?? [];
    $items = [];
    foreach ($cart as $id => $qty) {
        $product = product_by_id((string) $id, true);
        if (!$product) continue;
        $qty = max(1, (int) $qty);
        $items[] = [
            'product' => $product,
            'qty'     => $qty,
            'total'   => $qty * (int) $product['price'],
        ];
    }
    return $items;
}

function cart_count(): int
{
    return (int) array_sum(array_map(fn($i) => $i['qty'], cart_items()));
}

function cart_subtotal(): int
{
    return (int) array_sum(array_map(fn($i) => $i['total'], cart_items()));
}

function cart_add(string $id, int $qty): bool
{
    $product = product_by_id($id, true);
    if (!$product || !product_in_stock($product)) return false;
    $current = (int) ($_SESSION['cart'][$id] ?? 0);
    cart_set($id, $current + max(1, $qty));
    return true;
}

function cart_set(string $id, int $qty): void
{
    if ($qty <= 0) { unset($_SESSION['cart'][$id]); return; }
    $product = product_by_id($id, true);
    if (!$product) { unset($_SESSION['cart'][$id]); return; }
    if ($product['stock'] !== null && $product['stock'] !== '') $qty = min($qty, (int) $product['stock']);
    if ($qty <= 0) { unset($_SESSION['cart'][$id]); return; }
    $_SESSION['cart'][$id] = $qty;
}

function cart_clear(): void
{
    unset($_SESSION['cart']);
}
