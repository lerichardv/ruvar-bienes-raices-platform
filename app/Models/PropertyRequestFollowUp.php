<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\FollowUpChannel;
use Database\Factories\PropertyRequestFollowUpFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $property_request_id
 * @property int|null $user_id
 * @property FollowUpChannel $channel
 * @property string|null $subject
 * @property string $notes
 * @property Carbon $contacted_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class PropertyRequestFollowUp extends Model
{
    /** @use HasFactory<PropertyRequestFollowUpFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'property_request_id',
        'user_id',
        'channel',
        'subject',
        'notes',
        'contacted_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'channel' => FollowUpChannel::class,
            'contacted_at' => 'datetime',
        ];
    }

    /**
     * Get the parent property request.
     *
     * @return BelongsTo<PropertyRequest, $this>
     */
    public function propertyRequest(): BelongsTo
    {
        return $this->belongsTo(PropertyRequest::class);
    }

    /**
     * Get the user who logged this follow-up.
     *
     * @return BelongsTo<User, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
