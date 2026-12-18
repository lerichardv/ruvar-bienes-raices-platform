<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Enums\PropertyType;
use App\Models\Property;
use App\Models\User;
use App\Support\PropertyAreaConverter;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class LocalSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->first() ?? User::first();

        foreach ($this->localDefinitions() as $definition) {
            $slug = Str::slug($definition['name']);
            $areaV2 = (float) $definition['area_v2'];

            $local = Property::withTrashed()->firstOrCreate(
                ['slug' => $slug],
                [
                    'name' => $definition['name'],
                    'city' => $definition['city'],
                    'address' => $definition['address'],
                    'property_type' => PropertyType::Local,
                    'description' => $definition['description'],
                    'listing_type' => $definition['listing_type'],
                    'price' => $definition['price'],
                    'currency' => $definition['currency'],
                    'has_deal' => $definition['has_deal'],
                    'deal_price' => $definition['deal_price'],
                    'area_v2' => $areaV2,
                    'area_m2' => PropertyAreaConverter::varasToMeters($areaV2),
                    'construction_area_m2' => $definition['construction_area_m2'],
                    'bedrooms' => 0,
                    'bathrooms' => $definition['bathrooms'],
                    'floors' => $definition['floors'],
                    'garage_capacity' => $definition['garage_capacity'],
                    'amenities' => $definition['amenities'],
                    'rental_rules' => $definition['rental_rules'],
                    'is_active' => true,
                    'created_by' => $admin?->id,
                    'updated_by' => $admin?->id,
                ]
            );

            if ($local->images()->count() === 0) {
                foreach ($definition['images'] as $sortOrder => $img) {
                    $local->images()->create([
                        'disk' => 'asset',
                        'path' => $img['path'],
                        'original_name' => $img['name'],
                        'sort_order' => $sortOrder,
                        'is_cover' => $sortOrder === 0,
                    ]);
                }
            }
        }
    }

    /**
     * Get 5 commercial local definitions across different Honduras cities.
     *
     * @return list<array<string, mixed>>
     */
    private function localDefinitions(): array
    {
        return [
            [
                'name' => 'Local Comercial Plaza Morazán',
                'city' => 'Tegucigalpa',
                'address' => 'Boulevard Morazán, Frente a Torre Corporativa',
                'description' => 'Local comercial de esquina con amplia vitrina de piso a techo, excelente exposición vehicular y peatonal en una de las arterias comerciales más dinámicas de Tegucigalpa.',
                'listing_type' => PropertyListingType::Rent,
                'price' => 2400.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 220,
                'construction_area_m2' => 150.00,
                'bathrooms' => 2.0,
                'floors' => 1,
                'garage_capacity' => 6,
                'amenities' => [
                    ['label' => 'Vitrina Panorámica', 'icon' => 'Store'],
                    ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                    ['label' => 'Aire Acondicionado', 'icon' => 'Wind'],
                    ['label' => 'Estacionamiento de Visitas', 'icon' => 'Car'],
                ],
                'rental_rules' => [
                    ['label' => 'Contrato mínimo de 24 meses', 'icon' => 'Calendar'],
                    ['label' => 'Depósito equivalente a 1 mes', 'icon' => 'Receipt'],
                ],
                'images' => [
                    ['path' => 'images/locales/seed/local-01-exterior.jpg', 'name' => 'local-01-exterior.jpg'],
                    ['path' => 'images/locales/seed/local-01-interior.jpg', 'name' => 'local-01-interior.jpg'],
                ],
            ],
            [
                'name' => 'Showroom Corporativo Río de Piedras',
                'city' => 'San Pedro Sula',
                'address' => 'Colonia Río de Piedras, 18 Avenida NO',
                'description' => 'Moderno showroom y espacio corporativo en planta baja con divisiones de vidrio templado, recepción ejecutiva y parqueo privado en San Pedro Sula.',
                'listing_type' => PropertyListingType::Sale,
                'price' => 385000.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => true,
                'deal_price' => 360000.00,
                'area_v2' => 360,
                'construction_area_m2' => 245.00,
                'bathrooms' => 2.5,
                'floors' => 1,
                'garage_capacity' => 8,
                'amenities' => [
                    ['label' => 'Planta Eléctrica', 'icon' => 'Zap'],
                    ['label' => 'Recepción Ejecutiva', 'icon' => 'Building2'],
                    ['label' => 'Fibra Óptica', 'icon' => 'Wifi'],
                    ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                ],
                'rental_rules' => null,
                'images' => [
                    ['path' => 'images/locales/seed/local-02-exterior.jpg', 'name' => 'local-02-exterior.jpg'],
                    ['path' => 'images/locales/seed/local-02-interior.jpg', 'name' => 'local-02-interior.jpg'],
                ],
            ],
            [
                'name' => 'Local Boutique Centro Histórico',
                'city' => 'Comayagua',
                'address' => 'Avenida Central, A una cuadra del Parque Central',
                'description' => 'Encantador local comercial ideal para café de especialidad, galería o tienda boutique, con arquitectura colonial contemporánea y techos altos con vigas de madera en Comayagua.',
                'listing_type' => PropertyListingType::Rent,
                'price' => 28500.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 185,
                'construction_area_m2' => 125.00,
                'bathrooms' => 1.5,
                'floors' => 1,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Techos Altos', 'icon' => 'Layers'],
                    ['label' => 'Zona Turística', 'icon' => 'MapPin'],
                    ['label' => 'Iluminación Decorativa', 'icon' => 'Sun'],
                ],
                'rental_rules' => [
                    ['label' => 'Contrato mínimo de 12 meses', 'icon' => 'Calendar'],
                    ['label' => 'Uso comercial o gastronómico', 'icon' => 'Store'],
                ],
                'images' => [
                    ['path' => 'images/locales/seed/local-03-exterior.jpg', 'name' => 'local-03-exterior.jpg'],
                    ['path' => 'images/locales/seed/local-03-interior.jpg', 'name' => 'local-03-interior.jpg'],
                ],
            ],
            [
                'name' => 'Local Plaza del Atlántico',
                'city' => 'La Ceiba',
                'address' => 'Carretera CA-13, Plaza Comercial del Atlántico',
                'description' => 'Local comercial climatizado listo para entrega inmediata dentro de plaza comercial de alto tráfico en La Ceiba, con acceso directo a parqueo para clientes.',
                'listing_type' => PropertyListingType::Rent,
                'price' => 34000.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => true,
                'deal_price' => 30000.00,
                'area_v2' => 160,
                'construction_area_m2' => 110.00,
                'bathrooms' => 1.0,
                'floors' => 1,
                'garage_capacity' => 5,
                'amenities' => [
                    ['label' => 'Aire Acondicionado', 'icon' => 'Wind'],
                    ['label' => 'Vigilancia Privada', 'icon' => 'ShieldCheck'],
                    ['label' => 'Plaza Comercial', 'icon' => 'Building2'],
                ],
                'rental_rules' => [
                    ['label' => 'Contrato mínimo de 12 meses', 'icon' => 'Calendar'],
                    ['label' => 'Cuota de mantenimiento incluida', 'icon' => 'CheckCircle2'],
                ],
                'images' => [
                    ['path' => 'images/locales/seed/local-04-exterior.jpg', 'name' => 'local-04-exterior.jpg'],
                    ['path' => 'images/locales/seed/local-04-interior.jpg', 'name' => 'local-04-interior.jpg'],
                ],
            ],
            [
                'name' => 'Espacio Comercial West Bay Terrace',
                'city' => 'Roatán',
                'address' => 'West Bay Road, Complejo Turístico Coral',
                'description' => 'Exclusivo local comercial con terraza abierta y acabados en madera tropical, ubicado en el corredor turístico principal de West Bay en Roatán.',
                'listing_type' => PropertyListingType::Sale,
                'price' => 295000.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 260,
                'construction_area_m2' => 180.00,
                'bathrooms' => 2.0,
                'floors' => 1,
                'garage_capacity' => 4,
                'amenities' => [
                    ['label' => 'Terraza Comercial', 'icon' => 'Sun'],
                    ['label' => 'Zona Turística Premium', 'icon' => 'Compass'],
                    ['label' => 'Planta de Emergencia', 'icon' => 'Zap'],
                ],
                'rental_rules' => null,
                'images' => [
                    ['path' => 'images/locales/seed/local-05-exterior.jpg', 'name' => 'local-05-exterior.jpg'],
                    ['path' => 'images/locales/seed/local-05-interior.jpg', 'name' => 'local-05-interior.jpg'],
                ],
            ],
        ];
    }
}
