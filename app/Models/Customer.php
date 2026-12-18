<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\IncomeType;
use Database\Factories\CustomerFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $dni
 * @property string $name
 * @property string $email
 * @property string $phone
 * @property string $city
 * @property IncomeType $income_type
 * @property string $income_value
 * @property string|null $employment_tenure
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 */
class Customer extends Model
{
    /** @use HasFactory<CustomerFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'dni',
        'name',
        'email',
        'phone',
        'city',
        'income_type',
        'income_value',
        'employment_tenure',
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
        ];
    }

    /**
     * Normalize a DNI string by stripping whitespace/hyphens and uppercasing.
     */
    public static function normalizeDni(string $dni): string
    {
        $cleaned = preg_replace('/[\s\-]+/', '', trim($dni));

        return mb_strtoupper($cleaned ?? trim($dni));
    }

    /**
     * Get all prequalifications associated with this customer.
     *
     * @return HasMany<Prequalification, $this>
     */
    public function prequalifications(): HasMany
    {
        return $this->hasMany(Prequalification::class)->latest('id');
    }
}
