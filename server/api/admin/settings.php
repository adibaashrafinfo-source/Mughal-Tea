<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_admin();

$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

$editableKeys = ['free_delivery_threshold', 'whatsapp_number', 'hotline', 'bkash_number', 'nagad_number', 'order_prefix'];

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT `key`, `value` FROM settings');
    $settings = [];
    foreach ($stmt->fetchAll() as $row) {
        $settings[$row['key']] = $row['value'];
    }
    mt_json(['ok' => true, 'settings' => $settings]);
}

if ($method === 'PATCH' || $method === 'POST') {
    mt_require_csrf();
    $body = mt_body();

    $stmt = $pdo->prepare('UPDATE settings SET `value` = :value WHERE `key` = :key');
    foreach ($body as $key => $value) {
        if (!in_array($key, $editableKeys, true)) {
            continue;
        }
        $stmt->execute(['key' => $key, 'value' => (string) $value]);
    }

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
