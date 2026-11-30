<?php
declare(strict_types=1);

function mt_order_rate_limited(PDO $pdo, string $ip, int $maxRequests = 5, int $windowMinutes = 10): bool
{
    $stmt = $pdo->prepare(
        'SELECT COUNT(*) FROM order_rate_limit WHERE ip_address = :ip AND created_at > (NOW() - INTERVAL :mins MINUTE)'
    );
    $stmt->bindValue(':ip', $ip);
    $stmt->bindValue(':mins', $windowMinutes, PDO::PARAM_INT);
    $stmt->execute();
    $count = (int) $stmt->fetchColumn();
    return $count >= $maxRequests;
}

function mt_record_order_attempt(PDO $pdo, string $ip): void
{
    $stmt = $pdo->prepare('INSERT INTO order_rate_limit (ip_address) VALUES (:ip)');
    $stmt->execute(['ip' => $ip]);
}

function mt_login_rate_limited(PDO $pdo, string $ip, int $maxAttempts = 8, int $windowMinutes = 15): bool
{
    $stmt = $pdo->prepare(
        'SELECT COUNT(*) FROM login_attempts WHERE ip_address = :ip AND created_at > (NOW() - INTERVAL :mins MINUTE)'
    );
    $stmt->bindValue(':ip', $ip);
    $stmt->bindValue(':mins', $windowMinutes, PDO::PARAM_INT);
    $stmt->execute();
    $count = (int) $stmt->fetchColumn();
    return $count >= $maxAttempts;
}

function mt_record_login_attempt(PDO $pdo, string $ip, ?string $email): void
{
    $stmt = $pdo->prepare('INSERT INTO login_attempts (ip_address, email) VALUES (:ip, :email)');
    $stmt->execute(['ip' => $ip, 'email' => $email]);
}

function mt_is_phone_blocked(PDO $pdo, string $phone): bool
{
    $stmt = $pdo->prepare('SELECT 1 FROM blocked_phones WHERE phone = :phone');
    $stmt->execute(['phone' => $phone]);
    return (bool) $stmt->fetchColumn();
}
