<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

$admin = mt_require_admin();
$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $currentId = (int) ($_SESSION['admin_session_id'] ?? 0);
    $stmt = $pdo->prepare(
        'SELECT id, device_label, ip_address, created_at, revoked_at
         FROM admin_sessions WHERE admin_id = :admin_id ORDER BY created_at DESC LIMIT 20'
    );
    $stmt->execute(['admin_id' => $admin['id']]);

    $sessions = array_map(static function (array $row) use ($currentId): array {
        return [
            'id' => (int) $row['id'],
            'deviceLabel' => $row['device_label'],
            'ipAddress' => $row['ip_address'],
            'createdAt' => $row['created_at'],
            'revoked' => $row['revoked_at'] !== null,
            'isCurrent' => (int) $row['id'] === $currentId,
        ];
    }, $stmt->fetchAll());

    mt_json(['ok' => true, 'sessions' => $sessions]);
}

if ($method === 'POST' || $method === 'DELETE') {
    mt_require_csrf();
    $body = mt_body();
    $id = (int) ($body['id'] ?? 0);
    if ($id <= 0) {
        mt_error('Missing session id', 400);
    }

    $stmt = $pdo->prepare('UPDATE admin_sessions SET revoked_at = NOW() WHERE id = :id AND admin_id = :admin_id AND revoked_at IS NULL');
    $stmt->execute(['id' => $id, 'admin_id' => $admin['id']]);

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
