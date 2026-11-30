<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_admin();

$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM blocked_phones ORDER BY created_at DESC');
    mt_json(['ok' => true, 'phones' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    mt_require_csrf();
    $body = mt_body();
    $phone = mt_normalize_bd_phone((string) ($body['phone'] ?? ''));
    if (!mt_valid_bd_phone($phone)) {
        mt_validation_error(['phone' => 'Enter a valid mobile number']);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO blocked_phones (phone, reason) VALUES (:phone, :reason)
         ON DUPLICATE KEY UPDATE reason = VALUES(reason)'
    );
    $stmt->execute(['phone' => $phone, 'reason' => isset($body['reason']) ? (string) $body['reason'] : null]);

    mt_json(['ok' => true]);
}

if ($method === 'DELETE') {
    mt_require_csrf();
    $body = mt_body();
    $phone = (string) ($body['phone'] ?? ($_GET['phone'] ?? ''));
    if ($phone === '') {
        mt_error('Missing phone', 400);
    }
    $pdo->prepare('DELETE FROM blocked_phones WHERE phone = :phone')->execute(['phone' => $phone]);
    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
