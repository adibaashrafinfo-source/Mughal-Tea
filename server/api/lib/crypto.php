<?php
declare(strict_types=1);

/** AES-256-CBC at rest for courier API keys/secrets, keyed by APP_KEY (.env). IV is random per call, prepended to the ciphertext. */
function mt_encrypt(string $plaintext): string
{
    $key = hex2bin((string) mt_env('APP_KEY', ''));
    if ($key === false || strlen($key) !== 32) {
        throw new RuntimeException('APP_KEY must be set to 64 hex characters (32 bytes) in .env');
    }

    $iv = random_bytes(16);
    $cipher = openssl_encrypt($plaintext, 'aes-256-cbc', $key, OPENSSL_RAW_DATA, $iv);
    if ($cipher === false) {
        throw new RuntimeException('Encryption failed');
    }

    return base64_encode($iv . $cipher);
}

function mt_decrypt(?string $encoded): ?string
{
    if ($encoded === null || $encoded === '') {
        return null;
    }

    $key = hex2bin((string) mt_env('APP_KEY', ''));
    if ($key === false || strlen($key) !== 32) {
        return null;
    }

    $raw = base64_decode($encoded, true);
    if ($raw === false || strlen($raw) <= 16) {
        return null;
    }

    $iv = substr($raw, 0, 16);
    $cipher = substr($raw, 16);
    $plain = openssl_decrypt($cipher, 'aes-256-cbc', $key, OPENSSL_RAW_DATA, $iv);

    return $plain === false ? null : $plain;
}

/** Shows only the last 4 characters, e.g. "sf_live_••••••••••••3f9a". */
function mt_mask_secret(?string $plain): ?string
{
    if ($plain === null || $plain === '') {
        return null;
    }
    $len = strlen($plain);
    if ($len <= 4) {
        return str_repeat('•', $len);
    }

    return str_repeat('•', min(12, $len - 4)) . substr($plain, -4);
}
