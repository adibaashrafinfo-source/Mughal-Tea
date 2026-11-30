<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

mt_require_method('POST');

$pdo = mt_db();
$ip = mt_client_ip();

if (mt_order_rate_limited($pdo, $ip)) {
    mt_error('Too many orders from this IP, please try again later', 429);
}

$body = mt_body();
$locale = ($body['locale'] ?? 'bn') === 'en' ? 'en' : 'bn';

// Honeypot: a real visitor never fills this hidden field.
if (!empty($body['website'])) {
    mt_json(['ok' => true, 'orderNo' => 'MT-00-000000', 'total' => 0]);
}

$errors = [];
$name = (string) ($body['name'] ?? '');
$phone = (string) ($body['phone'] ?? '');
$district = (string) ($body['district'] ?? '');
$thana = (string) ($body['thana'] ?? '');
$address = (string) ($body['address'] ?? '');
$note = isset($body['note']) ? (string) $body['note'] : null;
$zoneId = (string) ($body['zoneId'] ?? '');
$paymentMethod = (string) ($body['paymentMethod'] ?? '');
$trxId = isset($body['trxId']) ? (string) $body['trxId'] : null;
$items = is_array($body['items'] ?? null) ? $body['items'] : [];

if (!mt_required($name)) {
    $errors['name'] = mt_validation_message('required', $locale);
}
if (!mt_required($phone)) {
    $errors['phone'] = mt_validation_message('required', $locale);
} elseif (!mt_valid_bd_phone($phone)) {
    $errors['phone'] = mt_validation_message('phone', $locale);
}
if (!mt_required($district)) {
    $errors['district'] = mt_validation_message('required', $locale);
}
if (!mt_required($thana)) {
    $errors['thana'] = mt_validation_message('required', $locale);
}
if (!mt_required($address)) {
    $errors['address'] = mt_validation_message('required', $locale);
}

$allowedPayments = ['cod', 'bkash', 'nagad', 'card'];
if (!in_array($paymentMethod, $allowedPayments, true)) {
    $errors['paymentMethod'] = mt_validation_message('required', $locale);
} elseif ($paymentMethod === 'card') {
    // Gateway integration is Phase 2 per SPEC §5.3 — not accepted yet.
    $errors['paymentMethod'] = $locale === 'bn' ? 'কার্ড পেমেন্ট শীঘ্রই আসছে' : 'Card payment is coming soon';
} elseif (in_array($paymentMethod, ['bkash', 'nagad'], true) && !mt_required($trxId)) {
    $errors['trxId'] = mt_validation_message('required', $locale);
}

if (count($items) === 0) {
    $errors['items'] = $locale === 'bn' ? 'কার্ট খালি' : 'Cart is empty';
}

if (count($errors) > 0) {
    mt_validation_error($errors);
}

$normalizedPhone = mt_normalize_bd_phone($phone);

if (mt_is_phone_blocked($pdo, $normalizedPhone)) {
    mt_error($locale === 'bn' ? 'এই নম্বর থেকে অর্ডার গ্রহণ করা যাচ্ছে না' : 'Orders from this number cannot be accepted', 403);
}

$zoneStmt = $pdo->prepare('SELECT * FROM delivery_zones WHERE id = :id AND is_active = 1');
$zoneStmt->execute(['id' => $zoneId]);
$zone = $zoneStmt->fetch();
if ($zone === false) {
    mt_validation_error(['zoneId' => $locale === 'bn' ? 'সঠিক ডেলিভারি এলাকা বাছাই করুন' : 'Please choose a valid delivery area']);
}

// Look up every variant's price from the DB — never trust client-sent prices.
$variantIds = array_map(static fn($item) => (int) ($item['variantId'] ?? 0), $items);
$variantIds = array_values(array_unique(array_filter($variantIds, static fn($id) => $id > 0)));
if (count($variantIds) === 0) {
    mt_validation_error(['items' => $locale === 'bn' ? 'কার্ট খালি' : 'Cart is empty']);
}

$placeholders = implode(',', array_fill(0, count($variantIds), '?'));
$variantStmt = $pdo->prepare(
    "SELECT v.*, p.name AS product_name FROM product_variants v
     JOIN products p ON p.id = v.product_id
     WHERE v.id IN ({$placeholders}) AND v.is_active = 1"
);
$variantStmt->execute($variantIds);
$variantsById = [];
foreach ($variantStmt->fetchAll() as $v) {
    $variantsById[(int) $v['id']] = $v;
}

