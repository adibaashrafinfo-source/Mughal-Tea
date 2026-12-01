<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();

$status = isset($_GET['status']) ? (string) $_GET['status'] : '';
$search = isset($_GET['search']) ? trim((string) $_GET['search']) : '';
$dateFrom = isset($_GET['dateFrom']) ? (string) $_GET['dateFrom'] : '';
$dateTo = isset($_GET['dateTo']) ? (string) $_GET['dateTo'] : '';
$page = max(1, (int) ($_GET['page'] ?? 1));
$perPage = min(100, max(1, (int) ($_GET['perPage'] ?? 25)));

$where = [];
$params = [];

if ($status !== '' && in_array($status, ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'], true)) {
    $where[] = 'status = :status';
    $params['status'] = $status;
}
if ($search !== '') {
    $where[] = '(phone LIKE :search OR order_no LIKE :search OR customer_name LIKE :search)';
    $params['search'] = "%{$search}%";
}
if ($dateFrom !== '') {
    $where[] = 'created_at >= :date_from';
    $params['date_from'] = $dateFrom . ' 00:00:00';
}
if ($dateTo !== '') {
    $where[] = 'created_at <= :date_to';
    $params['date_to'] = $dateTo . ' 23:59:59';
}

$whereSql = count($where) > 0 ? 'WHERE ' . implode(' AND ', $where) : '';

$countStmt = $pdo->prepare("SELECT COUNT(*) FROM orders {$whereSql}");
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$offset = ($page - 1) * $perPage;
$listStmt = $pdo->prepare(
    "SELECT id, order_no, customer_name, phone, district, total, payment_method, payment_status, status, courier_ref, created_at
     FROM orders {$whereSql} ORDER BY created_at DESC LIMIT :limit OFFSET :offset"
);
foreach ($params as $key => $value) {
    $listStmt->bindValue(":{$key}", $value);
}
$listStmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
$listStmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$listStmt->execute();
$orders = $listStmt->fetchAll();

$orderIds = array_column($orders, 'id');
$itemsByOrder = [];
if (count($orderIds) > 0) {
    $placeholders = implode(',', array_fill(0, count($orderIds), '?'));
    $itemsStmt = $pdo->prepare(
        "SELECT order_id, product_name, size_grams, qty FROM order_items WHERE order_id IN ({$placeholders}) ORDER BY id ASC"
    );
    $itemsStmt->execute($orderIds);
    foreach ($itemsStmt->fetchAll() as $item) {
        $itemsByOrder[$item['order_id']][] = "{$item['product_name']} {$item['size_grams']}g ×{$item['qty']}";
    }
}

foreach ($orders as &$order) {
    $order['items_summary'] = implode(' · ', $itemsByOrder[$order['id']] ?? []);
}
unset($order);

mt_json([
    'ok' => true,
    'orders' => $orders,
    'page' => $page,
    'perPage' => $perPage,
    'total' => $total,
]);
