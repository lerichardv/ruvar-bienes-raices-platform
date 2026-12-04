<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\SlideActionType;
use Database\Factories\SlideFactory;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property int $slider_id
 * @property string|null $badge_text
 * @property string|null $badge_icon
 * @property string $title
 * @property string|null $description
 * @property string|null $button_label
 * @property SlideActionType $button_action_type
 * @property string|null $button_action
 * @property int|null $button_property_id
 * @property int|null $button_project_id
 * @property string|null $button_whatsapp_message
 * @property bool $open_in_new_tab
 * @property string $image_disk
 * @property string $image_path
 * @property string|null $original_name
 * @property int $sort_order
 * @property bool $is_active
 * @property int|null $created_by
 * @property int|null $updated_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string $image_url
 */
class Slide extends Model
{
    /** @use HasFactory<SlideFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'slider_id',
        'badge_text',
        'badge_icon',
        'title',
        'description',
        'button_label',
        'button_action_type',
        'button_action',
        'button_property_id',
        'button_project_id',
        'button_whatsapp_message',
        'open_in_new_tab',
        'image_disk',
        'image_path',
        'original_name',
        'sort_order',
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
            'button_action_type' => SlideActionType::class,
            'open_in_new_tab' => 'boolean',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the parent slider.
     *
     * @return BelongsTo<Slider, $this>
     */
    public function slider(): BelongsTo
    {
        return $this->belongsTo(Slider::class);
    }

    /**
     * Get the linked property when button action targets a property.
     *
     * @return BelongsTo<Property, $this>
     */
    public function buttonProperty(): BelongsTo
    {
        return $this->belongsTo(Property::class, 'button_property_id');
    }

    /**
     * Get the linked project when button action targets a project.
     *
     * @return BelongsTo<Project, $this>
     */
    public function buttonProject(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'button_project_id');
    }

    /**
     * Get the user who created the slide.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the user who last updated the slide.
     *
     * @return BelongsTo<User, $this>
     */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Get the public URL for this slide's image.
     *
     * @return Attribute<string, never>
     */
    protected function imageUrl(): Attribute
    {
        return Attribute::get(function (): string {
            if ($this->image_disk === 'asset') {
                return asset($this->image_path);
            }

            return Storage::disk($this->image_disk)->url($this->image_path);
        });
    }

    /**
     * Scope to active slides.
     *
     * @param  Builder<Slide>  $query
     * @return Builder<Slide>
     */
    #[Scope]
    protected function active(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }
}
