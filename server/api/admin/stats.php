<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();

$today = (int) $pdo->query("SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURDATE()")->fetchColumn();
$week = (int) $pdo->query('SELECT COUNT(*) FROM orders WHERE created_at >= (NOW() - INTERVAL 7 DAY)')->fetchColumn();
$pending = (int) $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'pending'")->fetchColumn();
$revenueWeek = (float) $pdo->query(
    "SELECT COALESCE(SUM(total), 0) FROM orders WHERE created_at >= (NOW() - INTERVAL 7 DAY) AND status NOT IN ('cancelled', 'returned')"
)->fetchColumn();

mt_json([
    'ok' => true,
    'todayOrders' => $today,
    'weekOrders' => $week,
    'pendingOrders' => $pending,
    'weekRevenue' => $revenueWeek,
]);
