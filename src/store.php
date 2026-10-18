<?php
declare(strict_types=1);

/**
 * Jednoduché úložiště v JSON souborech (data/*.json).
 * Bez databáze – stačí zkopírovat složku data/ a máte zálohu.
 */
final class Store
{
    private static array $cache = [];

    public static function dir(): string
    {
        return rtrim((string) config('data_dir'), '/\\');
    }

    private static function path(string $name): string
    {
        return self::dir() . '/' . $name . '.json';
    }

    public static function init(): void
    {
        $dir = self::dir();
        if (!is_dir($dir)) mkdir($dir, 0775, true);
        if (!is_dir($dir . '/orders')) mkdir($dir . '/orders', 0775, true);

        if (!is_file(self::path('settings'))) self::write('settings', default_settings());
        if (!is_file(self::path('products'))) self::write('products', default_products());
        if (!is_file(self::path('gallery')))  self::write('gallery', default_gallery());
        if (!is_file(self::path('texts')))    self::write('texts', []);
        if (!is_file(self::path('users'))) {
            self::write('users', ['admin' => ['password' => password_hash('admin', PASSWORD_DEFAULT)]]);
        }
        if (!is_file(self::path('orders_index'))) self::write('orders_index', ['last_number' => 0]);
    }

    public static function read(string $name, $default = []): mixed
    {
        if (array_key_exists($name, self::$cache)) return self::$cache[$name];
        $file = self::path($name);
        if (!is_file($file)) return $default;
        $raw = file_get_contents($file);
        $data = json_decode((string) $raw, true);
        return self::$cache[$name] = ($data === null ? $default : $data);
    }

    public static function write(string $name, mixed $data): void
    {
        $file = self::path($name);
        $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
        if ($json === false) throw new RuntimeException("Data $name nelze uložit: " . json_last_error_msg());
        $tmp = $file . '.' . getmypid() . '.tmp';
        if (file_put_contents($tmp, (string) $json, LOCK_EX) === false) {
            throw new RuntimeException("Nelze zapisovat do $file");
        }
        if (!@rename($tmp, $file)) {
            // Windows: rename přes existující soubor může selhat
            copy($tmp, $file);
            @unlink($tmp);
        }
        self::$cache[$name] = $data;
    }

    /** Atomická úprava: callback dostane data a vrátí nová */
    public static function update(string $name, callable $fn, $default = []): mixed
    {
        $lock = fopen(self::path($name) . '.lock', 'c');
        if ($lock) flock($lock, LOCK_EX);
        unset(self::$cache[$name]);
        $data = self::read($name, $default);
        $data = $fn($data);
        self::write($name, $data);
        if ($lock) { flock($lock, LOCK_UN); fclose($lock); }
        return $data;
    }
}

/* ---------- Nastavení ---------- */

function default_settings(): array
{
    return [
        'site_name'      => 'Lanovín',
        'tagline'        => 'Rodinné vinařství',
        'email'          => 'info@lanovin.cz',
        'phone'          => '+420 777 000 000',
        'address'        => 'Vinařská 1, 691 00 Naše Obec',
        'ico'            => '',
        'dic'            => '',
        'instagram'      => '',
        'facebook'       => '',
        'map_embed'      => '',
        'logo'           => '',
        'hero_image'     => 'uploads/photos/vinobrani-2020.jpg',
        'cellar_image'   => 'uploads/photos/sklep-budova.jpg',
        'stay_image'     => 'uploads/photos/ubytovani-dum.jpg',
        'about_image'    => 'uploads/photos/pred-sklepem.jpg',
        // Expedice
        'dispatch_anchor'        => '2026-09-17',
        'dispatch_interval_days' => 14,
        'dispatch_cutoff_days'   => 1,
        'delivery_days_min'      => 1,
        'delivery_days_max'      => 3,
        // Doprava a platba
        'shipping_price'      => 149,
        'free_shipping_from'  => 2500,
        'pickup_enabled'      => true,
        'payment_card'        => true,
        'payment_transfer'    => true,
        'bank_account'        => '123456789/0100',
        // Ubytování
        'stay_booking_url'    => '',
        'stay_price'          => 'od 1 200 Kč / noc',
    ];
}

function settings(): array
{
    return array_merge(default_settings(), Store::read('settings', []));
}

function setting(string $key, $default = null)
{
    return settings()[$key] ?? $default;
}

/* ---------- Produkty ---------- */

