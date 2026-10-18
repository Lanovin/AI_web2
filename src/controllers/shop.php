<?php
declare(strict_types=1);

function page_cart(): void
{
    view('pages/cart', [
        'title'      => 'Košík – ' . setting('site_name'),
        'body_class' => 'theme-orange page-cart',
        'items'      => cart_items(),
        'subtotal'   => cart_subtotal(),
        'dispatch'   => dispatch_info(),
    ]);
}

function cart_add_action(): void
{
    csrf_check();
    $id = post('product_id');
    $qty = max(1, min(60, post_int('qty', 1)));
    $product = product_by_id($id, true);
    if ($product && cart_add($id, $qty)) {
        flash('success', $product['name'] . ' ' . $product['year'] . ' je v košíku (' . $qty . ' ' . plural($qty, 'láhev', 'láhve', 'lahví') . ').');
    } else {
        flash('error', 'Toto víno momentálně není skladem.');
    }
    $back = post('back', '/vina');
    redirect(str_starts_with($back, '/') ? $back : '/vina');
}

function cart_update_action(): void
{
    csrf_check();
    if (post('remove') !== '') {
        cart_set(post('remove'), 0);
        redirect('/kosik');
    }
    foreach ($_POST['qty'] ?? [] as $id => $qty) {
        cart_set((string) $id, max(0, min(60, (int) $qty)));
    }
    redirect('/kosik');
}

function page_checkout(): void
{
    $items = cart_items();
    if (!$items) redirect('/kosik');
    if (isset($_GET['zruseno'])) flash('error', 'Platba byla zrušena. Objednávku můžete dokončit znovu.');

    $old = $_SESSION['checkout'] ?? [];
    view('pages/checkout', [
        'title'      => 'Pokladna – ' . setting('site_name'),
        'body_class' => 'theme-orange page-checkout',
        'items'      => $items,
        'subtotal'   => cart_subtotal(),
        'dispatch'   => dispatch_info(),
        'old'        => $old,
        'shipping_price' => shipping_cost(cart_subtotal(), 'delivery'),
        'card'       => stripe_enabled(),
        'transfer'   => (bool) setting('payment_transfer'),
        'pickup'     => (bool) setting('pickup_enabled'),
    ]);
}

