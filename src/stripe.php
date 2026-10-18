<?php
declare(strict_types=1);

function stripe_enabled(): bool
{
    return (bool) setting('payment_card') && (string) config('stripe_secret_key') !== '';
}

function stripe_call(string $method, string $path, array $params = []): array
{
    $headers = [
        'Authorization: Bearer ' . config('stripe_secret_key'),
        'Content-Type: application/x-www-form-urlencoded',
    ];
    $body = $method === 'POST' ? http_build_query($params) : null;
    $url = 'https://api.stripe.com/v1' . $path . ($method === 'GET' && $params ? '?' . http_build_query($params) : '');
    return http_request($method, $url, $headers, $body);
}

/** Vytvoří Stripe Checkout Session a vrátí URL pro přesměrování */
function stripe_create_checkout(array $order): ?string
{
    $line_items = [];
    foreach ($order['items'] as $item) {
        $line_items[] = [
            'quantity'   => $item['qty'],
            'price_data' => [
                'currency'     => 'czk',
                'unit_amount'  => $item['price'] * 100,
                'product_data' => ['name' => $item['name'] . ' ' . $item['year']],
            ],
        ];
    }
    if ($order['shipping'] > 0) {
        $line_items[] = [
            'quantity'   => 1,
            'price_data' => [
                'currency'     => 'czk',
                'unit_amount'  => $order['shipping'] * 100,
                'product_data' => ['name' => 'Doprava'],
            ],
        ];
    }

    $params = [
        'mode'                => 'payment',
        'line_items'          => $line_items,
        'customer_email'      => $order['customer']['email'],
        'client_reference_id' => $order['id'],
        'success_url'         => full_url('/objednavka/dekujeme?o=' . $order['id'] . '&session={CHECKOUT_SESSION_ID}'),
        'cancel_url'          => full_url('/pokladna?zruseno=1'),
        'locale'              => 'cs',
        'metadata'            => ['order_id' => $order['id'], 'order_number' => $order['number']],
    ];

    $res = stripe_call('POST', '/checkout/sessions', $params);
    if ($res['status'] === 200 && is_array($res['body']) && !empty($res['body']['url'])) {
        return $res['body']['url'];
    }
    error_log('Stripe checkout error: ' . json_encode($res));
    return null;
}

function stripe_session(string $session_id): ?array
{
    if (!preg_match('/^cs_[A-Za-z0-9_]+$/', $session_id)) return null;
    $res = stripe_call('GET', '/checkout/sessions/' . $session_id);
    return ($res['status'] === 200 && is_array($res['body'])) ? $res['body'] : null;
}

/** Ověření podpisu webhooku (hlavička Stripe-Signature) */
function stripe_verify_webhook(string $payload, string $header): bool
{
    $secret = (string) config('stripe_webhook_secret');
    if ($secret === '') return false;
    $parts = [];
    foreach (explode(',', $header) as $pair) {
        [$k, $v] = array_pad(explode('=', $pair, 2), 2, '');
        $parts[trim($k)][] = trim($v);
    }
    $timestamp = $parts['t'][0] ?? '';
    if ($timestamp === '' || abs(time() - (int) $timestamp) > 300) return false;
    $expected = hash_hmac('sha256', $timestamp . '.' . $payload, $secret);
    foreach ($parts['v1'] ?? [] as $sig) {
        if (hash_equals($expected, $sig)) return true;
    }
    return false;
}

/** Označí objednávku jako zaplacenou, odečte sklad a pošle e-maily (idempotentní) */
function order_mark_paid(array $order, string $via): array
{
    if (in_array($order['status'], ['paid', 'shipped', 'done'], true)) return $order;
    $order['status'] = 'paid';
    $order['paid_at'] = date('c');
    $order['paid_via'] = $via;
    $order = order_deduct_stock($order);
    order_save($order);
    if (empty($order['emails_sent'])) {
        send_order_emails($order);
        $order['emails_sent'] = true;
        order_save($order);
    }
    return $order;
}
