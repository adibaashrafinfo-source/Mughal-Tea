<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';

mt_require_method('POST');
mt_require_admin();
mt_require_csrf();

if (!isset($_FILES['file'])) {
    mt_error('No file uploaded', 400);
}

$file = $_FILES['file'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    mt_error('Upload failed', 400);
}

$maxBytes = 2 * 1024 * 1024;
if ($file['size'] > $maxBytes) {
    mt_error('File too large (max 2MB)', 422);
}

$mime = mime_content_type($file['tmp_name']);
$allowed = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
];

if (!isset($allowed[$mime])) {
    mt_error('Only JPG, PNG or WebP images are allowed', 422);
}

$ext = $allowed[$mime];
$image = match ($mime) {
    'image/jpeg' => imagecreatefromjpeg($file['tmp_name']),
    'image/png' => imagecreatefrompng($file['tmp_name']),
    'image/webp' => imagecreatefromwebp($file['tmp_name']),
    default => false,
};

if ($image === false) {
    mt_error('Could not read image', 422);
}

$uploadsDir = mt_env('UPLOADS_DIR', __DIR__ . '/../../uploads');
if (!is_dir($uploadsDir)) {
    @mkdir($uploadsDir, 0750, true);
}

$filename = bin2hex(random_bytes(16)) . '.' . $ext;
$destination = rtrim($uploadsDir, '/') . '/' . $filename;

$saved = match ($ext) {
    'jpg' => imagejpeg($image, $destination, 85),
    'png' => imagepng($image, $destination, 6),
    'webp' => imagewebp($image, $destination, 85),
    default => false,
};

imagedestroy($image);

if (!$saved) {
    mt_error('Could not save image', 500);
}

mt_json(['ok' => true, 'url' => '/uploads/' . $filename]);
