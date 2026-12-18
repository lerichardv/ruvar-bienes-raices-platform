<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    protected $model = Project::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = 'Residencial '.fake()->unique()->streetName();

        return [
            'name' => Str::title($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 9999),
            'short_description' => fake()->sentence(14),
            'description' => fake()->paragraph(2),
            'location' => fake()->city().', Honduras',
            'city' => null,
            'amenities' => [
                ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                ['label' => 'Casa Club', 'icon' => 'Building2'],
                ['label' => 'Áreas Verdes', 'icon' => 'Trees'],
                ['label' => 'Sendero Ecológico', 'icon' => 'Compass'],
            ],
            'is_active' => true,
        ];
    }

    /**
     * Indicate that the project is inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_active' => false,
        ]);
    }

    /**
     * Indicate that the project is archived (soft-deleted).
     */
    public function archived(): static
    {
        return $this->state(fn (array $attributes): array => [
            'deleted_at' => now(),
        ]);
    }
}
