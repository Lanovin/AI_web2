<?php
declare(strict_types=1);

/**
 * HTTP klient pro Stripe a Resend. Použije cURL, jinak streamy.
 * Vrací ['status' => int, 'body' => array|string]
 */
function http_request(string $method, string $url, array $headers = [], ?string $body = null): array
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST  => $method,
            CURLOPT_HTTPHEADER     => $headers,
            CURLOPT_TIMEOUT        => 30,
        ]);
        if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
        $response = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $error = curl_error($ch);
        curl_close($ch);
        if ($response === false) return ['status' => 0, 'body' => ['error' => $error]];
    } else {
        $context = stream_context_create(['http' => [
            'method'        => $method,
            'header'        => implode("\r\n", $headers),
            'content'       => $body ?? '',
            'ignore_errors' => true,
            'timeout'       => 30,
        ]]);
        $response = @file_get_contents($url, false, $context);
        $status = 0;
        foreach ($http_response_header ?? [] as $h) {
            if (preg_match('#^HTTP/\S+\s+(\d{3})#', $h, $m)) $status = (int) $m[1];
        }
        if ($response === false) return ['status' => 0, 'body' => ['error' => 'Spojení selhalo']];
    }
    $decoded = json_decode((string) $response, true);
    return ['status' => $status, 'body' => $decoded ?? (string) $response];
}
