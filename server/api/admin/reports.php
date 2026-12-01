<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$period = (string) ($_GET['period'] ?? '7d');
if (!in_array($period, ['7d', '30d', 'year'], true)) {
    $period = '7d';
}

$days = $period === '7d' ? 7 : ($period === '30d' ? 30 : 365);

$pdo = mt_db();

$stmt = $pdo->prepare(
    "SELECT COALESCE(SUM(total), 0) FROM orders WHERE created_at >= (CURDATE() - INTERVAL :days DAY) AND status NOT IN ('cancelled', 'returned')"
);
$stmt->execute(['days' => $days]);
$currentRevenue = (float) $stmt->fetchColumn();

$stmt = $pdo->prepare(
    "SELECT COALESCE(SUM(total), 0) FROM orders WHERE created_at >= (CURDATE() - INTERVAL :d2 DAY) AND created_at < (CURDATE() - INTERVAL :days DAY) AND status NOT IN ('cancelled', 'returned')"
);
$stmt->execute(['d2' => $days * 2, 'days' => $days]);
$previousRevenue = (float) $stmt->fetchColumn();

$stmt = $pdo->prepare('SELECT COUNT(*) FROM orders WHERE created_at >= (CURDATE() - INTERVAL :days DAY)');
$stmt->execute(['days' => $days]);
$totalOrders = (int) $stmt->fetchColumn();

$stmt = $pdo->prepare("SELECT COUNT(*) FROM orders WHERE created_at >= (CURDATE() - INTERVAL :days DAY) AND status = 'delivered'");
$stmt->execute(['days' => $days]);
$deliveredOrders = (int) $stmt->fetchColumn();

$stmt = $pdo->prepare("SELECT COUNT(*) FROM orders WHERE created_at >= (CURDATE() - INTERVAL :days DAY) AND status IN ('cancelled', 'returned')");
$stmt->execute(['days' => $days]);
$lostOrders = (int) $stmt->fetchColumn();

$aov = $totalOrders > 0 ? $currentRevenue / max(1, $totalOrders - $lostOrders) : 0;
$deliverySuccessBase = $deliveredOrders + $lostOrders;
$deliverySuccessPct = $deliverySuccessBase > 0 ? round(($deliveredOrders / $deliverySuccessBase) * 100, 1) : null;
$revenueChangePct = $previousRevenue > 0 ? round((($currentRevenue - $previousRevenue) / $previousRevenue) * 100, 1) : null;

// Bars: daily for 7d, weekly buckets for 30d, monthly buckets for year.
$bars = [];
if ($period === '7d') {
    $rows = $pdo->query(
        "SELECT DATE(created_at) AS d, COALESCE(SUM(total), 0) AS total
         FROM orders WHERE created_at >= (CURDATE() - INTERVAL 6 DAY) AND status NOT IN ('cancelled', 'returned')
         GROUP BY DATE(created_at)"
    )->fetchAll(PDO::FETCH_KEY_PAIR);
    for ($i = 6; $i >= 0; $i--) {
        $d = new DateTimeImmutable("-{$i} day");
        $key = $d->format('Y-m-d');
        $bars[] = ['label' => $d->format('d M'), 'value' => (float) ($rows[$key] ?? 0)];
    }
} elseif ($period === '30d') {
    for ($i = 4; $i >= 0; $i--) {
        $end = new DateTimeImmutable('-' . ($i * 7) . ' day');
        $start = $end->modify('-6 day');
        $stmt = $pdo->prepare(
            "SELECT COALESCE(SUM(total), 0) FROM orders WHERE DATE(created_at) BETWEEN :start AND :end AND status NOT IN ('cancelled', 'returned')"
        );
        $stmt->execute(['start' => $start->format('Y-m-d'), 'end' => $end->format('Y-m-d')]);
        $bars[] = ['label' => $start->format('d M'), 'value' => (float) $stmt->fetchColumn()];
    }
} else {
    for ($i = 11; $i >= 0; $i--) {
        $month = new DateTimeImmutable("first day of -{$i} month");
        $stmt = $pdo->prepare(
            "SELECT COALESCE(SUM(total), 0) FROM orders WHERE DATE_FORMAT(created_at, '%Y-%m') = :ym AND status NOT IN ('cancelled', 'returned')"
        );
        $stmt->execute(['ym' => $month->format('Y-m')]);
        $bars[] = ['label' => $month->format('M'), 'value' => (float) $stmt->fetchColumn()];
    }
}

