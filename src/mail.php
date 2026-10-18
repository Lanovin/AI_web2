<?php
declare(strict_types=1);

/** Odeslání e-mailu přes Resend. Vrací true při úspěchu. */
function send_mail(string $to, string $subject, string $html, ?string $reply_to = null): bool
{
    $key = (string) config('resend_api_key');
    $payload = [
        'from'    => config('mail_from'),
        'to'      => [$to],
        'subject' => $subject,
        'html'    => $html,
    ];
    if ($reply_to) $payload['reply_to'] = $reply_to;

    if ($key === '') {
        // Bez API klíče se e-maily jen zapisují do data/mail.log (užitečné při vývoji)
        $log = Store::dir() . '/mail.log';
        file_put_contents($log, date('c') . " | komu: $to | předmět: $subject\n" . trim(strip_tags(preg_replace('/<br\s*\/?>/i', "\n", $html))) . "\n\n", FILE_APPEND);
        return true;
    }

    $res = http_request('POST', 'https://api.resend.com/emails', [
        'Authorization: Bearer ' . $key,
        'Content-Type: application/json',
    ], json_encode($payload, JSON_UNESCAPED_UNICODE));

    if ($res['status'] >= 200 && $res['status'] < 300) return true;
    error_log('Resend error: ' . json_encode($res));
    return false;
}

function mail_layout(string $title, string $body): string
{
    return render('mail/layout', ['title' => $title, 'body' => $body]);
}

/** Potvrzení objednávky zákazníkovi + upozornění vinařství */
function send_order_emails(array $order): void
{
    $customer_html = mail_layout('Potvrzení objednávky ' . $order['number'], render('mail/order_customer', ['order' => $order]));
    send_mail($order['customer']['email'], setting('site_name') . ' – objednávka č. ' . $order['number'], $customer_html, (string) setting('email'));

    $admin_html = mail_layout('Nová objednávka ' . $order['number'], render('mail/order_admin', ['order' => $order]));
    send_mail((string) setting('email'), 'Nová objednávka č. ' . $order['number'] . ' (' . money($order['total']) . ')', $admin_html, $order['customer']['email']);
}