$lineItems = [];
$subtotal = 0.0;
foreach ($items as $item) {
    $variantId = (int) ($item['variantId'] ?? 0);
    $qty = (int) ($item['qty'] ?? 0);
    if ($qty < 1 || !isset($variantsById[$variantId])) {
        mt_validation_error(['items' => $locale === 'bn' ? 'একটি আইটেম সঠিক নয়' : 'One of the items is invalid']);
    }
    $variant = $variantsById[$variantId];
    $unitPrice = (float) $variant['price'];
    $lineTotal = $unitPrice * $qty;
    $subtotal += $lineTotal;
    $lineItems[] = [
        'product_id' => (int) $variant['product_id'],
        'variant_id' => $variantId,
        'product_name' => $variant['product_name'],
        'size_grams' => (int) $variant['size_grams'],
        'unit_price' => $unitPrice,
        'qty' => $qty,
        'line_total' => $lineTotal,
    ];
}

$freeThreshold = (float) mt_setting($pdo, 'free_delivery_threshold', '1500');
$totals = mt_calc_totals($subtotal, (float) $zone['fee'], $freeThreshold);

$paymentStatus = $paymentMethod === 'cod' ? 'unpaid' : 'pending_verification';

$orderNo = null;
$pdo->beginTransaction();
try {
    for ($attempt = 0; $attempt < 5; $attempt++) {
        $candidate = mt_generate_order_no($pdo);
        try {
            $orderStmt = $pdo->prepare(
                'INSERT INTO orders
                    (order_no, customer_name, phone, district, thana, address, note, zone_id, subtotal, delivery_fee, total, payment_method, payment_trx_id, payment_status, locale, ip_address, user_agent)
                 VALUES
                    (:order_no, :customer_name, :phone, :district, :thana, :address, :note, :zone_id, :subtotal, :delivery_fee, :total, :payment_method, :payment_trx_id, :payment_status, :locale, :ip_address, :user_agent)'
            );
            $orderStmt->execute([
                'order_no' => $candidate,
                'customer_name' => $name,
                'phone' => $normalizedPhone,
                'district' => $district,
                'thana' => $thana,
                'address' => $address,
                'note' => $note,
                'zone_id' => $zone['id'],
                'subtotal' => $totals['subtotal'],
                'delivery_fee' => $totals['delivery'],
                'total' => $totals['total'],
                'payment_method' => $paymentMethod,
                'payment_trx_id' => $trxId,
                'payment_status' => $paymentStatus,
                'locale' => $locale,
                'ip_address' => $ip,
                'user_agent' => substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255),
            ]);
            $orderNo = $candidate;
            break;
        } catch (PDOException $e) {
            if ($e->getCode() === '23000' && $attempt < 4) {
                continue; // order_no collision, retry with a new one
            }
            throw $e;
        }
    }

    if ($orderNo === null) {
        throw new RuntimeException('Could not generate a unique order number');
    }

    $orderId = (int) $pdo->lastInsertId();

    $itemStmt = $pdo->prepare(
        'INSERT INTO order_items (order_id, product_id, variant_id, product_name, size_grams, unit_price, qty, line_total)
         VALUES (:order_id, :product_id, :variant_id, :product_name, :size_grams, :unit_price, :qty, :line_total)'
    );
    foreach ($lineItems as $line) {
        $itemStmt->execute([
            'order_id' => $orderId,
            'product_id' => $line['product_id'],
            'variant_id' => $line['variant_id'],
            'product_name' => $line['product_name'],
            'size_grams' => $line['size_grams'],
            'unit_price' => $line['unit_price'],
            'qty' => $line['qty'],
            'line_total' => $line['line_total'],
        ]);
    }

    $logStmt = $pdo->prepare('INSERT INTO order_status_log (order_id, status, note) VALUES (:order_id, :status, :note)');
    $logStmt->execute(['order_id' => $orderId, 'status' => 'pending', 'note' => null]);

    mt_record_order_attempt($pdo, $ip);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    error_log('[orders.php] ' . $e->getMessage());
    mt_error('Could not place order, please try again', 500);
}

mt_json(['ok' => true, 'orderNo' => $orderNo, 'total' => $totals['total']], 201);

function mt_generate_order_no(PDO $pdo): string
{
    $prefix = mt_setting($pdo, 'order_prefix', 'MT') ?: 'MT';
    $yy = date('y');
    $n = random_int(100000, 999999);
    return "{$prefix}-{$yy}-{$n}";
}