$topProducts = $pdo->prepare(
    "SELECT p.name AS product_name, COALESCE(SUM(oi.line_total), 0) AS revenue, COALESCE(SUM(oi.qty), 0) AS packs
     FROM products p
     LEFT JOIN product_variants pv ON pv.product_id = p.id
     LEFT JOIN order_items oi ON oi.variant_id = pv.id
     LEFT JOIN orders o ON o.id = oi.order_id AND o.created_at >= (CURDATE() - INTERVAL :days DAY) AND o.status NOT IN ('cancelled', 'returned')
     WHERE p.is_active = 1
     GROUP BY p.id, p.name
     ORDER BY revenue DESC"
);
$topProducts->execute(['days' => $days]);
$topProductsRows = $topProducts->fetchAll();

$zoneBreakdown = $pdo->prepare(
    "SELECT z.label_bn AS zone_label, COUNT(*) AS n
     FROM orders o JOIN delivery_zones z ON z.id = o.zone_id
     WHERE o.created_at >= (CURDATE() - INTERVAL :days DAY)
     GROUP BY z.id, z.label_bn
     ORDER BY n DESC"
);
$zoneBreakdown->execute(['days' => $days]);
$zoneRows = $zoneBreakdown->fetchAll();

$paymentBreakdown = $pdo->prepare(
    "SELECT payment_method, COUNT(*) AS n FROM orders WHERE created_at >= (CURDATE() - INTERVAL :days DAY) GROUP BY payment_method ORDER BY n DESC"
);
$paymentBreakdown->execute(['days' => $days]);
$paymentRows = $paymentBreakdown->fetchAll();
$paymentTotal = array_sum(array_column($paymentRows, 'n')) ?: 1;

$summaryDays = min($days, 14);
$dailySummary = $pdo->query(
    "SELECT DATE(created_at) AS d, COUNT(*) AS orders_count,
            COALESCE(SUM(CASE WHEN status NOT IN ('cancelled','returned') THEN total ELSE 0 END), 0) AS sales,
            SUM(status = 'delivered') AS delivered
     FROM orders
     WHERE created_at >= (CURDATE() - INTERVAL " . $summaryDays . " DAY)
     GROUP BY DATE(created_at)
     ORDER BY d DESC"
)->fetchAll();

$zoneTotal = array_sum(array_column($zoneRows, 'n')) ?: 1;

mt_json([
    'ok' => true,
    'period' => $period,
    'kpis' => [
        'revenue' => $currentRevenue,
        'revenueChangePct' => $revenueChangePct,
        'orders' => $totalOrders,
        'deliveredOrders' => $deliveredOrders,
        'aov' => round($aov),
        'deliverySuccessPct' => $deliverySuccessPct,
    ],
    'bars' => $bars,
    'topProducts' => array_map(static function (array $r): array {
        return ['productName' => $r['product_name'], 'revenue' => (float) $r['revenue'], 'packs' => (int) $r['packs']];
    }, $topProductsRows),
    'zoneBreakdown' => array_map(static function (array $r) use ($zoneTotal): array {
        return ['label' => $r['zone_label'], 'pct' => round(((int) $r['n'] / $zoneTotal) * 100)];
    }, $zoneRows),
    'paymentBreakdown' => array_map(static function (array $r) use ($paymentTotal): array {
        return ['method' => $r['payment_method'], 'pct' => round(((int) $r['n'] / $paymentTotal) * 100)];
    }, $paymentRows),
    'dailySummary' => array_map(static function (array $r): array {
        return [
            'date' => $r['d'],
            'orders' => (int) $r['orders_count'],
            'sales' => (float) $r['sales'],
            'delivered' => (int) $r['delivered'],
        ];
    }, $dailySummary),
]);
