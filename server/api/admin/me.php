<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('GET');

$admin = mt_current_admin();
if ($admin === null) {
    mt_json(['ok' => true, 'admin' => null]);
}

mt_json(['ok' => true, 'admin' => $admin, 'csrfToken' => mt_csrf_token()]);
