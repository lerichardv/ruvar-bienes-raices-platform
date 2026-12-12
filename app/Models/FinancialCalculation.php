<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PropertyCurrency;
use Database\Factories\FinancialCalculationFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int|null $property_id
 * @property string|null $property_name_snapshot
 * @property int|null $bank_id
 * @property string|null $bank_name_snapshot
 * @property bool $is_custom_rate
 * @property PropertyCurrency $currency
 * @property float $property_price
 * @property float $down_payment_percent
 * @property float $down_payment_amount
 * @property float $loan_amount
 * @property float $annual_interest_rate
 * @property int $term_years
 * @property float $monthly_payment
 * @property float $total_payment
 * @property float $total_interest
 * @property int|null $user_id
 * @property string|null $session_id
 * @property string|null $ip_address
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class FinancialCalculation extends Model
{
    /** @use HasFactory<FinancialCalculationFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'property_id',
        'property_name_snapshot',
        'bank_id',
        'bank_name_snapshot',
        'is_custom_rate',
        'currency',
        'property_price',
        'down_payment_percent',
        'down_payment_amount',
        'loan_amount',
        'annual_interest_rate',
        'term_years',
        'monthly_payment',
        'total_payment',
        'total_interest',
        'user_id',
        'session_id',
        'ip_address',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_custom_rate' => 'boolean',
            'currency' => PropertyCurrency::class,
            'property_price' => 'float',
            'down_payment_percent' => 'float',
            'down_payment_amount' => 'float',
            'loan_amount' => 'float',
            'annual_interest_rate' => 'float',
            'term_years' => 'integer',
            'monthly_payment' => 'float',
            'total_payment' => 'float',
            'total_interest' => 'float',
        ];
    }

    /**
     * Get the selected property, if still present.
     *
     * @return BelongsTo<Property, $this>
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * Get the selected bank, if still present.
     *
     * @return BelongsTo<Bank, $this>
     */
    public function bank(): BelongsTo
    {
        return $this->belongsTo(Bank::class);
    }

    /**
     * Get the authenticated user who ran the calculation, if any.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
