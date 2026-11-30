<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();

$status = isset($_GET['status']) ? (string) $_GET['status'] : '';
$dateFrom = isset($_GET['dateFrom']) ? (string) $_GET['dateFrom'] : '';
$dateTo = isset($_GET['dateTo']) ? (string) $_GET['dateTo'] : '';

$where = [];
$params = [];
if ($status !== '' && in_array($status, ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'], true)) {
    $where[] = 'status = :status';
    $params['status'] = $status;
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

$stmt = $pdo->prepare("SELECT * FROM orders {$whereSql} ORDER BY created_at DESC");
$stmt->execute($params);
$orders = $stmt->fetchAll();

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="orders-' . date('Y-m-d') . '.csv"');

$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM so Excel renders Bangla correctly
fputcsv($out, ['Order No', 'Name', 'Phone', 'District', 'Thana', 'Address', 'Zone', 'Subtotal', 'Delivery', 'Total', 'Payment Method', 'Payment Status', 'Status', 'Courier Ref', 'Created At']);

foreach ($orders as $o) {
    fputcsv($out, [
        $o['order_no'],
        $o['customer_name'],
        $o['phone'],
        $o['district'],
        $o['thana'],
        $o['address'],
        $o['zone_id'],
        $o['subtotal'],
        $o['delivery_fee'],
        $o['total'],
        $o['payment_method'],
        $o['payment_status'],
        $o['status'],
        $o['courier_ref'],
        $o['created_at'],
    ]);
}

fclose($out);
exit;
