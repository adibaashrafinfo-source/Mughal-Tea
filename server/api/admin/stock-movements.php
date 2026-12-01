<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$variantId = (int) ($_GET['variantId'] ?? 0);
if ($variantId <= 0) {
    mt_error('Missing variantId', 400);
}

$pdo = mt_db();
$stmt = $pdo->prepare(
    'SELECT id, change_qty, reason, note, balance_after, created_at
     FROM stock_movements WHERE variant_id = :variant_id
     ORDER BY created_at DESC, id DESC LIMIT 50'
);
$stmt->execute(['variant_id' => $variantId]);

mt_json(['ok' => true, 'movements' => $stmt->fetchAll()]);
