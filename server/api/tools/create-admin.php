<?php
declare(strict_types=1);

// Usage: php api/tools/create-admin.php you@example.com "Full Name" [owner|staff]
// Prompts for a password interactively — never pass it as an argument (shell history).

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('CLI only');
}

require_once __DIR__ . '/../config.php';

$email = $argv[1] ?? null;
$name = $argv[2] ?? null;
$role = $argv[3] ?? 'staff';

if ($email === null || $name === null) {
    fwrite(STDERR, "Usage: php api/tools/create-admin.php you@example.com \"Full Name\" [owner|staff]\n");
    exit(1);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Not a valid email: {$email}\n");
    exit(1);
}

if (!in_array($role, ['owner', 'staff'], true)) {
    fwrite(STDERR, "Role must be 'owner' or 'staff'\n");
    exit(1);
}

fwrite(STDOUT, 'Password: ');
system('stty -echo');
$password = trim((string) fgets(STDIN));
system('stty echo');
fwrite(STDOUT, "\n");

if (strlen($password) < 8) {
    fwrite(STDERR, "Password must be at least 8 characters\n");
    exit(1);
}

$pdo = mt_db();
$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare(
    'INSERT INTO admin_users (email, password_hash, name, role) VALUES (:email, :hash, :name, :role)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), name = VALUES(name), role = VALUES(role)'
);
$stmt->execute(['email' => $email, 'hash' => $hash, 'name' => $name, 'role' => $role]);

echo "Admin user ready: {$email} ({$role})\n";
