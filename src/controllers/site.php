<?php
declare(strict_types=1);

function page_home(): void
{
    view('pages/home', [
        'title'      => setting('site_name') . ' – ' . setting('tagline'),
        'body_class' => 'page-home',
        'featured'   => featured_products(4),
        'dispatch'   => dispatch_info(),
    ]);
}

function page_wines(): void
{
    $filter = $_GET['typ'] ?? '';
    $items = products();
    if (in_array($filter, ['bílé', 'červené', 'růžové'], true)) {
        $items = array_values(array_filter($items, fn($p) => $p['type'] === $filter));
    }
    view('pages/wines', [
        'title'      => t('shop.title') . ' – ' . setting('site_name'),
        'body_class' => 'theme-orange page-wines',
        'items'      => $items,
        'filter'     => $filter,
        'dispatch'   => dispatch_info(),
    ]);
}

function page_wine(string $slug): void
{
    $product = product_by_slug($slug);
    if (!$product) {
        http_response_code(404);
        view('pages/404', ['title' => 'Víno nenalezeno']);
        return;
    }
    $others = array_values(array_filter(products(), fn($p) => $p['id'] !== $product['id']));
    shuffle($others);
    view('pages/wine', [
        'title'      => $product['name'] . ' ' . $product['year'] . ' – ' . setting('site_name'),
        'body_class' => 'theme-orange page-wine',
        'product'    => $product,
        'others'     => array_slice($others, 0, 3),
        'dispatch'   => dispatch_info(),
        'meta_description' => $product['short'],
    ]);
}

function page_about(): void
{
    view('pages/about', [
        'title'      => t('about.title') . ' – ' . setting('site_name'),
        'body_class' => 'page-about',
        'photos'     => array_slice(gallery(), 0, 3),
    ]);
}

function page_gallery(): void
{
    view('pages/gallery', [
        'title'      => t('gallery.title') . ' – ' . setting('site_name'),
        'body_class' => 'page-gallery',
        'photos'     => gallery(),
    ]);
}

function page_stay(): void
{
    view('pages/stay', [
        'title'      => t('stay.title') . ' – ' . setting('site_name'),
        'body_class' => 'page-stay',
        'features'   => array_filter(array_map('trim', explode("\n", t('stay.features')))),
    ]);
}

function page_contact(): void
{
    view('pages/contact', [
        'title'      => 'Kontakt – ' . setting('site_name'),
        'body_class' => 'page-contact',
    ]);
}

/** Kontaktní formulář → e-mail vinařství (Resend) */
function contact_submit(): void
{
    csrf_check();
    if (post('website') !== '') redirect('/kontakt'); // honeypot pro roboty

    $name = post('name'); $email = post('email'); $message = post('message');
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($message) < 5) {
        flash('error', 'Vyplňte prosím jméno, platný e-mail a zprávu.');
        $_SESSION['old'] = compact('name', 'email', 'message');
        redirect('/kontakt#formular');
    }

    $html = mail_layout('Zpráva z webu', render('mail/contact', compact('name', 'email', 'message')));
    $ok = send_mail((string) setting('email'), 'Zpráva z webu od ' . $name, $html, $email);
    flash($ok ? 'success' : 'error', $ok
        ? 'Děkujeme, zpráva je odeslaná. Ozveme se co nejdřív.'
        : 'Zprávu se nepodařilo odeslat. Zkuste to prosím znovu nebo nám zavolejte.');
    unset($_SESSION['old']);
    redirect('/kontakt#formular');
}

/** Poptávka ubytování → e-mail vinařství */
function stay_submit(): void
{
    csrf_check();
    if (post('website') !== '') redirect('/ubytovani');

    $name = post('name'); $email = post('email'); $phone = post('phone');
    $from = post('date_from'); $to = post('date_to'); $guests = post_int('guests', 2); $note = post('message');
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $from === '') {
        flash('error', 'Vyplňte prosím jméno, e-mail a termín.');
        $_SESSION['old'] = compact('name', 'email', 'phone', 'from', 'to', 'guests', 'note');
        redirect('/ubytovani#rezervace');
    }

    $html = mail_layout('Poptávka ubytování', render('mail/stay', compact('name', 'email', 'phone', 'from', 'to', 'guests', 'note')));
    $ok = send_mail((string) setting('email'), 'Poptávka ubytování – ' . $name . ' (' . $from . ')', $html, $email);
    flash($ok ? 'success' : 'error', $ok
        ? 'Děkujeme za poptávku. Ozveme se s potvrzením termínu.'
        : 'Poptávku se nepodařilo odeslat. Zavolejte nám prosím.');
    unset($_SESSION['old']);
    redirect('/ubytovani#rezervace');
}
