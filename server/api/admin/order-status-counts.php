<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');
mt_require_admin();

$pdo = mt_db();

$rows = $pdo->query('SELECT status, COUNT(*) AS n FROM orders GROUP BY status')->fetchAll();

$counts = ['pending' => 0, 'confirmed' => 0, 'shipped' => 0, 'delivered' => 0, 'cancelled' => 0, 'returned' => 0];
$total = 0;
foreach ($rows as $row) {
    $counts[$row['status']] = (int) $row['n'];
    $total += (int) $row['n'];
}

mt_json(['ok' => true, 'total' => $total, 'counts' => $counts]);
