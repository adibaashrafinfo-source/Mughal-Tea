<?php
declare(strict_types=1);

function mt_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $secure = (mt_env('APP_ENV', 'production') === 'production');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'domain' => '',
        'secure' => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_name('mt_admin_session');
    session_start();
}

/** @return array{id:int,email:string,name:string,role:string}|null */
function mt_current_admin(): ?array
{
    mt_start_session();
    return $_SESSION['admin'] ?? null;
}

function mt_require_admin(): array
{
    $admin = mt_current_admin();
    if ($admin === null) {
        mt_error('Unauthorized', 401);
    }
    return $admin;
}

function mt_login_admin(array $admin): void
{
    mt_start_session();
    session_regenerate_id(true);
    $_SESSION['admin'] = [
        'id' => (int) $admin['id'],
        'email' => $admin['email'],
        'name' => $admin['name'],
        'role' => $admin['role'],
    ];
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function mt_logout_admin(): void
{
    mt_start_session();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
}

function mt_csrf_token(): string
{
    mt_start_session();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function mt_require_csrf(): void
{
    mt_start_session();
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf'] ?? '';
    if ($expected === '' || !hash_equals($expected, (string) $sent)) {
        mt_error('Invalid CSRF token', 403);
    }
}
