<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_admin();

$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM delivery_zones ORDER BY sort_order ASC');
    mt_json(['ok' => true, 'zones' => $stmt->fetchAll()]);
}

if ($method === 'PATCH' || $method === 'POST') {
    mt_require_csrf();
    $body = mt_body();
    $id = (string) ($body['id'] ?? '');
    if ($id === '') {
        mt_error('Missing zone id', 400);
    }

    $checkStmt = $pdo->prepare('SELECT id FROM delivery_zones WHERE id = :id');
    $checkStmt->execute(['id' => $id]);
    if ($checkStmt->fetchColumn() === false) {
        mt_error('Not found', 404);
    }

    $fields = [];
    $params = ['id' => $id];

    if (array_key_exists('fee', $body)) {
        $fee = (float) $body['fee'];
        if ($fee < 0) {
            mt_error('Fee cannot be negative', 422);
        }
        $fields[] = 'fee = :fee';
        $params['fee'] = $fee;
    }
    if (array_key_exists('labelBn', $body)) {
        $fields[] = 'label_bn = :label_bn';
        $params['label_bn'] = (string) $body['labelBn'];
    }
    if (array_key_exists('labelEn', $body)) {
        $fields[] = 'label_en = :label_en';
        $params['label_en'] = (string) $body['labelEn'];
    }
    if (array_key_exists('isActive', $body)) {
        $fields[] = 'is_active = :is_active';
        $params['is_active'] = (bool) $body['isActive'] ? 1 : 0;
    }
    if (array_key_exists('sortOrder', $body)) {
        $fields[] = 'sort_order = :sort_order';
        $params['sort_order'] = (int) $body['sortOrder'];
    }

    if (count($fields) === 0) {
        mt_error('No fields to update', 400);
    }

    $pdo->prepare('UPDATE delivery_zones SET ' . implode(', ', $fields) . ' WHERE id = :id')->execute($params);

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
