<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Slide;
use App\Models\Slider;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Slide>
 */
class SlideFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'slider_id' => Slider::factory(),
            'title' => fake()->sentence(4),
            'description' => fake()->sentence(12),
            'button_label' => 'Explorar Propiedades',
            'button_action' => '#propiedades',
            'open_in_new_tab' => false,
            'image_disk' => 'asset',
            'image_path' => 'images/sliders/seed/hero-luxury-residence.jpg',
            'original_name' => 'hero-luxury-residence.jpg',
            'sort_order' => 0,
            'is_active' => true,
        ];
    }
}
