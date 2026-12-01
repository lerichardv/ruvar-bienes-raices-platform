<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Models\Property;
use Database\Seeders\PropertySeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PropertySeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_property_seeder_creates_fifteen_spanish_properties_with_mixed_types_currencies_and_images(): void
    {
        $this->seed(RoleAndPermissionSeeder::class);
        $this->seed(PropertySeeder::class);

        $properties = Property::with('images')->get();

        $this->assertCount(15, $properties);
        $this->assertGreaterThan(0, $properties->where('listing_type', PropertyListingType::Sale)->count());
        $this->assertGreaterThan(0, $properties->where('listing_type', PropertyListingType::Rent)->count());
        $this->assertGreaterThan(0, $properties->where('currency', PropertyCurrency::Usd)->count());
        $this->assertGreaterThan(0, $properties->where('currency', PropertyCurrency::Hnl)->count());
        $this->assertGreaterThan(0, $properties->where('has_deal', true)->count());

        foreach ($properties as $property) {
            $this->assertGreaterThanOrEqual(3, $property->images->count());

            foreach ($property->images as $image) {
                $this->assertFileExists(public_path($image->path));
            }

            if ($property->listing_type === PropertyListingType::Rent) {
                $this->assertNotEmpty($property->rental_rules);
            } else {
                $this->assertNull($property->rental_rules);
            }
        }

        // Verify idempotency when re-run
        $this->seed(PropertySeeder::class);
        $this->assertCount(15, Property::all());
    }
}
