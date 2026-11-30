<?php
declare(strict_types=1);

/**
 * @return array{subtotal: float, delivery: float, total: float, isFree: bool}
 */
function mt_calc_totals(float $subtotal, float $zoneFee, float $freeThreshold): array
{
    $isFree = $subtotal <= 0.0 || $subtotal >= $freeThreshold;
    $delivery = $isFree ? 0.0 : $zoneFee;
    $total = $subtotal + $delivery;

    return [
        'subtotal' => round($subtotal, 2),
        'delivery' => round($delivery, 2),
        'total' => round($total, 2),
        'isFree' => $isFree,
    ];
}

function mt_setting(PDO $pdo, string $key, ?string $default = null): ?string
{
    $stmt = $pdo->prepare('SELECT `value` FROM settings WHERE `key` = :key');
    $stmt->execute(['key' => $key]);
    $value = $stmt->fetchColumn();
    return $value === false ? $default : (string) $value;
}
