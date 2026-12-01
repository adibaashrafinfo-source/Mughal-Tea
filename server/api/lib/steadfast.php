<?php
declare(strict_types=1);

/**
 * Steadfast (Packzy) courier HTTP layer. STEADFAST_MOCK=1 (the default — see
 * .env.example) returns canned fixture responses shaped like Steadfast's real
 * API so the frontend never needs to change when real sandbox credentials
 * are issued: flip STEADFAST_MOCK=0 and fill in STEADFAST_API_BASE + the
 * stored API key/secret.
 */

function mt_steadfast_is_mock(): bool
{
    return mt_env('STEADFAST_MOCK', '1') !== '0';
}

/** @return array{tracking_code:string,consignment_id:string} */
function mt_steadfast_create_consignment(array $order, string $apiKey, string $apiSecret): array
{
    if (mt_steadfast_is_mock()) {
        $trackingCode = 'SF-8' . (4_700_000 + random_int(0, 99_999));
        return ['tracking_code' => $trackingCode, 'consignment_id' => (string) random_int(100_000, 999_999)];
    }

    $base = rtrim((string) mt_env('STEADFAST_API_BASE', 'https://portal.packzy.com/api/v1'), '/');
    $payload = [
        'invoice' => $order['order_no'],
        'recipient_name' => $order['customer_name'],
        'recipient_phone' => $order['phone'],
        'recipient_address' => trim($order['address'] . ', ' . $order['thana'] . ', ' . $order['district']),
        'cod_amount' => $order['payment_method'] === 'cod' ? (float) $order['total'] : 0,
        'note' => $order['note'] ?? '',
    ];

    $ch = curl_init("{$base}/create_order");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            "Api-Key: {$apiKey}",
            "Secret-Key: {$apiSecret}",
        ],
        CURLOPT_TIMEOUT => 15,
    ]);
    $response = curl_exec($ch);
    $error = curl_error($ch);
    curl_close($ch);

    if ($response === false) {
        throw new RuntimeException("Steadfast request failed: {$error}");
    }

    $data = json_decode($response, true);
    if (!is_array($data) || !isset($data['consignment'])) {
        throw new RuntimeException('Unexpected Steadfast response');
    }

    return [
        'tracking_code' => (string) $data['consignment']['tracking_code'],
        'consignment_id' => (string) $data['consignment']['consignment_id'],
    ];
}

/** @return array{ok:bool,message:string} */
function mt_steadfast_test_connection(string $apiKey, string $apiSecret): array
{
    if (mt_steadfast_is_mock()) {
        return ['ok' => true, 'message' => 'Steadfast — সংযোগ সফল ✓ (ডেমো মোড)'];
    }

    $base = rtrim((string) mt_env('STEADFAST_API_BASE', 'https://portal.packzy.com/api/v1'), '/');
    $ch = curl_init("{$base}/get_balance");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ["Api-Key: {$apiKey}", "Secret-Key: {$apiSecret}"],
        CURLOPT_TIMEOUT => 10,
    ]);
    $response = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($response === false || $status !== 200) {
        return ['ok' => false, 'message' => 'Steadfast connection failed'];
    }

    return ['ok' => true, 'message' => 'Steadfast — সংযোগ সফল ✓'];
}
