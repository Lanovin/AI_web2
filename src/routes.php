<?php
declare(strict_types=1);

/** @var Router $router */

// Veřejný web
$router->get('/',            'page_home');
$router->get('/vina',        'page_wines');
$router->get('/vino/{slug}', 'page_wine');
$router->get('/o-nas',       'page_about');
$router->get('/galerie',     'page_gallery');
$router->get('/ubytovani',   'page_stay');
$router->get('/kontakt',     'page_contact');
$router->post('/kontakt',    'contact_submit');
$router->post('/ubytovani',  'stay_submit');

// Obchod
$router->get('/kosik',                 'page_cart');
$router->post('/kosik/pridat',         'cart_add_action');
$router->post('/kosik/upravit',        'cart_update_action');
$router->get('/pokladna',              'page_checkout');
$router->post('/pokladna',             'checkout_submit');
$router->get('/objednavka/dekujeme',   'page_thanks');
$router->post('/stripe/webhook',       'stripe_webhook');

// Administrace
$router->get('/admin',                          'admin_dashboard');
$router->get('/admin/login',                    'admin_login_form');
$router->post('/admin/login',                   'admin_login_submit');
$router->post('/admin/logout',                  'admin_logout');
$router->get('/admin/produkty',                 'admin_products');
$router->post('/admin/produkty/poradi',         'admin_products_sort');
$router->get('/admin/produkt/{id}',             'admin_product_form');
$router->post('/admin/produkt/{id}',            'admin_product_save');
$router->post('/admin/produkt/{id}/smazat',     'admin_product_delete');
$router->get('/admin/texty',                    'admin_texts');
$router->post('/admin/texty',                   'admin_texts_save');
$router->get('/admin/objednavky',               'admin_orders');
$router->get('/admin/objednavka/{id}',          'admin_order_detail');
$router->post('/admin/objednavka/{id}',         'admin_order_update');
$router->get('/admin/galerie',                  'admin_gallery');
$router->post('/admin/galerie',                 'admin_gallery_upload');
$router->post('/admin/galerie/{id}',            'admin_gallery_update');
$router->post('/admin/galerie/{id}/smazat',     'admin_gallery_delete');
$router->get('/admin/nastaveni',                'admin_settings');
$router->post('/admin/nastaveni',               'admin_settings_save');
$router->get('/admin/heslo',                    'admin_password_form');
$router->post('/admin/heslo',                   'admin_password_save');
