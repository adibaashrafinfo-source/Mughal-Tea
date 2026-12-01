<?php
declare(strict_types=1);

require_once __DIR__ . '/../../config.php';

mt_require_method('POST');
$admin = mt_require_admin();
mt_require_csrf();

$body = mt_body();
$orderId = (int) ($body['orderId'] ?? 0);
if ($orderId <= 0) {
    mt_error('Missing orderId', 400);
}

$pdo = mt_db();

$orderStmt = $pdo->prepare('SELECT * FROM orders WHERE id = :id');
$orderStmt->execute(['id' => $orderId]);
$order = $orderStmt->fetch();
if ($order === false) {
    mt_error('Order not found', 404);
}
if ($order['status'] !== 'confirmed') {
    mt_error('Only confirmed orders can be sent to courier', 422);
}

$providerStmt = $pdo->prepare('SELECT api_key_enc, api_secret_enc FROM courier_providers WHERE code = :code');
$providerStmt->execute(['code' => 'steadfast']);
$provider = $providerStmt->fetch();
$apiKey = $provider !== false ? (mt_decrypt($provider['api_key_enc']) ?? '') : '';
$apiSecret = $provider !== false ? (mt_decrypt($provider['api_secret_enc']) ?? '') : '';

$consignment = mt_steadfast_create_consignment($order, $apiKey, $apiSecret);
$codAmount = $order['payment_method'] === 'cod' ? (float) $order['total'] : 0;

$pdo->beginTransaction();
try {
    $pdo->prepare(
        'INSERT INTO courier_consignments (order_id, provider_code, consignment_id, tracking_code, cod_amount, status)
         VALUES (:order_id, "steadfast", :consignment_id, :tracking_code, :cod_amount, "in_transit")
         ON DUPLICATE KEY UPDATE consignment_id = VALUES(consignment_id), tracking_code = VALUES(tracking_code),
           cod_amount = VALUES(cod_amount), status = "in_transit"'
    )->execute([
        'order_id' => $orderId,
        'consignment_id' => $consignment['consignment_id'],
        'tracking_code' => $consignment['tracking_code'],
        'cod_amount' => $codAmount,
    ]);

    $pdo->prepare('UPDATE orders SET status = "shipped", courier_ref = :ref WHERE id = :id')
        ->execute(['ref' => $consignment['tracking_code'], 'id' => $orderId]);

    $pdo->prepare('INSERT INTO order_status_log (order_id, status, note, admin_id) VALUES (:order_id, "shipped", :note, :admin_id)')
        ->execute([
            'order_id' => $orderId,
            'note' => "Steadfast — {$consignment['tracking_code']}",
            'admin_id' => $admin['id'],
        ]);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

mt_json(['ok' => true, 'trackingCode' => $consignment['tracking_code']]);
