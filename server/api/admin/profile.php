<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

$admin = mt_require_admin();
$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = $pdo->prepare('SELECT id, email, name, phone, role, two_factor_enabled, created_at FROM admin_users WHERE id = :id');
    $stmt->execute(['id' => $admin['id']]);
    $user = $stmt->fetch();
    if ($user === false) {
        mt_error('Not found', 404);
    }

    $processedStmt = $pdo->prepare(
        "SELECT COUNT(DISTINCT order_id) FROM order_status_log WHERE admin_id = :admin_id AND status IN ('confirmed','shipped','delivered')"
    );
    $processedStmt->execute(['admin_id' => $admin['id']]);
    $processedOrders = (int) $processedStmt->fetchColumn();

    mt_json([
        'ok' => true,
        'profile' => [
            'id' => (int) $user['id'],
            'email' => $user['email'],
            'name' => $user['name'],
            'phone' => $user['phone'],
            'role' => $user['role'],
            'twoFactorEnabled' => (bool) $user['two_factor_enabled'],
            'createdAt' => $user['created_at'],
        ],
        'processedOrders' => $processedOrders,
    ]);
}

if ($method === 'PATCH' || $method === 'POST') {
    mt_require_csrf();
    $body = mt_body();

    $fields = [];
    $params = ['id' => $admin['id']];

    if (array_key_exists('name', $body)) {
        $name = trim((string) $body['name']);
        if ($name === '') {
            mt_validation_error(['name' => 'Name is required']);
        }
        $fields[] = 'name = :name';
        $params['name'] = $name;
    }
    if (array_key_exists('phone', $body)) {
        $fields[] = 'phone = :phone';
        $params['phone'] = $body['phone'] !== null && $body['phone'] !== '' ? (string) $body['phone'] : null;
    }
    if (array_key_exists('twoFactorEnabled', $body)) {
        $fields[] = 'two_factor_enabled = :two_factor_enabled';
        $params['two_factor_enabled'] = (bool) $body['twoFactorEnabled'] ? 1 : 0;
    }

    if (count($fields) === 0) {
        mt_error('No fields to update', 400);
    }

    $pdo->prepare('UPDATE admin_users SET ' . implode(', ', $fields) . ' WHERE id = :id')->execute($params);

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
