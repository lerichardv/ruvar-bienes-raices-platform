<?php

declare(strict_types=1);

namespace App\Models;

use App\Concerns\InteractsWithGalleryMedia;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $property_id
 * @property string $disk
 * @property string $media_type
 * @property string|null $path
 * @property string|null $external_url
 * @property string|null $thumbnail_disk
 * @property string|null $thumbnail_path
 * @property string|null $original_name
 * @property int $sort_order
 * @property bool $is_cover
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string $url
 * @property-read string|null $thumbnail_url
 */
class PropertyImage extends Model
{
    use InteractsWithGalleryMedia;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'property_id',
        'disk',
        'media_type',
        'path',
        'external_url',
        'thumbnail_disk',
        'thumbnail_path',
        'original_name',
        'sort_order',
        'is_cover',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_cover' => 'boolean',
        ];
    }

    /**
     * Get the parent property.
     *
     * @return BelongsTo<Property, $this>
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }
}
