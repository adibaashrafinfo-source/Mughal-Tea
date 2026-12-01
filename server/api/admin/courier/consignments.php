<?php
declare(strict_types=1);

require_once __DIR__ . '/../../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();

$limit = min(50, max(1, (int) ($_GET['limit'] ?? 10)));

$stmt = $pdo->prepare(
    'SELECT c.id, c.tracking_code, c.status, c.cod_amount, c.created_at,
            o.order_no, o.payment_method, o.payment_status
     FROM courier_consignments c
     JOIN orders o ON o.id = c.order_id
     WHERE c.provider_code = "steadfast"
     ORDER BY c.created_at DESC
     LIMIT :limit'
);
$stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll();

$summary = $pdo->query(
    "SELECT
        SUM(status = 'in_transit') AS in_transit,
        SUM(status = 'delivered') AS delivered,
        SUM(status = 'returned') AS returned,
        SUM(status = 'pending') AS pending
     FROM courier_consignments WHERE provider_code = 'steadfast'"
)->fetch();

$deliveredCount = (int) ($summary['delivered'] ?? 0);
$returnedCount = (int) ($summary['returned'] ?? 0);
$successBase = $deliveredCount + $returnedCount;

mt_json([
    'ok' => true,
    'consignments' => array_map(static function (array $r): array {
        return [
            'id' => (int) $r['id'],
            'trackingCode' => $r['tracking_code'],
            'orderNo' => $r['order_no'],
            'status' => $r['status'],
            'codAmount' => (float) $r['cod_amount'],
            'paymentMethod' => $r['payment_method'],
            'paymentStatus' => $r['payment_status'],
            'createdAt' => $r['created_at'],
        ];
    }, $rows),
    'summary' => [
        'inTransit' => (int) ($summary['in_transit'] ?? 0),
        'delivered' => $deliveredCount,
        'returned' => $returnedCount,
        'pending' => (int) ($summary['pending'] ?? 0),
        'deliverySuccessPct' => $successBase > 0 ? round(($deliveredCount / $successBase) * 100) : null,
    ],
]);
