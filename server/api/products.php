<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

mt_require_method('GET');

$pdo = mt_db();
$slug = isset($_GET['slug']) ? (string) $_GET['slug'] : null;

$sql = 'SELECT * FROM products WHERE is_active = 1';
if ($slug !== null) {
    $sql .= ' AND slug = :slug';
}
$sql .= ' ORDER BY sort_order ASC';

$stmt = $pdo->prepare($sql);
if ($slug !== null) {
    $stmt->bindValue(':slug', $slug);
}
$stmt->execute();
$rows = $stmt->fetchAll();

if (count($rows) === 0) {
    if ($slug !== null) {
        mt_error('Not found', 404);
    }
    mt_json(['ok' => true, 'products' => []]);
}

$productIds = array_map(static fn(array $r): int => (int) $r['id'], $rows);
$placeholders = implode(',', array_fill(0, count($productIds), '?'));
$variantStmt = $pdo->prepare(
    "SELECT * FROM product_variants WHERE product_id IN ({$placeholders}) AND is_active = 1 ORDER BY size_grams ASC"
);
$variantStmt->execute($productIds);
$variantsByProduct = [];
foreach ($variantStmt->fetchAll() as $v) {
    $variantsByProduct[(int) $v['product_id']][] = [
        'id' => (int) $v['id'],
        'sizeGrams' => (int) $v['size_grams'],
        'price' => (float) $v['price'],
        'inStock' => $v['stock_qty'] === null || (int) $v['stock_qty'] > 0,
    ];
}

$products = array_map(function (array $row) use ($variantsByProduct): array {
    return [
        'id' => (int) $row['id'],
        'slug' => $row['slug'],
        'name' => $row['name'],
        'category' => $row['category'],
        'subtitle' => ['bn' => $row['subtitle_bn'], 'en' => $row['subtitle_en']],
        'badge' => $row['badge_bn'] !== null ? ['bn' => $row['badge_bn'], 'en' => $row['badge_en']] : null,
        'headline' => ['bn' => $row['headline_bn'], 'en' => $row['headline_en']],
        'tagline' => $row['tagline_bn'] !== null ? ['bn' => $row['tagline_bn'], 'en' => $row['tagline_en']] : null,
        'intro' => $row['intro_bn'] !== null ? ['bn' => $row['intro_bn'], 'en' => $row['intro_en']] : null,
        'features' => json_decode((string) $row['features_json'], true) ?? [],
        'benefits' => json_decode((string) $row['benefits_json'], true) ?? [],
        'specs' => json_decode((string) $row['specs_json'], true) ?? [],
        'image' => $row['image_url'],
        'theme' => json_decode((string) $row['theme_json'], true) ?? [],
        'sortOrder' => (int) $row['sort_order'],
        'variants' => $variantsByProduct[(int) $row['id']] ?? [],
    ];
}, $rows);

if ($slug !== null) {
    mt_json(['ok' => true, 'product' => $products[0]]);
}

mt_json(['ok' => true, 'products' => $products]);
