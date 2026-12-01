<?php
declare(strict_types=1);

/** Best-effort "Browser · OS" label for the Profile screen's session list — not device fingerprinting. */
function mt_parse_device_label(string $userAgent): string
{
    $browser = 'Unknown browser';
    if (stripos($userAgent, 'Edg/') !== false) {
        $browser = 'Edge';
    } elseif (stripos($userAgent, 'Chrome/') !== false) {
        $browser = 'Chrome';
    } elseif (stripos($userAgent, 'Safari/') !== false && stripos($userAgent, 'Chrome') === false) {
        $browser = 'Safari';
    } elseif (stripos($userAgent, 'Firefox/') !== false) {
        $browser = 'Firefox';
    }

    $os = 'Unknown OS';
    if (stripos($userAgent, 'iPhone') !== false || stripos($userAgent, 'iPad') !== false) {
        $os = 'iOS';
    } elseif (stripos($userAgent, 'Android') !== false) {
        $os = 'Android';
    } elseif (stripos($userAgent, 'Windows') !== false) {
        $os = 'Windows';
    } elseif (stripos($userAgent, 'Mac OS X') !== false) {
        $os = 'macOS';
    } elseif (stripos($userAgent, 'Linux') !== false) {
        $os = 'Linux';
    }

    return "{$browser} · {$os}";
}
