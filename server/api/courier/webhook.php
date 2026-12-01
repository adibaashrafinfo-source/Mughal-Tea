<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('POST');

$pdo = mt_db();

$token = (string) ($_GET['token'] ?? '');
$stmt = $pdo->prepare('SELECT config_json FROM courier_providers WHERE code = "steadfast"');
$stmt->execute();
$configJson = $stmt->fetchColumn();
$config = $configJson !== false && $configJson !== null ? json_decode((string) $configJson, true) : [];
$expectedToken = is_array($config) ? ($config['webhookToken'] ?? '') : '';

if ($expectedToken === '' || !hash_equals($expectedToken, $token)) {
    mt_error('Invalid webhook token', 403);
}

$body = mt_body();
$trackingCode = (string) ($body['tracking_code'] ?? '');
$steadfastStatus = (string) ($body['status'] ?? '');

if ($trackingCode === '') {
    mt_error('Missing tracking_code', 400);
}

// Steadfast's own status vocabulary -> ours. Unrecognised statuses are logged and ignored
// rather than guessed at, so a webhook payload never silently corrupts order state.
$statusMap = [
    'delivered' => 'delivered',
    'partial_delivered' => 'delivered',
    'cancelled' => 'cancelled',
    'in_review' => 'pending',
    'unknown' => 'pending',
    'in_transit' => 'in_transit',
    'returned' => 'returned',
];
$mapped = $statusMap[$steadfastStatus] ?? null;

if ($mapped === null) {
    error_log("[courier-webhook] Unrecognised Steadfast status '{$steadfastStatus}' for tracking {$trackingCode}");
    mt_json(['ok' => true, 'ignored' => true]);
}

$pdo->beginTransaction();
try {
    $consignmentStmt = $pdo->prepare('SELECT id, order_id FROM courier_consignments WHERE tracking_code = :code AND provider_code = "steadfast"');
    $consignmentStmt->execute(['code' => $trackingCode]);
    $consignment = $consignmentStmt->fetch();

    if ($consignment === false) {
        $pdo->rollBack();
        mt_error('Unknown tracking code', 404);
    }

    $pdo->prepare('UPDATE courier_consignments SET status = :status, raw_response = :raw WHERE id = :id')
        ->execute(['status' => $mapped, 'raw' => json_encode($body, JSON_UNESCAPED_UNICODE), 'id' => $consignment['id']]);

    if (in_array($mapped, ['delivered', 'returned', 'cancelled'], true)) {
        $pdo->prepare('UPDATE orders SET status = :status WHERE id = :id')
            ->execute(['status' => $mapped, 'id' => $consignment['order_id']]);
        $pdo->prepare('INSERT INTO order_status_log (order_id, status, note) VALUES (:order_id, :status, :note)')
            ->execute([
                'order_id' => $consignment['order_id'],
                'status' => $mapped,
                'note' => "Steadfast webhook — {$trackingCode}",
            ]);
    }

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

mt_json(['ok' => true]);
