<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\BankFactory;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property string|null $logo_path
 * @property string $logo_disk
 * @property float $annual_interest_rate
 * @property float $min_down_payment_percent
 * @property int $default_term_years
 * @property int $max_term_years
 * @property string|null $notes
 * @property int $sort_order
 * @property bool $is_active
 * @property int|null $created_by
 * @property int|null $updated_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read string|null $logo_url
 */
class Bank extends Model
{
    /** @use HasFactory<BankFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'slug',
        'logo_path',
        'logo_disk',
        'annual_interest_rate',
        'min_down_payment_percent',
        'default_term_years',
        'max_term_years',
        'notes',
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
            'annual_interest_rate' => 'float',
            'min_down_payment_percent' => 'float',
            'default_term_years' => 'integer',
            'max_term_years' => 'integer',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the public URL for the uploaded bank logo, if present.
     *
     * @return Attribute<string|null, never>
     */
    protected function logoUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if ($this->logo_path === null || trim($this->logo_path) === '') {
                return null;
            }

            if ($this->logo_disk === 'asset') {
                return asset($this->logo_path);
            }

            return Storage::disk($this->logo_disk ?: 'public')->url($this->logo_path);
        });
    }

    /**
     * Get calculations performed using this bank.
     *
     * @return HasMany<FinancialCalculation, $this>
     */
    public function calculations(): HasMany
    {
        return $this->hasMany(FinancialCalculation::class);
    }

    /**
     * Get the user who created this bank.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the user who last updated this bank.
     *
     * @return BelongsTo<User, $this>
     */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Scope to active banks.
     *
     * @param  Builder<Bank>  $query
     * @return Builder<Bank>
     */
    #[Scope]
    protected function active(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }
}
