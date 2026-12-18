<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\IncomeType;
use App\Enums\PrequalificationStatus;
use Database\Factories\PrequalificationFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $customer_id
 * @property int|null $property_id
 * @property int|null $project_id
 * @property string $city
 * @property IncomeType $income_type
 * @property string $income_value
 * @property string|null $employment_tenure
 * @property PrequalificationStatus $status
 * @property string|null $admin_response
 * @property Carbon|null $responded_at
 * @property int|null $responded_by
 * @property int|null $assigned_to
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 */
class Prequalification extends Model
{
    /** @use HasFactory<PrequalificationFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'customer_id',
        'property_id',
        'project_id',
        'city',
        'income_type',
        'income_value',
        'employment_tenure',
        'status',
        'admin_response',
        'responded_at',
        'responded_by',
        'assigned_to',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'income_type' => IncomeType::class,
            'income_value' => 'decimal:2',
            'status' => PrequalificationStatus::class,
            'responded_at' => 'datetime',
        ];
    }

    /**
     * Get the consolidated customer for this prequalification.
     *
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * Get the property associated with this prequalification, if any.
     *
     * @return BelongsTo<Property, $this>
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * Get the project associated with this prequalification, if any.
     *
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Get the admin user who sent the response.
     *
     * @return BelongsTo<User, $this>
     */
    public function responder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responded_by');
    }

    /**
     * Get the advisor assigned to this prequalification.
     *
     * @return BelongsTo<User, $this>
     */
    public function assignedAgent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
