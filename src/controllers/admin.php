<?php
declare(strict_types=1);

/* ---------- Přihlášení ---------- */

function admin_logged_in(): bool
{
    return !empty($_SESSION['admin']);
}

function admin_require(): void
{
    if (!admin_logged_in()) {
        $_SESSION['admin_after_login'] = $_SERVER['REQUEST_URI'] ?? '/admin';
        redirect('/admin/login');
    }
}

function admin_view(string $template, array $vars = []): void
{
    $vars['default_password'] = admin_uses_default_password();
    view('admin/' . $template, $vars, 'admin/layout');
}

function admin_uses_default_password(): bool
{
    $users = Store::read('users', []);
    return isset($users['admin']['password']) && password_verify('admin', $users['admin']['password']);
}

function admin_login_form(): void
{
    if (admin_logged_in()) redirect('/admin');
    view('admin/login', ['title' => 'Přihlášení'], 'admin/layout_bare');
}

function admin_login_submit(): void
{
    csrf_check();
    $user = post('username');
    $pass = post('password');

    // Jednoduchá ochrana proti hádání hesla
    $attempts = &$_SESSION['login_attempts'];
    $attempts = ($attempts ?? 0);
    if ($attempts >= 8) {
        flash('error', 'Příliš mnoho pokusů. Zavřete prohlížeč a zkuste to za chvíli.');
        redirect('/admin/login');
    }

    $users = Store::read('users', []);
    $hash = $users[$user]['password'] ?? null;
    if ($hash && password_verify($pass, $hash)) {
        session_regenerate_id(true);
        $_SESSION['admin'] = $user;
        $_SESSION['login_attempts'] = 0;
        $after = $_SESSION['admin_after_login'] ?? '/admin';
        unset($_SESSION['admin_after_login']);
        redirect(str_starts_with((string) $after, '/admin') ? (string) $after : '/admin');
    }
    $attempts++;
    flash('error', 'Špatné jméno nebo heslo.');
    redirect('/admin/login');
}

function admin_logout(): void
{
    csrf_check();
    unset($_SESSION['admin']);
    session_regenerate_id(true);
    redirect('/admin/login');
}

/* ---------- Přehled ---------- */

function admin_dashboard(): void
{
    admin_require();
    $orders = orders_all();
    $dispatch = dispatch_info();
    $for_dispatch = array_filter($orders, fn($o) => in_array($o['status'], ['paid', 'pending'], true)
        && ($o['dispatch_date'] ?? '') <= $dispatch['dispatch']->format('Y-m-d'));
    $pending = array_filter($orders, fn($o) => $o['status'] === 'pending');
    $low_stock = array_filter(products(false), fn($p) => $p['stock'] !== null && $p['stock'] !== '' && (int) $p['stock'] <= 6);

    admin_view('dashboard', [
        'title'        => 'Přehled',
        'orders'       => array_slice($orders, 0, 8),
        'orders_count' => count($orders),
        'for_dispatch' => $for_dispatch,
        'pending'      => $pending,
        'low_stock'    => $low_stock,
        'dispatch'     => $dispatch,
    ]);
}

/* ---------- Produkty ---------- */

function admin_products(): void
{
    admin_require();
    admin_view('products', ['title' => 'Vína', 'items' => products(false)]);
}

function admin_products_sort(): void
{
    admin_require();
    csrf_check();
    $order = $_POST['order'] ?? [];
    Store::update('products', function ($products) use ($order) {
        foreach ($products as &$p) {
            $pos = array_search($p['id'], $order, true);
            if ($pos !== false) $p['sort'] = $pos;
        }
        return $products;
    });
    flash('success', 'Pořadí uloženo.');
    redirect('/admin/produkty');
}

function admin_product_form(string $id): void
{
    admin_require();
    $product = $id === 'novy' ? [
        'id' => '', 'name' => '', 'year' => (int) date('Y') - 1, 'type' => 'bílé', 'taste' => 'suché',
        'price' => 0, 'image' => '', 'volume' => '0,75 l', 'alcohol' => '12,5 %', 'short' => '',
        'description' => '', 'featured' => false, 'badge' => '', 'stock' => 0, 'active' => true, 'slug' => '',
    ] : product_by_id($id);
    if (!$product) redirect('/admin/produkty');
    admin_view('product_form', ['title' => $id === 'novy' ? 'Nové víno' : 'Upravit víno', 'product' => $product, 'is_new' => $id === 'novy']);
}

