<?php

declare(strict_types=1);

namespace App\Concerns;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Support\Facades\Storage;

trait InteractsWithGalleryMedia
{
    /**
     * Get the public URL for this gallery item (image, uploaded video, or external video link).
     *
     * @return Attribute<string, never>
     */
    protected function url(): Attribute
    {
        return Attribute::get(function (): string {
            if (($this->media_type ?? 'image') === 'video_link' && is_string($this->external_url) && $this->external_url !== '') {
                return $this->external_url;
            }

            if ($this->path === null || $this->path === '') {
                return '';
            }

            if ($this->disk === 'asset') {
                return asset($this->path);
            }

            return Storage::disk($this->disk)->url($this->path);
        });
    }

    /**
     * Get the public thumbnail URL for a video gallery item, if assigned.
     *
     * @return Attribute<string|null, never>
     */
    protected function thumbnailUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if ($this->thumbnail_path === null || $this->thumbnail_path === '') {
                return null;
            }

            $disk = $this->thumbnail_disk ?? 'public';

            if ($disk === 'asset') {
                return asset($this->thumbnail_path);
            }

            return Storage::disk($disk)->url($this->thumbnail_path);
        });
    }
}
