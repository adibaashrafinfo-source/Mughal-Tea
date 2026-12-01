<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_admin();

$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM products ORDER BY sort_order ASC');
    mt_json(['ok' => true, 'products' => $stmt->fetchAll()]);
}

if ($method === 'PATCH' || $method === 'POST') {
    mt_require_csrf();
    $body = mt_body();
    $id = (int) ($body['id'] ?? 0);
    if ($id <= 0) {
        mt_error('Missing product id', 400);
    }

    $checkStmt = $pdo->prepare('SELECT id FROM products WHERE id = :id');
    $checkStmt->execute(['id' => $id]);
    if ($checkStmt->fetchColumn() === false) {
        mt_error('Not found', 404);
    }

    $map = [
        'name' => 'name',
        'category' => 'category',
        'headlineBn' => 'headline_bn',
        'headlineEn' => 'headline_en',
        'badgeBn' => 'badge_bn',
        'badgeEn' => 'badge_en',
        'imageUrl' => 'image_url',
        'sortOrder' => 'sort_order',
        'isActive' => 'is_active',
    ];

    $fields = [];
    $params = ['id' => $id];
    foreach ($map as $key => $column) {
        if (array_key_exists($key, $body)) {
            $fields[] = "{$column} = :{$column}";
            $params[$column] = $body[$key];
        }
    }

    if (array_key_exists('features', $body) && is_array($body['features'])) {
        $fields[] = 'features_json = :features_json';
        $params['features_json'] = json_encode($body['features'], JSON_UNESCAPED_UNICODE);
    }

    if (count($fields) === 0) {
        mt_error('No fields to update', 400);
    }

    $pdo->prepare('UPDATE products SET ' . implode(', ', $fields) . ' WHERE id = :id')->execute($params);

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
