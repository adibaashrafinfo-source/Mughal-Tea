<?php
declare(strict_types=1);

require_once __DIR__ . '/../../config.php';

mt_require_admin();
$pdo = mt_db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

const MT_STEADFAST = 'steadfast';

if ($method === 'GET') {
    $stmt = $pdo->prepare('SELECT api_key_enc, api_secret_enc, config_json FROM courier_providers WHERE code = :code');
    $stmt->execute(['code' => MT_STEADFAST]);
    $row = $stmt->fetch();
    if ($row === false) {
        mt_error('Not found', 404);
    }

    $config = $row['config_json'] !== null ? json_decode($row['config_json'], true) : [];
    if (!is_array($config)) {
        $config = [];
    }

    if (empty($config['webhookToken'])) {
        $config['webhookToken'] = bin2hex(random_bytes(16));
        $pdo->prepare('UPDATE courier_providers SET config_json = :config_json WHERE code = :code')
            ->execute(['config_json' => json_encode($config, JSON_UNESCAPED_UNICODE), 'code' => MT_STEADFAST]);
    }

    $webhookPath = '/api/courier/webhook.php?token=' . $config['webhookToken'];

    mt_json([
        'ok' => true,
        'config' => [
            'apiKeyMasked' => mt_mask_secret(mt_decrypt($row['api_key_enc'])),
            'apiSecretMasked' => mt_mask_secret(mt_decrypt($row['api_secret_enc'])),
            'webhookPath' => $webhookPath,
            'pickupAddress' => $config['pickupAddress'] ?? '',
            'autoSend' => $config['autoSend'] ?? true,
            'collectCod' => $config['collectCod'] ?? true,
            'trackingSms' => $config['trackingSms'] ?? true,
        ],
    ]);
}

if ($method === 'POST') {
    mt_require_csrf();
    $body = mt_body();

    $stmt = $pdo->prepare('SELECT config_json FROM courier_providers WHERE code = :code');
    $stmt->execute(['code' => MT_STEADFAST]);
    $existing = $stmt->fetchColumn();
    $config = $existing !== false && $existing !== null ? json_decode((string) $existing, true) : [];
    if (!is_array($config)) {
        $config = [];
    }

    if (array_key_exists('pickupAddress', $body)) {
        $config['pickupAddress'] = (string) $body['pickupAddress'];
    }
    foreach (['autoSend', 'collectCod', 'trackingSms'] as $key) {
        if (array_key_exists($key, $body)) {
            $config[$key] = (bool) $body[$key];
        }
    }

    $fields = ['config_json = :config_json'];
    $params = ['code' => MT_STEADFAST, 'config_json' => json_encode($config, JSON_UNESCAPED_UNICODE)];

    if (!empty($body['apiKey'])) {
        $fields[] = 'api_key_enc = :api_key_enc';
        $params['api_key_enc'] = mt_encrypt((string) $body['apiKey']);
    }
    if (!empty($body['apiSecret'])) {
        $fields[] = 'api_secret_enc = :api_secret_enc';
        $params['api_secret_enc'] = mt_encrypt((string) $body['apiSecret']);
    }

    $pdo->prepare('UPDATE courier_providers SET ' . implode(', ', $fields) . ' WHERE code = :code')->execute($params);

    mt_json(['ok' => true]);
}

mt_error('Method not allowed', 405);
