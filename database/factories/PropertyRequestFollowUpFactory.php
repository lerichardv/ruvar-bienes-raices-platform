<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\FollowUpChannel;
use App\Models\PropertyRequest;
use App\Models\PropertyRequestFollowUp;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PropertyRequestFollowUp>
 */
class PropertyRequestFollowUpFactory extends Factory
{
    protected $model = PropertyRequestFollowUp::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'property_request_id' => PropertyRequest::factory(),
            'user_id' => User::factory(),
            'channel' => fake()->randomElement(FollowUpChannel::cases()),
            'subject' => null,
            'notes' => fake()->sentence(12),
            'contacted_at' => now(),
        ];
    }
}