function admin_product_save(string $id): void
{
    admin_require();
    csrf_check();

    $name = post('name');
    if ($name === '') { flash('error', 'Název je povinný.'); redirect('/admin/produkt/' . $id); }

    $error = null;
    $image = upload_image('image', 'products', 1400, $error);
    if ($error) { flash('error', $error); redirect('/admin/produkt/' . $id); }

    $stock_raw = post('stock');
    $data = [
        'name'        => $name,
        'year'        => post_int('year', (int) date('Y')),
        'type'        => in_array(post('type'), ['bílé', 'červené', 'růžové'], true) ? post('type') : 'bílé',
        'taste'       => post('taste'),
        'price'       => max(0, post_int('price')),
        'volume'      => post('volume', '0,75 l'),
        'alcohol'     => post('alcohol'),
        'short'       => post('short'),
        'description' => post('description'),
        'featured'    => isset($_POST['featured']),
        'badge'       => post('badge'),
        'stock'       => $stock_raw === '' ? null : max(0, (int) $stock_raw),
        'active'      => isset($_POST['active']),
    ];

    Store::update('products', function ($products) use ($id, $data, $image) {
        $slug_base = slugify($data['name'] . ' ' . $data['year']);
        if ($id === 'novy') {
            $new = $data + [
                'id'    => 'p_' . substr(bin2hex(random_bytes(4)), 0, 8),
                'slug'  => $slug_base,
                'image' => $image ?? '',
                'sort'  => count($products),
            ];
            // unikátní slug
            $slugs = array_column($products, 'slug');
            $i = 2;
            while (in_array($new['slug'], $slugs, true)) $new['slug'] = $slug_base . '-' . $i++;
            $products[] = $new;
        } else {
            foreach ($products as &$p) {
                if ($p['id'] === $id) {
                    $p = array_merge($p, $data);
                    if ($image) $p['image'] = $image;
                    if (isset($_POST['remove_image']) && !$image) $p['image'] = '';
                }
            }
        }
        return $products;
    });

    flash('success', 'Víno uloženo.');
    redirect('/admin/produkty');
}

function admin_product_delete(string $id): void
{
    admin_require();
    csrf_check();
    Store::update('products', fn($products) => array_values(array_filter($products, fn($p) => $p['id'] !== $id)));
    flash('success', 'Víno smazáno.');
    redirect('/admin/produkty');
}

/* ---------- Texty ---------- */

function admin_texts(): void
{
    admin_require();
    $groups = [];
    foreach (text_definitions() as $key => [$group, $label, $default, $type]) {
        $groups[$group][] = ['key' => $key, 'label' => $label, 'default' => $default, 'type' => $type, 'value' => t($key)];
    }
    admin_view('texts', ['title' => 'Texty', 'groups' => $groups]);
}

function admin_texts_save(): void
{
    admin_require();
    csrf_check();
    $defs = text_definitions();
    $values = [];
    foreach ($_POST['t'] ?? [] as $key => $value) {
        if (!isset($defs[$key]) || !is_string($value)) continue;
        if (!mb_check_encoding($value, 'UTF-8')) $value = mb_convert_encoding($value, 'UTF-8', 'Windows-1250');
        $value = trim(str_replace("\r\n", "\n", $value));
        if ($value !== '' && $value !== $defs[$key][2]) $values[$key] = $value;
    }
    Store::write('texts', $values);
    flash('success', 'Texty uloženy.');
    redirect('/admin/texty' . (isset($_POST['group']) ? '#' . slugify((string) $_POST['group']) : ''));
}

/* ---------- Objednávky ---------- */

function admin_orders(): void
{
    admin_require();
    $status = (string) ($_GET['stav'] ?? '');
    $orders = orders_all();
    if ($status !== '' && isset(order_statuses()[$status])) {
        $orders = array_values(array_filter($orders, fn($o) => $o['status'] === $status));
    }
    admin_view('orders', ['title' => 'Objednávky', 'orders' => $orders, 'status' => $status]);
}

function admin_order_detail(string $id): void
{
    admin_require();
    $order = order_load($id);
    if (!$order) redirect('/admin/objednavky');
    admin_view('order_detail', ['title' => 'Objednávka ' . $order['number'], 'order' => $order]);
}

function admin_order_update(string $id): void
{
    admin_require();
    csrf_check();
    $order = order_load($id);
    if (!$order) redirect('/admin/objednavky');

    $status = post('status');
    if (isset(order_statuses()[$status]) && $status !== $order['status']) {
        if ($status === 'paid' && $order['status'] === 'pending') {
            $order = order_mark_paid($order, 'admin');
        } else {
            $order['status'] = $status;
            if ($status === 'shipped') $order['shipped_at'] = date('c');
        }
    }
    $order['admin_note'] = post('admin_note');
    $order['tracking'] = post('tracking');
    order_save($order);
    flash('success', 'Objednávka uložena.');
    redirect('/admin/objednavka/' . $id);
}

/* ---------- Galerie ---------- */

function admin_gallery(): void
{
    admin_require();
    admin_view('gallery', ['title' => 'Galerie', 'photos' => gallery()]);
}

