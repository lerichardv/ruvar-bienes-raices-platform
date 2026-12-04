<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\SlideActionType;
use App\Models\Project;
use App\Models\Property;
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

        $sauceProperty = Property::where('slug', 'casa-en-residencial-el-sauce')->first();
        $miradorProject = Project::where('slug', 'torre-mirador-del-valle')->first();
        $pinarProject = Project::where('slug', 'villas-del-pinar-resort')->first();

        $slides = [
            [
                'badge_text' => 'RUVAR Bienes Raíces',
                'badge_icon' => null,
                'title' => 'Casa en Residencial El Sauce',
                'description' => 'Descubre residencias contemporáneas diseñadas con acabados de primera, iluminación arquitectónica y vistas privilegiadas.',
                'button_label' => 'Ver Propiedad',
                'button_action_type' => $sauceProperty !== null ? SlideActionType::Property : SlideActionType::Custom,
                'button_action' => $sauceProperty !== null ? null : '/propiedades',
                'button_property_id' => $sauceProperty?->id,
                'button_project_id' => null,
                'button_whatsapp_message' => null,
                'open_in_new_tab' => false,
                'image_disk' => 'asset',
                'image_path' => 'images/sliders/seed/casa-residencial-el-sauce.jpg',
                'original_name' => 'Gemini_Generated_Image_sqnptrsqnptrsqnp.jpeg',
                'sort_order' => 0,
                'is_active' => true,
            ],
            [
                'badge_text' => 'RUVAR Bienes Raíces',
                'badge_icon' => null,
                'title' => 'Proyecto Torre Mirador del Valle',
                'description' => 'Desarrollos verticales y complejos residenciales pensados para maximizar plusvalía, privacidad y estilo de vida.',
                'button_label' => 'Ver Proyecto',
                'button_action_type' => $miradorProject !== null ? SlideActionType::Project : SlideActionType::Custom,
                'button_action' => $miradorProject !== null ? null : '/proyectos',
                'button_property_id' => null,
                'button_project_id' => $miradorProject?->id,
                'button_whatsapp_message' => null,
                'open_in_new_tab' => false,
                'image_disk' => 'asset',
                'image_path' => 'images/sliders/seed/torre-mirador-del-valle.jpg',
                'original_name' => 'prop-02-exterior.jpg',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'badge_text' => 'RUVAR Bienes Raíces',
                'badge_icon' => null,
                'title' => 'Proyecto Villas del Pinar Resort',
                'description' => 'Inversiones inmobiliarias respaldadas por urbanización moderna, áreas verdes y amenidades de primer nivel.',
                'button_label' => 'Ver Proyecto',
                'button_action_type' => $pinarProject !== null ? SlideActionType::Project : SlideActionType::Custom,
                'button_action' => $pinarProject !== null ? null : '/proyectos',
                'button_property_id' => null,
                'button_project_id' => $pinarProject?->id,
                'button_whatsapp_message' => null,
                'open_in_new_tab' => false,
                'image_disk' => 'asset',
                'image_path' => 'images/sliders/seed/villas-del-pinar-resort.jpg',
                'original_name' => 'prop-05-exterior.jpg',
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
