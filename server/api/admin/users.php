<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();
$stmt = $pdo->query('SELECT id, email, name, role, last_login_at, created_at FROM admin_users ORDER BY created_at ASC');

mt_json(['ok' => true, 'users' => $stmt->fetchAll()]);
