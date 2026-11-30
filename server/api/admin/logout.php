<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('POST');
mt_require_admin();
mt_require_csrf();

mt_logout_admin();

mt_json(['ok' => true]);
