<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Enums\PropertyType;
use Database\Factories\PropertyFactory;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int|null $project_id
 * @property int|null $quantity
 * @property string|null $deleted_project_name
 * @property string $name
 * @property string|null $address
 * @property string|null $city
 * @property string $slug
 * @property PropertyType $property_type
 * @property string|null $short_description
 * @property string|null $description
 * @property PropertyListingType $listing_type
 * @property string $price
 * @property PropertyCurrency $currency
 * @property bool $has_deal
 * @property string|null $deal_price
 * @property string $area_v2
 * @property string $area_m2
 * @property string|null $construction_area_m2
 * @property int $bedrooms
 * @property string $bathrooms
 * @property int $floors
 * @property int $garage_capacity
 * @property array<int, array{label: string, icon: string|null}> $amenities
 * @property array<int, array{label: string, icon: string|null}>|null $rental_rules
 * @property bool $is_active
 * @property int|null $created_by
 * @property int|null $updated_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 */
class Property extends Model
{
    /** @use HasFactory<PropertyFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'project_id',
        'quantity',
        'deleted_project_name',
        'name',
        'address',
        'city',
        'slug',
        'property_type',
        'short_description',
        'description',
        'listing_type',
        'price',
        'currency',
        'has_deal',
        'deal_price',
        'area_v2',
        'area_m2',
        'construction_area_m2',
        'bedrooms',
        'bathrooms',
        'floors',
        'garage_capacity',
        'amenities',
        'rental_rules',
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
            'quantity' => 'integer',
            'property_type' => PropertyType::class,
            'listing_type' => PropertyListingType::class,
            'currency' => PropertyCurrency::class,
            'price' => 'decimal:2',
            'has_deal' => 'boolean',
            'deal_price' => 'decimal:2',
            'area_v2' => 'decimal:2',
            'area_m2' => 'decimal:2',
            'construction_area_m2' => 'decimal:2',
            'bedrooms' => 'integer',
            'bathrooms' => 'decimal:1',
            'floors' => 'integer',
            'garage_capacity' => 'integer',
            'amenities' => 'array',
            'rental_rules' => 'array',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the project this property belongs to.
     *
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class)->withTrashed();
    }

    /**
     * Get the gallery images ordered by sort order.
     *
     * @return HasMany<PropertyImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(PropertyImage::class)
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /**
     * Get the user who created the property.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the user who last updated the property.
     *
     * @return BelongsTo<User, $this>
     */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Scope to active properties.
     *
     * @param  Builder<Property>  $query
     * @return Builder<Property>
     */
    #[Scope]
    protected function active(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to properties listed for sale.
     *
     * @param  Builder<Property>  $query
     * @return Builder<Property>
     */
    #[Scope]
    protected function forSale(Builder $query): Builder
    {
        return $query->where('listing_type', PropertyListingType::Sale);
    }

    /**
     * Scope to properties listed for rent.
     *
     * @param  Builder<Property>  $query
     * @return Builder<Property>
     */
    #[Scope]
    protected function forRent(Builder $query): Builder
    {
        return $query->where('listing_type', PropertyListingType::Rent);
    }

    /**
     * Scope to a specific property type (property or local).
     *
     * @param  Builder<Property>  $query
     * @return Builder<Property>
     */
    #[Scope]
    protected function ofType(Builder $query, PropertyType $type): Builder
    {
        return $query->where('property_type', $type);
    }
}
