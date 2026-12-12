<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PropertyListingType;
use App\Enums\PropertyRequestStatus;
use App\Enums\PropertySubmissionType;
use Database\Factories\PropertyRequestFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property PropertySubmissionType $property_type
 * @property PropertyListingType $listing_type
 * @property string $name
 * @property string $phone
 * @property string $email
 * @property string $location
 * @property string|null $message
 * @property PropertyRequestStatus $status
 * @property int|null $assigned_to
 * @property Carbon|null $last_contacted_at
 * @property Carbon|null $next_follow_up_at
 * @property int|null $updated_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 */
class PropertyRequest extends Model
{
    /** @use HasFactory<PropertyRequestFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'property_type',
        'listing_type',
        'name',
        'phone',
        'email',
        'location',
        'message',
        'status',
        'assigned_to',
        'last_contacted_at',
        'next_follow_up_at',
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
            'property_type' => PropertySubmissionType::class,
            'listing_type' => PropertyListingType::class,
            'status' => PropertyRequestStatus::class,
            'last_contacted_at' => 'datetime',
            'next_follow_up_at' => 'datetime',
        ];
    }

    /**
     * Get the advisor assigned to this request.
     *
     * @return BelongsTo<User, $this>
     */
    public function assignedAgent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /**
     * Get the user who last updated this request.
     *
     * @return BelongsTo<User, $this>
     */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Get the chronological follow-up entries for this request.
     *
     * @return HasMany<PropertyRequestFollowUp, $this>
     */
    public function followUps(): HasMany
    {
        return $this->hasMany(PropertyRequestFollowUp::class)
            ->orderByDesc('contacted_at')
            ->orderByDesc('id');
    }
}
