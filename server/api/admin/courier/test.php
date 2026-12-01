<?php
declare(strict_types=1);

require_once __DIR__ . '/../../config.php';

mt_require_method('POST');
mt_require_admin();
mt_require_csrf();

$pdo = mt_db();
$stmt = $pdo->prepare('SELECT api_key_enc, api_secret_enc FROM courier_providers WHERE code = :code');
$stmt->execute(['code' => 'steadfast']);
$row = $stmt->fetch();

$apiKey = $row !== false ? (mt_decrypt($row['api_key_enc']) ?? '') : '';
$apiSecret = $row !== false ? (mt_decrypt($row['api_secret_enc']) ?? '') : '';

$result = mt_steadfast_test_connection($apiKey, $apiSecret);

mt_json(['ok' => $result['ok'], 'message' => $result['message']]);
