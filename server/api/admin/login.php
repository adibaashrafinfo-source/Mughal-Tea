<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('POST');

$pdo = mt_db();
$ip = mt_client_ip();

if (mt_login_rate_limited($pdo, $ip)) {
    mt_error('Too many login attempts, please try again later', 429);
}

$body = mt_body();
$email = trim((string) ($body['email'] ?? ''));
$password = (string) ($body['password'] ?? '');

mt_record_login_attempt($pdo, $ip, $email ?: null);

if ($email === '' || $password === '') {
    mt_validation_error(['email' => 'Email and password are required']);
}

$stmt = $pdo->prepare('SELECT * FROM admin_users WHERE email = :email');
$stmt->execute(['email' => $email]);
$user = $stmt->fetch();

if ($user === false || !password_verify($password, $user['password_hash'])) {
    mt_error('Invalid email or password', 401);
}

mt_login_admin($user);

$updateStmt = $pdo->prepare('UPDATE admin_users SET last_login_at = NOW() WHERE id = :id');
$updateStmt->execute(['id' => $user['id']]);

$deviceLabel = mt_parse_device_label($_SERVER['HTTP_USER_AGENT'] ?? '');
$sessionStmt = $pdo->prepare(
    'INSERT INTO admin_sessions (admin_id, device_label, ip_address) VALUES (:admin_id, :device_label, :ip)'
);
$sessionStmt->execute(['admin_id' => $user['id'], 'device_label' => $deviceLabel, 'ip' => $ip]);
mt_start_session();
$_SESSION['admin_session_id'] = (int) $pdo->lastInsertId();

mt_json([
    'ok' => true,
    'admin' => ['id' => (int) $user['id'], 'email' => $user['email'], 'name' => $user['name'], 'role' => $user['role']],
    'csrfToken' => mt_csrf_token(),
]);
