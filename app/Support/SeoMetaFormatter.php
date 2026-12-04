<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Str;

final class SeoMetaFormatter
{
    /**
     * Resolve a stored image URL to an absolute public URL suitable for Open Graph tags.
     */
    public static function absoluteImageUrl(?string $imageUrl): ?string
    {
        if ($imageUrl === null || trim($imageUrl) === '') {
            return null;
        }

        if (str_starts_with($imageUrl, 'http://') || str_starts_with($imageUrl, 'https://')) {
            return $imageUrl;
        }

        return url($imageUrl);
    }

    /**
     * Build a sanitized plain-text meta description capped at the given length.
     */
    public static function description(?string $rawDescription, string $fallback, int $limit = 160): string
    {
        $stripped = trim(strip_tags((string) ($rawDescription ?? '')));
        $clean = (string) preg_replace('/\s+/', ' ', $stripped);

        if ($clean !== '') {
            return Str::limit($clean, $limit);
        }

        return Str::limit($fallback, $limit);
    }
}
