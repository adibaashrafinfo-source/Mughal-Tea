<?php
declare(strict_types=1);

function mt_required(mixed $value): bool
{
    return is_string($value) && trim($value) !== '';
}

function mt_valid_bd_phone(string $value): bool
{
    return (bool) preg_match('/^(?:\+?88)?01[3-9]\d{8}$/', trim($value));
}

function mt_normalize_bd_phone(string $value): string
{
    $digits = preg_replace('/^\+?88/', '', trim($value));
    return $digits ?? trim($value);
}

/** Messages mirror data/content.json → checkout.validation, kept in sync by hand. */
function mt_validation_message(string $key, string $locale): string
{
    $messages = [
        'required' => ['bn' => 'এই তথ্যটি আবশ্যক', 'en' => 'This field is required'],
        'phone' => ['bn' => 'সঠিক মোবাইল নম্বর দিন (যেমন ০১৭XXXXXXXX)', 'en' => 'Enter a valid mobile number (e.g. 017XXXXXXXX)'],
    ];
    $locale = $locale === 'en' ? 'en' : 'bn';
    return $messages[$key][$locale] ?? $messages[$key]['en'] ?? $key;
}
