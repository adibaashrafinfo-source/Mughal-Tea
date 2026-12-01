<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();

$stmt = $pdo->query(
    'SELECT pv.id, pv.product_id, p.name AS product_name, pv.size_grams, pv.sku, pv.price, pv.stock_qty, pv.min_stock, pv.is_active
     FROM product_variants pv
     JOIN products p ON p.id = pv.product_id
     ORDER BY p.sort_order ASC, pv.size_grams ASC'
);

mt_json(['ok' => true, 'variants' => $stmt->fetchAll()]);
