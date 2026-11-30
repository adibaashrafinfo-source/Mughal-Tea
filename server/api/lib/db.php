<?php
declare(strict_types=1);

function mt_db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $host = mt_env('DB_HOST', '127.0.0.1');
    $port = mt_env('DB_PORT', '3306');
    $name = mt_env('DB_NAME', '');
    $user = mt_env('DB_USER', '');
    $pass = mt_env('DB_PASS', '');

    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";

    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}
