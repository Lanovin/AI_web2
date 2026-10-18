<?php
declare(strict_types=1);

/** HTML escape */
function e($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Základní URL webu (bez lomítka na konci) */
function base_url(): string
{
    $configured = rtrim((string) config('base_url'), '/');
    if ($configured !== '') return $configured;
    $scheme = is_https() ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    return $scheme . '://' . $host;
}

/** Odkaz v rámci webu */
function url(string $path = '/'): string
{
    return '/' . ltrim($path, '/');
}

function full_url(string $path = '/'): string
{
    return base_url() . url($path);
}

function redirect(string $path, int $code = 302): never
{
    header('Location: ' . (str_starts_with($path, 'http') ? $path : url($path)), true, $code);
    exit;
}

/** Cena v Kč: 245 Kč */
function money(int|float $amount): string
{
    $formatted = number_format((float) $amount, 0, ',', ' ');
    return str_replace(' ', "\u{00A0}", $formatted) . "\u{00A0}Kč";
}

/** Textový slug z českého názvu */
function slugify(string $text): string
{
    $text = mb_strtolower(trim($text));
    $map = ['á'=>'a','č'=>'c','ď'=>'d','é'=>'e','ě'=>'e','í'=>'i','ň'=>'n','ó'=>'o','ř'=>'r','š'=>'s','ť'=>'t','ú'=>'u','ů'=>'u','ý'=>'y','ž'=>'z','ö'=>'o','ü'=>'u','ä'=>'a'];
    $text = strtr($text, $map);
    $text = preg_replace('/[^a-z0-9]+/', '-', $text) ?? '';
    return trim($text, '-') ?: 'polozka';
}

/** Ochrana formulářů proti CSRF */
function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="_csrf" value="' . e(csrf_token()) . '">';
}

function csrf_check(): void
{
    $sent = $_POST['_csrf'] ?? '';
    if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) {
        http_response_code(400);
        echo 'Neplatný formulář (CSRF). Vraťte se zpět a zkuste to znovu.';
        exit;
    }
}

/** Flash zprávy (zobrazí se jednou po přesměrování) */
function flash(string $type, string $message): void
{
    $_SESSION['flash'][] = ['type' => $type, 'message' => $message];
}

function flash_pull(): array
{
    $messages = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $messages;
}

/** Přečtení vstupu z formuláře jako oříznutý text */
function post(string $key, string $default = ''): string
{
    $value = $_POST[$key] ?? $default;
    if (!is_string($value)) return $default;
    if (!mb_check_encoding($value, 'UTF-8')) $value = mb_convert_encoding($value, 'UTF-8', 'Windows-1250');
    return trim($value);
}

function post_int(string $key, int $default = 0): int
{
    $value = $_POST[$key] ?? null;
    return is_numeric($value) ? (int) $value : $default;
}

/** Vykreslení šablony do řetězce */
function render(string $template, array $vars = []): string
{
    $file = __DIR__ . '/../templates/' . $template . '.php';
    if (!is_file($file)) {
        throw new RuntimeException("Šablona $template neexistuje.");
    }
    extract($vars, EXTR_SKIP);
    ob_start();
    require $file;
    return (string) ob_get_clean();
}

/** Vykreslení stránky do hlavního layoutu */
function view(string $template, array $vars = [], string $layout = 'layout'): void
{
    $vars['content'] = render($template, $vars);
    echo render($layout, $vars);
}

/** České skloňování: 1 láhev, 2 láhve, 5 lahví */
function plural(int $n, string $one, string $few, string $many): string
{
    if ($n === 1) return $one;
    if ($n >= 2 && $n <= 4) return $few;
    return $many;
}

/** Formát data: 17. 9. 2026 */
function cz_date(DateTimeInterface $date): string
{
    return $date->format('j. n. Y');
}

/** Formát data se dnem v týdnu: čtvrtek 17. 9. 2026 */
function cz_date_weekday(DateTimeInterface $date): string
{
    $days = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];
    return $days[(int) $date->format('w')] . ' ' . cz_date($date);
}

function cz_datetime(string $iso): string
{
    $dt = new DateTimeImmutable($iso);
    return $dt->format('j. n. Y H:i');
}

/** Jednoduchý převod textu na odstavce (prázdný řádek = nový odstavec) */
function nl2p(string $text): string
{
    $paragraphs = preg_split('/\R{2,}/', trim($text)) ?: [];
    $html = '';
    foreach ($paragraphs as $p) {
        $p = trim($p);
        if ($p === '') continue;
        $html .= '<p>' . nl2br(e($p)) . '</p>';
    }
    return $html;
}
