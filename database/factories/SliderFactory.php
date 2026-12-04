<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Slider;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Slider>
 */
class SliderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'name' => Str::title($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 9999),
            'description' => fake()->sentence(),
            'autoplay' => true,
            'autoplay_interval_ms' => 6000,
            'show_arrows' => true,
            'show_indicators' => true,
            'is_active' => true,
        ];
    }

    /**
     * Indicate that the slider is the hero slider.
     */
    public function hero(): static
    {
        return $this->state(fn (): array => [
            'name' => 'Hero Principal',
            'slug' => 'hero',
            'description' => 'Slider principal a pantalla completa de la página de inicio.',
        ]);
    }
}
