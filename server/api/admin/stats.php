<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();

$todayOrders = (int) $pdo->query("SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURDATE()")->fetchColumn();
$yesterdayOrders = (int) $pdo->query(
    "SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURDATE() - INTERVAL 1 DAY"
)->fetchColumn();

$todaySales = (float) $pdo->query(
    "SELECT COALESCE(SUM(total), 0) FROM orders WHERE DATE(created_at) = CURDATE() AND status NOT IN ('cancelled', 'returned')"
)->fetchColumn();
$yesterdaySales = (float) $pdo->query(
    "SELECT COALESCE(SUM(total), 0) FROM orders WHERE DATE(created_at) = CURDATE() - INTERVAL 1 DAY AND status NOT IN ('cancelled', 'returned')"
)->fetchColumn();

$pendingOrders = (int) $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'pending'")->fetchColumn();

function mt_pct_change(float $today, float $yesterday): ?float
{
    if ($yesterday <= 0) {
        return $today > 0 ? 100.0 : null;
    }
    return round((($today - $yesterday) / $yesterday) * 100, 1);
}

$lowStockCount = (int) $pdo->query(
    'SELECT COUNT(*) FROM product_variants WHERE is_active = 1 AND stock_qty IS NOT NULL AND stock_qty <= min_stock'
)->fetchColumn();

$lowStockItems = $pdo->query(
    "SELECT pv.id AS variant_id, p.name AS product_name, pv.size_grams, pv.stock_qty, pv.min_stock
     FROM product_variants pv
     JOIN products p ON p.id = pv.product_id
     WHERE pv.is_active = 1 AND pv.stock_qty IS NOT NULL AND pv.stock_qty <= pv.min_stock
     ORDER BY (pv.stock_qty / GREATEST(pv.min_stock, 1)) ASC
     LIMIT 5"
)->fetchAll();

$trendRows = $pdo->query(
    "SELECT DATE(created_at) AS d, COALESCE(SUM(total), 0) AS total
     FROM orders
     WHERE created_at >= (CURDATE() - INTERVAL 6 DAY) AND status NOT IN ('cancelled', 'returned')
     GROUP BY DATE(created_at)"
)->fetchAll(PDO::FETCH_KEY_PAIR);

$trend = [];
for ($i = 6; $i >= 0; $i--) {
    $date = new DateTimeImmutable("-{$i} day");
    $key = $date->format('Y-m-d');
    $trend[] = ['date' => $key, 'value' => (float) ($trendRows[$key] ?? 0)];
}

$recentOrders = $pdo->query(
    'SELECT order_no, customer_name, district, total, status, created_at
     FROM orders ORDER BY created_at DESC LIMIT 5'
)->fetchAll();

$productShare = $pdo->query(
    "SELECT p.name AS product_name, COALESCE(SUM(oi.line_total), 0) AS revenue
     FROM products p
     LEFT JOIN product_variants pv ON pv.product_id = p.id
     LEFT JOIN order_items oi ON oi.variant_id = pv.id
     LEFT JOIN orders o ON o.id = oi.order_id AND o.status NOT IN ('cancelled', 'returned')
     WHERE p.is_active = 1
     GROUP BY p.id, p.name
     ORDER BY p.sort_order ASC"
)->fetchAll();

$courier = $pdo->query(
    "SELECT
        SUM(status = 'in_transit') AS in_transit,
        SUM(status = 'delivered') AS delivered,
        SUM(status = 'returned') AS returned
     FROM courier_consignments"
)->fetch();

mt_json([
    'ok' => true,
    'today' => [
        'orders' => $todayOrders,
        'sales' => $todaySales,
        'ordersChangePct' => mt_pct_change((float) $todayOrders, (float) $yesterdayOrders),
        'salesChangePct' => mt_pct_change($todaySales, $yesterdaySales),
    ],
    'pendingOrders' => $pendingOrders,
    'lowStockCount' => $lowStockCount,
    'lowStockItems' => array_map(static function (array $row): array {
        return [
            'variantId' => (int) $row['variant_id'],
            'productName' => $row['product_name'],
            'sizeGrams' => (int) $row['size_grams'],
            'stockQty' => (int) $row['stock_qty'],
            'minStock' => (int) $row['min_stock'],
        ];
    }, $lowStockItems),
    'trend' => $trend,
    'recentOrders' => $recentOrders,
    'productShare' => array_map(static function (array $row): array {
        return ['productName' => $row['product_name'], 'revenue' => (float) $row['revenue']];
    }, $productShare),
    'courier' => [
        'inTransit' => (int) ($courier['in_transit'] ?? 0),
        'delivered' => (int) ($courier['delivered'] ?? 0),
        'returned' => (int) ($courier['returned'] ?? 0),
    ],
]);
