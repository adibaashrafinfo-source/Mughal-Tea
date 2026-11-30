<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_admin();

$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) {
        mt_error('Missing order id', 400);
    }

    $orderStmt = $pdo->prepare('SELECT * FROM orders WHERE id = :id');
    $orderStmt->execute(['id' => $id]);
    $order = $orderStmt->fetch();
    if ($order === false) {
        mt_error('Not found', 404);
    }

    $itemsStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = :id');
    $itemsStmt->execute(['id' => $id]);

    $logStmt = $pdo->prepare('SELECT * FROM order_status_log WHERE order_id = :id ORDER BY created_at ASC');
    $logStmt->execute(['id' => $id]);

    mt_json([
        'ok' => true,
        'order' => $order,
        'items' => $itemsStmt->fetchAll(),
        'statusLog' => $logStmt->fetchAll(),
    ]);
}

if ($method === 'PATCH' || $method === 'POST') {
    mt_require_csrf();
    $body = mt_body();
    $id = (int) ($body['id'] ?? 0);
    if ($id <= 0) {
        mt_error('Missing order id', 400);
    }

    $orderStmt = $pdo->prepare('SELECT id FROM orders WHERE id = :id');
    $orderStmt->execute(['id' => $id]);
    if ($orderStmt->fetchColumn() === false) {
        mt_error('Not found', 404);
    }

    $fields = [];
    $params = ['id' => $id];

    $validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'];
    if (isset($body['status']) && in_array($body['status'], $validStatuses, true)) {
        $fields[] = 'status = :status';
        $params['status'] = $body['status'];
    }

    $validPaymentStatuses = ['unpaid', 'pending_verification', 'paid', 'failed'];
    if (isset($body['paymentStatus']) && in_array($body['paymentStatus'], $validPaymentStatuses, true)) {
        $fields[] = 'payment_status = :payment_status';
        $params['payment_status'] = $body['paymentStatus'];
    }

    if (array_key_exists('courierRef', $body)) {
        $fields[] = 'courier_ref = :courier_ref';
        $params['courier_ref'] = $body['courierRef'] !== null ? (string) $body['courierRef'] : null;
    }

    if (count($fields) > 0) {
        $pdo->prepare('UPDATE orders SET ' . implode(', ', $fields) . ' WHERE id = :id')->execute($params);
    }

    if (isset($body['status']) && in_array($body['status'], $validStatuses, true)) {
        $admin = mt_current_admin();
        $logStmt = $pdo->prepare('INSERT INTO order_status_log (order_id, status, note, admin_id) VALUES (:order_id, :status, :note, :admin_id)');
        $logStmt->execute([
            'order_id' => $id,
            'status' => $body['status'],
            'note' => isset($body['note']) ? (string) $body['note'] : null,
            'admin_id' => $admin['id'] ?? null,
        ]);
    }

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
