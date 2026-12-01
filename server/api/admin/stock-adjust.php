<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('POST');
$admin = mt_require_admin();
mt_require_csrf();

$body = mt_body();
$variantId = (int) ($body['variantId'] ?? 0);
$changeQty = (int) ($body['changeQty'] ?? 0);
$reason = (string) ($body['reason'] ?? '');
$note = isset($body['note']) ? trim((string) $body['note']) : null;

$allowedReasons = ['stock_in', 'manual_out', 'return', 'correction'];
if ($variantId <= 0) {
    mt_error('Missing variant id', 400);
}
if ($changeQty === 0) {
    mt_error('Change quantity cannot be zero', 422);
}
if (!in_array($reason, $allowedReasons, true)) {
    mt_error('Invalid reason', 422);
}

$pdo = mt_db();
$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare('SELECT stock_qty FROM product_variants WHERE id = :id FOR UPDATE');
    $stmt->execute(['id' => $variantId]);
    $row = $stmt->fetch();
    if ($row === false) {
        $pdo->rollBack();
        mt_error('Variant not found', 404);
    }

    $current = $row['stock_qty'] !== null ? (int) $row['stock_qty'] : 0;
    $next = $current + $changeQty;
    if ($next < 0) {
        $pdo->rollBack();
        mt_error('Resulting stock cannot be negative', 422);
    }

    $pdo->prepare('UPDATE product_variants SET stock_qty = :qty WHERE id = :id')
        ->execute(['qty' => $next, 'id' => $variantId]);

    $pdo->prepare(
        'INSERT INTO stock_movements (variant_id, change_qty, reason, note, admin_id, balance_after)
         VALUES (:variant_id, :change_qty, :reason, :note, :admin_id, :balance_after)'
    )->execute([
        'variant_id' => $variantId,
        'change_qty' => $changeQty,
        'reason' => $reason,
        'note' => $note !== '' ? $note : null,
        'admin_id' => $admin['id'],
        'balance_after' => $next,
    ]);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

mt_json(['ok' => true, 'stockQty' => $next]);
