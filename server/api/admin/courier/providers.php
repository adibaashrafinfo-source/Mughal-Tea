<?php
declare(strict_types=1);

require_once __DIR__ . '/../../config.php';

mt_require_admin();
$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $rows = $pdo->query('SELECT code, name, is_enabled, api_key_enc FROM courier_providers ORDER BY code = "steadfast" DESC, code ASC')->fetchAll();

    mt_json([
        'ok' => true,
        'providers' => array_map(static function (array $r): array {
            return [
                'code' => $r['code'],
                'name' => $r['name'],
                'isEnabled' => (bool) $r['is_enabled'],
                'hasCredentials' => $r['api_key_enc'] !== null,
            ];
        }, $rows),
    ]);
}

if ($method === 'POST') {
    mt_require_csrf();
    $body = mt_body();
    $code = (string) ($body['code'] ?? '');
    if (!in_array($code, ['steadfast', 'pathao', 'redx'], true)) {
        mt_error('Unknown provider', 404);
    }

    if (array_key_exists('isEnabled', $body)) {
        $pdo->prepare('UPDATE courier_providers SET is_enabled = :on WHERE code = :code')
            ->execute(['on' => (bool) $body['isEnabled'] ? 1 : 0, 'code' => $code]);
    }

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