function default_products(): array
{
    $sort = 0;
    $mk = function (string $name, int $year, string $type, string $taste, int $price, string $image, string $short, string $desc, bool $featured, string $badge = '', int $stock = 60) use (&$sort): array {
        return [
            'id'          => 'p_' . slugify($name . ' ' . $year),
            'slug'        => slugify($name . ' ' . $year),
            'name'        => $name,
            'year'        => $year,
            'type'        => $type,          // bílé | červené | růžové
            'taste'       => $taste,         // suché, polosuché, polosladké, sladké
            'price'       => $price,
            'image'       => $image,
            'volume'      => '0,75 l',
            'alcohol'     => '12,5 %',
            'short'       => $short,
            'description' => $desc,
            'featured'    => $featured,
            'badge'       => $badge,
            'stock'       => $stock,
            'active'      => true,
            'sort'        => $sort++,
        ];
    };

    return [
        $mk('Ryzlink vlašský', 2023, 'bílé', 'suché', 210, 'uploads/products/ryzlink-vlassky-2023.png',
            'Svěží, minerální, s tóny zeleného jablka a lipového květu.',
            "Ryzlink vlašský je naše vlajková loď. Hrozny sbíráme ručně na konci září, víno kvasí pomalu a v klidu sklepa zraje na jemných kalech.\n\nVe skle je slámově žluté, ve vůni najdete zelené jablko, lipový květ a špetku minerality. Skvěle se hodí k rybám, lehkým salátům i jen tak k posezení na dvoře.",
            true, 'Podzimní tip'),
        $mk('Sauvignon', 2023, 'bílé', 'suché', 240, 'uploads/products/sauvignon-2023.png',
            'Aromatické, plné angreštu a černého rybízu.',
            "Sauvignon z naší nejmladší vinice. Výrazná aromatika angreštu, kopřivy a černého rybízu, v chuti šťavnatá kyselinka a dlouhý dozvuk.\n\nDoporučujeme ke kozímu sýru, chřestu a k letním večerům.",
            true, 'Nejoblíbenější'),
        $mk('Frankovka', 2022, 'červené', 'suché', 260, 'uploads/products/frankovka-2022.png',
            'Rubínová, s vůní višní, pepře a jemným tříslem.',
            "Frankovka zrála 12 měsíců ve starých dubových sudech, aby si zachovala ovocnost a získala jemnou strukturu.\n\nVišně, černý pepř a tabák, v chuti hebké třísloviny. K pečenému masu, zvěřině a dlouhým zimním večerům.",
            true, 'Novinka'),
        $mk('Veltlínské zelené', 2023, 'bílé', 'suché', 195, '',
            'Lehké, pepřité, s mandlovou dochutí.',
            "Klasika jižní Moravy. Lehké a pitelné víno s typickou pepřitostí, tóny hrušky a jemnou mandlovou dochutí v závěru.\n\nIdeální k moravské kuchyni, k drůbeži i jako aperitiv.",
            true),
        $mk('Rulandské šedé', 2023, 'bílé', 'polosuché', 250, '',
            'Plné, hebké, s vůní hrušky a medu.',
            "Rulandské šedé s plnějším tělem a zbytkovým cukrem, který krásně vyvažuje kyselinku. Hruška, sušené meruňky a med.\n\nK sýrům, krémovým omáčkám a podzimním jídlům.",
            false),
        $mk('Zweigeltrebe', 2022, 'červené', 'suché', 230, '',
            'Ovocné, měkké, s tóny malin a třešní.',
            "Zweigeltrebe je naše nejpitelnější červené. Maliny, třešně a jemný nádech vanilky ze sudu. Měkké tříslo, lehké tělo.\n\nK těstovinám, grilování a k sýrům.",
            false),
        $mk('André', 2022, 'červené', 'suché', 235, '',
            'Tmavé, kořeněné, s ostružinou a čokoládou.',
            "André je odrůda vyšlechtěná na jižní Moravě a u nás má své pevné místo. Ostružiny, hořká čokoláda a koření.\n\nVíno, které si zaslouží pomalé pití a dobrou společnost.",
            false),
    ];
}

function products(bool $only_active = true): array
{
    $items = Store::read('products', []);
    if ($only_active) {
        $items = array_values(array_filter($items, fn($p) => !empty($p['active'])));
    }
    usort($items, fn($a, $b) => ($a['sort'] ?? 0) <=> ($b['sort'] ?? 0));
    return $items;
}

function product_by_slug(string $slug): ?array
{
    foreach (products() as $p) if ($p['slug'] === $slug) return $p;
    return null;
}

function product_by_id(string $id, bool $only_active = false): ?array
{
    foreach (products($only_active) as $p) if ($p['id'] === $id) return $p;
    return null;
}

function featured_products(int $limit = 4): array
{
    $items = array_values(array_filter(products(), fn($p) => !empty($p['featured'])));
    if (count($items) < $limit) {
        foreach (products() as $p) {
            if (count($items) >= $limit) break;
            if (!in_array($p, $items, true)) $items[] = $p;
        }
    }
    return array_slice($items, 0, $limit);
}