function checkout_submit(): void
{
    csrf_check();
    $items = cart_items();
    if (!$items) redirect('/kosik');

    $data = [
        'name'    => post('name'),
        'email'   => post('email'),
        'phone'   => post('phone'),
        'street'  => post('street'),
        'city'    => post('city'),
        'zip'     => post('zip'),
        'note'    => post('note'),
        'shipping_method' => post('shipping_method', 'delivery'),
        'payment_method'  => post('payment_method', 'card'),
    ];
    $_SESSION['checkout'] = $data;

    $errors = [];
    if ($data['name'] === '') $errors[] = 'jméno';
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) $errors[] = 'platný e-mail';
    if ($data['phone'] === '') $errors[] = 'telefon';
    if ($data['shipping_method'] === 'delivery' && ($data['street'] === '' || $data['city'] === '' || $data['zip'] === '')) {
        $errors[] = 'doručovací adresu';
    }
    if (!isset($_POST['age'])) $errors[] = 'potvrzení věku 18+';
    if (!isset($_POST['terms'])) $errors[] = 'souhlas s podmínkami';
    if ($data['shipping_method'] === 'pickup' && !setting('pickup_enabled')) $data['shipping_method'] = 'delivery';
    if ($data['payment_method'] === 'card' && !stripe_enabled()) $data['payment_method'] = 'transfer';
    if ($data['payment_method'] === 'transfer' && !setting('payment_transfer')) $errors[] = 'způsob platby';

    if ($errors) {
        flash('error', 'Doplňte prosím: ' . implode(', ', $errors) . '.');
        redirect('/pokladna#formular');
    }

    // Kontrola skladu
    foreach ($items as $item) {
        $p = $item['product'];
        if ($p['stock'] !== null && $p['stock'] !== '' && $item['qty'] > (int) $p['stock']) {
            flash('error', $p['name'] . ' ' . $p['year'] . ': skladem už jen ' . (int) $p['stock'] . ' ks. Upravte prosím množství.');
            redirect('/kosik');
        }
    }

    $subtotal = cart_subtotal();
    $shipping = shipping_cost($subtotal, $data['shipping_method']);
    $dispatch = dispatch_info();

    $order = [
        'id'         => bin2hex(random_bytes(8)),
        'number'     => next_order_number(),
        'created_at' => date('c'),
        'status'     => 'pending',
        'customer'   => [
            'name' => $data['name'], 'email' => $data['email'], 'phone' => $data['phone'],
            'street' => $data['street'], 'city' => $data['city'], 'zip' => $data['zip'],
        ],
        'note'            => $data['note'],
        'shipping_method' => $data['shipping_method'],
        'payment_method'  => $data['payment_method'],
        'items'           => array_map(fn($i) => [
            'product_id' => $i['product']['id'],
            'name'       => $i['product']['name'],
            'year'       => $i['product']['year'],
            'price'      => (int) $i['product']['price'],
            'qty'        => $i['qty'],
            'total'      => $i['total'],
        ], $items),
        'subtotal'      => $subtotal,
        'shipping'      => $shipping,
        'total'         => $subtotal + $shipping,
        'dispatch_date' => $dispatch['dispatch']->format('Y-m-d'),
        'delivery_from' => $dispatch['delivery_from']->format('Y-m-d'),
        'delivery_to'   => $dispatch['delivery_to']->format('Y-m-d'),
        'admin_note'    => '',
    ];

    if ($data['payment_method'] === 'card') {
        order_save($order);
        $url = stripe_create_checkout($order);
        if (!$url) {
            flash('error', 'Platební bránu se nepodařilo spustit. Zkuste to znovu, nebo zvolte platbu převodem.');
            redirect('/pokladna#formular');
        }
        $order['stripe_session_url'] = $url;
        order_save($order);
        redirect($url);
    }

    // Bankovní převod: objednávka čeká na platbu, sklad rezervujeme hned
    $order = order_deduct_stock($order);
    order_save($order);
    send_order_emails($order);
    $order['emails_sent'] = true;
    order_save($order);

    cart_clear();
    unset($_SESSION['checkout']);
    $_SESSION['last_order'] = $order['id'];
    redirect('/objednavka/dekujeme?o=' . $order['id']);
}

function page_thanks(): void
{
    $id = (string) ($_GET['o'] ?? '');
    $order = $id !== '' ? order_load($id) : null;
    if (!$order) redirect('/');

    // Návrat ze Stripe: ověříme session přímo u Stripe (nezávisle na webhooku)
    $session_id = (string) ($_GET['session'] ?? '');
    if ($session_id !== '' && $order['status'] === 'pending') {
        $session = stripe_session($session_id);
        if ($session && ($session['client_reference_id'] ?? '') === $order['id'] && ($session['payment_status'] ?? '') === 'paid') {
            $order['stripe_session_id'] = $session_id;
            $order = order_mark_paid($order, 'stripe-return');
        }
    }
    if ($order['payment_method'] === 'card' && $order['status'] === 'paid' && !empty($_SESSION['cart'])) {
        cart_clear();
        unset($_SESSION['checkout']);
    }

    view('pages/thanks', [
        'title'      => 'Děkujeme za objednávku – ' . setting('site_name'),
        'body_class' => 'theme-orange page-thanks',
        'order'      => $order,
    ]);
}

/** Stripe webhook: checkout.session.completed */
function stripe_webhook(): void
{
    $payload = (string) file_get_contents('php://input');
    $signature = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';
    if (!stripe_verify_webhook($payload, $signature)) {
        http_response_code(400);
        echo 'Neplatný podpis';
        return;
    }
    $event = json_decode($payload, true);
    if (($event['type'] ?? '') === 'checkout.session.completed') {
        $session = $event['data']['object'] ?? [];
        $order_id = (string) ($session['client_reference_id'] ?? '');
        $order = $order_id !== '' ? order_load($order_id) : null;
        if ($order && ($session['payment_status'] ?? '') === 'paid') {
            $order['stripe_session_id'] = $session['id'] ?? '';
            order_mark_paid($order, 'stripe-webhook');
        }
    }
    http_response_code(200);
    echo 'ok';
}
