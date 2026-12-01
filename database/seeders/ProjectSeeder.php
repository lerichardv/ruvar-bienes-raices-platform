<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Property;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProjectSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->first() ?? User::first();

        $definitions = [
            [
                'name' => 'Residencial Altos de Las Lomas',
                'location' => 'Lomas del Guijarro, Tegucigalpa',
                'description' => 'Complejo residencial de baja densidad con vistas panorámicas a la ciudad, urbanización subterránea y seguridad perimetral 24/7.',
                'amenities' => [
                    ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                    ['label' => 'Casa Club', 'icon' => 'Building2'],
                    ['label' => 'Áreas Verdes', 'icon' => 'Trees'],
                    ['label' => 'Sendero Ecológico', 'icon' => 'Compass'],
                    ['label' => 'Garita con Acceso Biométrico', 'icon' => 'Fingerprint'],
                ],
                'images' => [
                    ['path' => 'images/properties/seed/villa-exterior-tropical.jpg', 'name' => 'fachada-proyecto.jpg'],
                    ['path' => 'images/properties/seed/piscina-terraza-atardecer.jpg', 'name' => 'casa-club.jpg'],
                ],
            ],
            [
                'name' => 'Torre Mirador del Valle',
                'location' => 'Colonia Palmira, Tegucigalpa',
                'description' => 'Desarrollo vertical contemporáneo con apartamentos inteligentes, terraza social en azotea y amenidades ejecutivas.',
                'amenities' => [
                    ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                    ['label' => 'Gimnasio', 'icon' => 'Dumbbell'],
                    ['label' => 'Planta Eléctrica', 'icon' => 'Zap'],
                    ['label' => 'Estacionamiento de Visitas', 'icon' => 'Car'],
                    ['label' => 'Área de Co-working', 'icon' => 'Laptop'],
                ],
                'images' => [
                    ['path' => 'images/properties/seed/prop-02-exterior.jpg', 'name' => 'torre-exterior.jpg'],
                    ['path' => 'images/properties/seed/prop-02-sala.jpg', 'name' => 'lobby-social.jpg'],
                ],
            ],
            [
                'name' => 'Villas del Pinar Resort',
                'location' => 'El Hatillo, Tegucigalpa',
                'description' => 'Villas de montaña rodeadas de bosque de pino, clima fresco todo el año y espacios diseñados para el descanso familiar.',
                'amenities' => [
                    ['label' => 'Áreas Verdes', 'icon' => 'Trees'],
                    ['label' => 'Pozo de Agua', 'icon' => 'Droplets'],
                    ['label' => 'Salón de Eventos', 'icon' => 'Sparkles'],
                    ['label' => 'Pet Park', 'icon' => 'PawPrint'],
                ],
                'images' => [
                    ['path' => 'images/properties/seed/prop-05-exterior.jpg', 'name' => 'villa-bosque.jpg'],
                ],
            ],
        ];

        $seededProjects = [];

        foreach ($definitions as $definition) {
            $slug = Str::slug($definition['name']);

            $project = Project::withTrashed()->firstOrCreate(
                ['slug' => $slug],
                [
                    'name' => $definition['name'],
                    'location' => $definition['location'],
                    'description' => $definition['description'],
                    'amenities' => $definition['amenities'],
                    'is_active' => true,
                    'created_by' => $admin?->id,
                    'updated_by' => $admin?->id,
                ]
            );

            if ($project->images()->count() === 0) {
                foreach ($definition['images'] as $index => $image) {
                    $project->images()->create([
                        'disk' => 'asset',
                        'path' => $image['path'],
                        'original_name' => $image['name'],
                        'sort_order' => $index,
                        'is_cover' => $index === 0,
                    ]);
                }
            }

            $seededProjects[] = $project;
        }

        if ($seededProjects !== []) {
            $unassigned = Property::query()->whereNull('project_id')->take(4)->get();
            foreach ($unassigned as $index => $property) {
                $targetProject = $seededProjects[$index % count($seededProjects)];
                $property->update(['project_id' => $targetProject->id]);
            }
        }
    }
}