/** Je produkt skladem? (prázdný sklad = neomezeno) */
function product_in_stock(array $product): bool
{
    if ($product['stock'] === null || $product['stock'] === '') return true;
    return (int) $product['stock'] > 0;
}

function product_image(array $product): string
{
    if (!empty($product['image'])) return url($product['image']);
    return url('assets/img/lahev-' . (($product['type'] ?? '') === 'červené' ? 'cervene' : 'bile') . '.svg');
}

/* ---------- Galerie ---------- */

function default_gallery(): array
{
    $items = [
        ['vinobrani-2024.jpg', 'Vinobraní 2024'],
        ['vinohrad-podzim.jpg', 'Vinohrad na podzim'],
        ['zrale-hrozny.jpg', 'Zralé hrozny před sběrem'],
        ['sber-hroznu.jpg', 'Sběr hroznů'],
        ['vchod-do-sklepa.jpg', 'Vchod do sklepa'],
        ['modre-hrozny.jpg', 'Modré hrozny'],
        ['jaro-ve-vinici.jpg', 'Jaro ve vinici'],
        ['nase-odrudy.jpg', 'Naše odrůdy'],
        ['degustace-stul.jpg', 'Degustační stůl'],
        ['prace-ve-sklepe.jpg', 'Práce ve sklepě'],
        ['rez-revy-1.jpg', 'Zimní řez révy'],
        ['dvur-vinarstvi.jpg', 'Dvůr vinařství'],
        ['hrozny-ve-vinici.jpg', 'Hrozny ve vinici'],
        ['listy-revy.jpg', 'Listy révy'],
        ['u-reky.jpg', 'U řeky za vinicí'],
        ['rez-revy-2.jpg', 'Řez révy'],
        ['vinobrani-2020.jpg', 'Vinobraní 2020'],
        ['pred-sklepem.jpg', 'Před sklepem'],
    ];
    $out = [];
    foreach ($items as $i => [$file, $caption]) {
        $out[] = [
            'id'      => 'g_' . ($i + 1),
            'image'   => 'uploads/photos/' . $file,
            'thumb'   => 'uploads/thumbs/' . $file,
            'caption' => $caption,
            'sort'    => $i,
        ];
    }
    return $out;
}

function gallery(): array
{
    $items = Store::read('gallery', []);
    usort($items, fn($a, $b) => ($a['sort'] ?? 0) <=> ($b['sort'] ?? 0));
    return $items;
}

/* ---------- Objednávky ---------- */

function order_path(string $id): string
{
    return Store::dir() . '/orders/' . preg_replace('/[^a-z0-9_\-]/i', '', $id) . '.json';
}

function order_load(string $id): ?array
{
    $file = order_path($id);
    if (!is_file($file)) return null;
    return json_decode((string) file_get_contents($file), true) ?: null;
}

function order_save(array $order): void
{
    $order['updated_at'] = date('c');
    $json = json_encode($order, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    if ($json === false) throw new RuntimeException('Objednávku nelze uložit: ' . json_last_error_msg());
    file_put_contents(order_path($order['id']), $json, LOCK_EX);
}

function orders_all(): array
{
    $orders = [];
    foreach (glob(Store::dir() . '/orders/*.json') ?: [] as $file) {
        $o = json_decode((string) file_get_contents($file), true);
        if ($o) $orders[] = $o;
    }
    usort($orders, fn($a, $b) => strcmp($b['created_at'], $a['created_at']));
    return $orders;
}

function next_order_number(): string
{
    $index = Store::update('orders_index', function ($idx) {
        $idx['last_number'] = ($idx['last_number'] ?? 0) + 1;
        return $idx;
    }, ['last_number' => 0]);
    return date('Y') . str_pad((string) $index['last_number'], 4, '0', STR_PAD_LEFT);
}

function order_statuses(): array
{
    return [
        'pending'  => 'Čeká na platbu',
        'paid'     => 'Zaplaceno',
        'shipped'  => 'Expedováno',
        'done'     => 'Vyřízeno',
        'canceled' => 'Zrušeno',
    ];
}

/** Odečte zboží ze skladu (jen jednou na objednávku) */
function order_deduct_stock(array $order): array
{
    if (!empty($order['stock_deducted'])) return $order;
    Store::update('products', function ($products) use ($order) {
        foreach ($products as &$p) {
            foreach ($order['items'] as $item) {
                if ($p['id'] === $item['product_id'] && $p['stock'] !== null && $p['stock'] !== '') {
                    $p['stock'] = max(0, (int) $p['stock'] - (int) $item['qty']);
                }
            }
        }
        return $products;
    });
    $order['stock_deducted'] = true;
    return $order;
}
