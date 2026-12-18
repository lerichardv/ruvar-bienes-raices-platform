<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\AuthorProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<AuthorProfile>
 */
class AuthorProfileFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->name();

        return [
            'user_id' => User::factory(),
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 9999),
            'avatar_path' => null,
            'profession' => fake()->randomElement(['Asesor Inmobiliario', 'Arquitecto', 'Especialista Hipotecario']),
            'company' => 'RUVAR Bienes Raíces',
            'phone' => fake()->numerify('+504 9###-####'),
            'public_email' => fake()->safeEmail(),
            'bio' => fake()->paragraph(),
            'facebook_url' => null,
            'instagram_url' => null,
            'linkedin_url' => null,
            'x_url' => null,
            'whatsapp' => null,
            'is_active' => true,
        ];
    }
}
