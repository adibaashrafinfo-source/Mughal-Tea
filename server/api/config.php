<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Dhaka');

require_once __DIR__ . '/lib/env.php';

// Expected layout on cPanel: public_html/api/config.php, private/.env one level
// above public_html (outside the web root). Falls back to a local .env next to
// this file for `php -S localhost:8080 -t server` during development.
mt_load_env(__DIR__ . '/../../private/.env');
mt_load_env(__DIR__ . '/../.env');

// Default matches the .env search above: repo-root/private/logs, i.e. outside
// public_html in production. Override with LOG_DIR for local dev (see .env.example).
$logDir = mt_env('LOG_DIR', __DIR__ . '/../../private/logs');
if (!is_dir($logDir)) {
    @mkdir($logDir, 0750, true);
}

ini_set('display_errors', '0');
ini_set('log_errors', '1');
ini_set('error_log', rtrim($logDir, '/') . '/php-error.log');
error_reporting(E_ALL);

set_exception_handler(function (Throwable $e): void {
    error_log('[unhandled] ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Internal server error']);
    exit;
});

require_once __DIR__ . '/lib/http.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/validate.php';
require_once __DIR__ . '/lib/money.php';
require_once __DIR__ . '/lib/ratelimit.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/useragent.php';
require_once __DIR__ . '/lib/crypto.php';
require_once __DIR__ . '/lib/steadfast.php';

mt_cors();