function admin_gallery_upload(): void
{
    admin_require();
    csrf_check();
    $files = $_FILES['photos'] ?? null;
    if (!$files || !is_array($files['name'])) redirect('/admin/galerie');

    $added = 0;
    foreach ($files['name'] as $i => $name) {
        $_FILES['_one'] = [
            'name' => $name, 'type' => $files['type'][$i], 'tmp_name' => $files['tmp_name'][$i],
            'error' => $files['error'][$i], 'size' => $files['size'][$i],
        ];
        $error = null;
        $path = upload_image('_one', 'photos', 2000, $error);
        if (!$path) continue;
        $thumb = make_thumb($path, 800);
        Store::update('gallery', function ($g) use ($path, $thumb) {
            $g[] = ['id' => 'g_' . substr(bin2hex(random_bytes(4)), 0, 8), 'image' => $path, 'thumb' => $thumb, 'caption' => '', 'sort' => count($g)];
            return $g;
        });
        $added++;
    }
    flash('success', "Nahráno $added " . plural($added, 'fotka', 'fotky', 'fotek') . '.');
    redirect('/admin/galerie');
}

function admin_gallery_update(string $id): void
{
    admin_require();
    csrf_check();
    $caption = post('caption');
    $dir = post('move');
    Store::update('gallery', function ($g) use ($id, $caption, $dir) {
        usort($g, fn($a, $b) => ($a['sort'] ?? 0) <=> ($b['sort'] ?? 0));
        foreach ($g as $i => &$photo) {
            if ($photo['id'] !== $id) continue;
            $photo['caption'] = $caption;
            if ($dir === 'up' && $i > 0) { [$g[$i - 1], $g[$i]] = [$g[$i], $g[$i - 1]]; }
            elseif ($dir === 'down' && $i < count($g) - 1) { [$g[$i + 1], $g[$i]] = [$g[$i], $g[$i + 1]]; }
            break;
        }
        unset($photo);
        foreach ($g as $i => &$photo) $photo['sort'] = $i;
        return $g;
    });
    redirect('/admin/galerie');
}

function admin_gallery_delete(string $id): void
{
    admin_require();
    csrf_check();
    Store::update('gallery', fn($g) => array_values(array_filter($g, fn($p) => $p['id'] !== $id)));
    flash('success', 'Fotka odebrána z galerie.');
    redirect('/admin/galerie');
}

/* ---------- Nastavení ---------- */

function admin_settings(): void
{
    admin_require();
    admin_view('settings', [
        'title'    => 'Nastavení',
        's'        => settings(),
        'dispatch' => dispatch_info(),
        'stripe_configured' => (string) config('stripe_secret_key') !== '',
        'resend_configured' => (string) config('resend_api_key') !== '',
    ]);
}

function admin_settings_save(): void
{
    admin_require();
    csrf_check();
    $s = settings();
    foreach (['site_name', 'tagline', 'email', 'phone', 'address', 'ico', 'dic', 'instagram', 'facebook', 'map_embed', 'bank_account', 'stay_booking_url', 'stay_price'] as $k) {
        $s[$k] = post($k);
    }
    $anchor = post('dispatch_anchor');
    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $anchor)) $s['dispatch_anchor'] = $anchor;
    $s['dispatch_interval_days'] = max(1, post_int('dispatch_interval_days', 14));
    $s['dispatch_cutoff_days']   = max(0, post_int('dispatch_cutoff_days', 1));
    $s['delivery_days_min']      = max(0, post_int('delivery_days_min', 1));
    $s['delivery_days_max']      = max($s['delivery_days_min'], post_int('delivery_days_max', 3));
    $s['shipping_price']         = max(0, post_int('shipping_price', 149));
    $s['free_shipping_from']     = max(0, post_int('free_shipping_from', 0));
    $s['pickup_enabled']         = isset($_POST['pickup_enabled']);
    $s['payment_card']           = isset($_POST['payment_card']);
    $s['payment_transfer']       = isset($_POST['payment_transfer']);

    foreach (['logo' => 600, 'hero_image' => 2200, 'cellar_image' => 1800, 'stay_image' => 1600, 'about_image' => 1800] as $field => $size) {
        $error = null;
        $path = upload_image($field, 'site', $size, $error);
        if ($error) { flash('error', $error); }
        if ($path) $s[$field] = $path;
        if (isset($_POST['remove_' . $field])) $s[$field] = '';
    }

    Store::write('settings', $s);
    flash('success', 'Nastavení uloženo.');
    redirect('/admin/nastaveni');
}

/* ---------- Heslo ---------- */

function admin_password_form(): void
{
    admin_require();
    admin_view('password', ['title' => 'Změna hesla']);
}

function admin_password_save(): void
{
    admin_require();
    csrf_check();
    $users = Store::read('users', []);
    $user = (string) $_SESSION['admin'];
    if (!password_verify(post('current'), $users[$user]['password'] ?? '')) {
        flash('error', 'Současné heslo nesouhlasí.');
        redirect('/admin/heslo');
    }
    $new = post('new');
    if (mb_strlen($new) < 8) { flash('error', 'Nové heslo musí mít alespoň 8 znaků.'); redirect('/admin/heslo'); }
    if ($new !== post('confirm')) { flash('error', 'Hesla se neshodují.'); redirect('/admin/heslo'); }
    $users[$user]['password'] = password_hash($new, PASSWORD_DEFAULT);
    Store::write('users', $users);
    flash('success', 'Heslo změněno.');
    redirect('/admin');
}
