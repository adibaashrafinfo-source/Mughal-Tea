<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

mt_require_method('GET');

$pdo = mt_db();

$zoneStmt = $pdo->query('SELECT * FROM delivery_zones WHERE is_active = 1 ORDER BY sort_order ASC');
$zones = array_map(static fn(array $z): array => [
    'id' => $z['id'],
    'fee' => (float) $z['fee'],
    'label' => ['bn' => $z['label_bn'], 'en' => $z['label_en']],
], $zoneStmt->fetchAll());

$threshold = (float) (mt_setting($pdo, 'free_delivery_threshold', '1500'));
$bkash = mt_setting($pdo, 'bkash_number', '');
$nagad = mt_setting($pdo, 'nagad_number', '');
$hotline = mt_setting($pdo, 'hotline', '');
$whatsapp = mt_setting($pdo, 'whatsapp_number', '');

mt_json([
    'ok' => true,
    'zones' => $zones,
    'freeDeliveryThreshold' => $threshold,
    'payments' => [
        'bkash' => $bkash !== '' ? $bkash : null,
        'nagad' => $nagad !== '' ? $nagad : null,
    ],
    'hotline' => $hotline !== '' ? $hotline : null,
    'whatsapp' => $whatsapp !== '' ? $whatsapp : null,
]);
