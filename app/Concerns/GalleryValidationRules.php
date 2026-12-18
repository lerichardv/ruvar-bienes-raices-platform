<?php

declare(strict_types=1);

namespace App\Concerns;

use App\Models\ProjectImage;
use App\Models\PropertyImage;
use Closure;

trait GalleryValidationRules
{
    /**
     * Common validation rules for gallery images, videos (max 100 MB), external video links, and thumbnails.
     *
     * @return array<string, array<int, mixed>>
     */
    protected function galleryMediaRules(): array
    {
        return [
            'images' => ['nullable', 'array', 'max:20'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:51200'],
            'videos' => ['nullable', 'array', 'max:10'],
            'videos.*' => [
                'file',
                'mimetypes:video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg',
                'max:102400',
            ],
            'video_links' => ['nullable', 'array', 'max:10'],
            'video_links.*' => ['required', 'url', 'max:2048'],
            'video_thumbnails' => ['nullable', 'array', 'max:20'],
            'video_thumbnails.*' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:51200'],
            'image_order' => ['nullable', 'array', 'max:60'],
            'image_order.*' => ['string', 'max:60'],
            'cover_selection' => [
                'nullable',
                'string',
                'max:60',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! is_string($value) || $value === '') {
                        return;
                    }

                    $thumbnails = $this->file('video_thumbnails', []);
                    $hasUploadedThumb = is_array($thumbnails) && isset($thumbnails[$value]);

                    if (str_starts_with($value, 'video_upload:') || str_starts_with($value, 'video_link:')) {
                        if (! $hasUploadedThumb) {
                            $fail('Para marcar un video como portada principal, primero debes asignarle una miniatura.');
                        }

                        return;
                    }

                    if (str_starts_with($value, 'existing:')) {
                        $existingId = (int) substr($value, strlen('existing:'));
                        if ($existingId <= 0) {
                            return;
                        }

                        $existingItem = PropertyImage::find($existingId) ?? ProjectImage::find($existingId);
                        if (
                            $existingItem !== null
                            && ($existingItem->media_type ?? 'image') !== 'image'
                            && ($existingItem->thumbnail_path === null || $existingItem->thumbnail_path === '')
                            && ! $hasUploadedThumb
                        ) {
                            $fail('Para marcar un video como portada principal, primero debes asignarle una miniatura.');
                        }
                    }
                },
            ],
        ];
    }

    /**
     * Common Spanish validation messages for gallery media rules.
     *
     * @return array<string, string>
     */
    protected function galleryMediaMessages(): array
    {
        return [
            'images.*.image' => 'Cada archivo debe ser una imagen válida (JPG, PNG o WebP).',
            'images.*.max' => 'Cada imagen no debe superar los 50 MB.',
            'videos.*.file' => 'Cada video debe ser un archivo válido.',
            'videos.*.mimetypes' => 'Solo se permiten archivos de video (MP4, WebM, MOV, M4V u OGG).',
            'videos.*.max' => 'Cada video no debe superar los 100 MB.',
            'video_links.*.required' => 'Ingresa una URL válida para el video externo.',
            'video_links.*.url' => 'El enlace de video debe ser una URL válida (ej. https://...).',
            'video_thumbnails.*.image' => 'La miniatura del video debe ser una imagen válida (JPG, PNG o WebP).',
            'video_thumbnails.*.max' => 'La miniatura del video no debe superar los 50 MB.',
        ];
    }
}
