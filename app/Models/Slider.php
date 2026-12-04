<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\SliderFactory;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property bool $autoplay
 * @property int $autoplay_interval_ms
 * @property bool $show_arrows
 * @property bool $show_indicators
 * @property bool $is_active
 * @property int|null $created_by
 * @property int|null $updated_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Slider extends Model
{
    /** @use HasFactory<SliderFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'slug',
        'description',
        'autoplay',
        'autoplay_interval_ms',
        'show_arrows',
        'show_indicators',
        'is_active',
        'created_by',
        'updated_by',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'autoplay' => 'boolean',
            'autoplay_interval_ms' => 'integer',
            'show_arrows' => 'boolean',
            'show_indicators' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the slides belonging to this slider ordered by sort order.
     *
     * @return HasMany<Slide, $this>
     */
    public function slides(): HasMany
    {
        return $this->hasMany(Slide::class)
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /**
     * Get the user who created the slider.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the user who last updated the slider.
     *
     * @return BelongsTo<User, $this>
     */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Scope to active sliders.
     *
     * @param  Builder<Slider>  $query
     * @return Builder<Slider>
     */
    #[Scope]
    protected function active(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }
}
