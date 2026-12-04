<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Slide;
use App\Models\Slider;
use App\Models\User;
use Illuminate\Database\Seeder;

class SliderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->first() ?? User::first();

        $heroSlider = Slider::firstOrCreate(
            ['slug' => 'hero'],
            [
                'name' => 'Hero Principal',
                'description' => 'Slider principal a pantalla completa de la página de inicio.',
                'autoplay' => true,
                'autoplay_interval_ms' => 6000,
                'show_arrows' => true,
                'show_indicators' => true,
                'is_active' => true,
                'created_by' => $admin?->id,
                'updated_by' => $admin?->id,
            ]
        );

        if ($heroSlider->slides()->exists()) {
            return;
        }

        $slides = [
            [
                'title' => 'Arquitectura Residencial de Alto Nivel',
                'description' => 'Descubre residencias contemporáneas diseñadas con acabados de primera, iluminación arquitectónica y vistas privilegiadas.',
                'button_label' => 'Explorar Propiedades',
                'button_action' => '#propiedades',
                'open_in_new_tab' => false,
                'image_disk' => 'asset',
                'image_path' => 'images/sliders/seed/hero-luxury-residence.jpg',
                'original_name' => 'hero-luxury-residence.jpg',
                'sort_order' => 0,
                'is_active' => true,
            ],
            [
                'title' => 'Proyectos Exclusivos en Ubicaciones Prime',
                'description' => 'Desarrollos verticales y complejos residenciales pensados para maximizar plusvalía, privacidad y estilo de vida.',
                'button_label' => 'Conocer Proyectos',
                'button_action' => '#proyectos',
                'open_in_new_tab' => false,
                'image_disk' => 'asset',
                'image_path' => 'images/sliders/seed/hero-penthouse-skyline.jpg',
                'original_name' => 'hero-penthouse-skyline.jpg',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'title' => 'Comunidades Privadas con Seguridad Integral',
                'description' => 'Inversiones inmobiliarias respaldadas por urbanización moderna, áreas verdes y amenidades de primer nivel.',
                'button_label' => 'Ver Catálogo Completo',
                'button_action' => '#propiedades',
                'open_in_new_tab' => false,
                'image_disk' => 'asset',
                'image_path' => 'images/sliders/seed/hero-gated-community.jpg',
                'original_name' => 'hero-gated-community.jpg',
                'sort_order' => 2,
                'is_active' => true,
            ],
        ];

        foreach ($slides as $slideData) {
            Slide::create([
                ...$slideData,
                'slider_id' => $heroSlider->id,
                'created_by' => $admin?->id,
                'updated_by' => $admin?->id,
            ]);
        }
    }
}
