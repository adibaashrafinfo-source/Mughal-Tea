<?php
declare(strict_types=1);

// CLI only — blocked from the web via .htaccess in this directory.
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('CLI only');
}

require_once __DIR__ . '/../config.php';

$contentPath = __DIR__ . '/../../../data/content.json';
if (!is_file($contentPath)) {
    fwrite(STDERR, "content.json not found at {$contentPath}\n");
    exit(1);
}

$content = json_decode((string) file_get_contents($contentPath), true);
if (!is_array($content) || !isset($content['products'])) {
    fwrite(STDERR, "content.json is missing a products array\n");
    exit(1);
}

$pdo = mt_db();
$pdo->beginTransaction();

try {
    $productStmt = $pdo->prepare(
        'INSERT INTO products
            (slug, name, category, subtitle_bn, subtitle_en, badge_bn, badge_en, headline_bn, headline_en,
             tagline_bn, tagline_en, intro_bn, intro_en, features_json, benefits_json, specs_json, image_url,
             theme_json, sort_order, is_active)
         VALUES
            (:slug, :name, :category, :subtitle_bn, :subtitle_en, :badge_bn, :badge_en, :headline_bn, :headline_en,
             :tagline_bn, :tagline_en, :intro_bn, :intro_en, :features_json, :benefits_json, :specs_json, :image_url,
             :theme_json, :sort_order, 1)
         ON DUPLICATE KEY UPDATE
            name = VALUES(name), category = VALUES(category),
            subtitle_bn = VALUES(subtitle_bn), subtitle_en = VALUES(subtitle_en),
            badge_bn = VALUES(badge_bn), badge_en = VALUES(badge_en),
            headline_bn = VALUES(headline_bn), headline_en = VALUES(headline_en),
            tagline_bn = VALUES(tagline_bn), tagline_en = VALUES(tagline_en),
            intro_bn = VALUES(intro_bn), intro_en = VALUES(intro_en),
            features_json = VALUES(features_json), benefits_json = VALUES(benefits_json),
            specs_json = VALUES(specs_json), image_url = VALUES(image_url),
            theme_json = VALUES(theme_json), sort_order = VALUES(sort_order)'
    );

    $variantStmt = $pdo->prepare(
        'INSERT INTO product_variants (product_id, size_grams, price, is_active)
         VALUES (:product_id, :size_grams, :price, 1)
         ON DUPLICATE KEY UPDATE price = VALUES(price), is_active = 1'
    );

    $count = 0;
    foreach ($content['products'] as $p) {
        $intro = $p['intro'] ?? [];
        $introBn = implode("\n\n", array_map(static fn($i) => $i['bn'] ?? '', $intro));
        $introEn = implode("\n\n", array_map(static fn($i) => $i['en'] ?? '', $intro));

        $productStmt->execute([
            'slug' => $p['slug'],
            'name' => $p['name'],
            'category' => $p['category'],
            'subtitle_bn' => $p['subtitle']['bn'] ?? '',
            'subtitle_en' => $p['subtitle']['en'] ?? '',
            'badge_bn' => $p['badge']['bn'] ?? null,
            'badge_en' => $p['badge']['en'] ?? null,
            'headline_bn' => $p['headline']['bn'] ?? '',
            'headline_en' => $p['headline']['en'] ?? '',
            'tagline_bn' => $p['tagline']['bn'] ?? null,
            'tagline_en' => $p['tagline']['en'] ?? null,
            'intro_bn' => $introBn ?: null,
            'intro_en' => $introEn ?: null,
            'features_json' => json_encode($p['features'] ?? [], JSON_UNESCAPED_UNICODE),
            'benefits_json' => json_encode($p['benefits'] ?? [], JSON_UNESCAPED_UNICODE),
            'specs_json' => json_encode($p['specs'] ?? [], JSON_UNESCAPED_UNICODE),
            'image_url' => $p['image'],
            'theme_json' => json_encode($p['theme'] ?? [], JSON_UNESCAPED_UNICODE),
            'sort_order' => $p['sort'] ?? 0,
        ]);

        $productId = (int) $pdo->lastInsertId();
        if ($productId === 0) {
            $idStmt = $pdo->prepare('SELECT id FROM products WHERE slug = :slug');
            $idStmt->execute(['slug' => $p['slug']]);
            $productId = (int) $idStmt->fetchColumn();
        }

        foreach (($p['prices'] ?? []) as $size => $price) {
            $variantStmt->execute([
                'product_id' => $productId,
                'size_grams' => (int) $size,
                'price' => (float) $price,
            ]);
        }

        $count++;
        echo "Seeded {$p['slug']} (product #{$productId})\n";
    }

    $pdo->commit();
    echo "Done — {$count} products seeded from data/content.json.\n";
} catch (Throwable $e) {
    $pdo->rollBack();
    fwrite(STDERR, 'Seed failed: ' . $e->getMessage() . "\n");
    exit(1);
}
