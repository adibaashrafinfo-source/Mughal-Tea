<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_admin();

$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $productId = (int) ($_GET['productId'] ?? 0);
    if ($productId > 0) {
        $stmt = $pdo->prepare('SELECT * FROM product_variants WHERE product_id = :pid ORDER BY size_grams ASC');
        $stmt->execute(['pid' => $productId]);
    } else {
        $stmt = $pdo->query('SELECT * FROM product_variants ORDER BY product_id ASC, size_grams ASC');
    }
    mt_json(['ok' => true, 'variants' => $stmt->fetchAll()]);
}

if ($method === 'PATCH' || $method === 'POST') {
    mt_require_csrf();
    $body = mt_body();
    $id = (int) ($body['id'] ?? 0);
    if ($id <= 0) {
        mt_error('Missing variant id', 400);
    }

    $fields = [];
    $params = ['id' => $id];

    if (array_key_exists('price', $body)) {
        $price = (float) $body['price'];
        if ($price < 0) {
            mt_error('Price cannot be negative', 422);
        }
        $fields[] = 'price = :price';
        $params['price'] = $price;
    }
    if (array_key_exists('stockQty', $body)) {
        $fields[] = 'stock_qty = :stock_qty';
        $params['stock_qty'] = $body['stockQty'] !== null ? (int) $body['stockQty'] : null;
    }
    if (array_key_exists('isActive', $body)) {
        $fields[] = 'is_active = :is_active';
        $params['is_active'] = (bool) $body['isActive'] ? 1 : 0;
    }

    if (count($fields) === 0) {
        mt_error('No fields to update', 400);
    }

    $pdo->prepare('UPDATE product_variants SET ' . implode(', ', $fields) . ' WHERE id = :id')->execute($params);

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
