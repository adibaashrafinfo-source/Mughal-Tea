<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();

$pendingOrders = (int) $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'pending'")->fetchColumn();
$lowStock = (int) $pdo->query(
    'SELECT COUNT(*) FROM product_variants WHERE is_active = 1 AND stock_qty IS NOT NULL AND stock_qty <= min_stock'
)->fetchColumn();

mt_json(['ok' => true, 'pendingOrders' => $pendingOrders, 'lowStock' => $lowStock]);
