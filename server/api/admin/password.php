<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('POST');
$admin = mt_require_admin();
mt_require_csrf();

$body = mt_body();
$currentPassword = (string) ($body['currentPassword'] ?? '');
$newPassword = (string) ($body['newPassword'] ?? '');

if (strlen($newPassword) < 8) {
    mt_validation_error(['newPassword' => 'Password must be at least 8 characters']);
}

$pdo = mt_db();
$stmt = $pdo->prepare('SELECT password_hash FROM admin_users WHERE id = :id');
$stmt->execute(['id' => $admin['id']]);
$row = $stmt->fetch();

if ($row === false || !password_verify($currentPassword, $row['password_hash'])) {
    mt_error('Current password is incorrect', 401);
}

$hash = password_hash($newPassword, PASSWORD_DEFAULT);
$pdo->prepare('UPDATE admin_users SET password_hash = :hash WHERE id = :id')->execute(['hash' => $hash, 'id' => $admin['id']]);

mt_json(['ok' => true]);
