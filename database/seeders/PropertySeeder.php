<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Models\Property;
use App\Models\User;
use App\Support\PropertyAreaConverter;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PropertySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->first() ?? User::first();

        $generatedPool = [
            ['path' => 'images/properties/seed/villa-exterior-tropical.jpg', 'name' => 'villa-exterior-tropical.jpg'],
            ['path' => 'images/properties/seed/piscina-terraza-atardecer.jpg', 'name' => 'piscina-terraza-atardecer.jpg'],
            ['path' => 'images/properties/seed/sala-familiar-pergola.jpg', 'name' => 'sala-familiar-pergola.jpg'],
            ['path' => 'images/properties/seed/prop-02-exterior.jpg', 'name' => 'prop-02-exterior.jpg'],
            ['path' => 'images/properties/seed/prop-02-sala.jpg', 'name' => 'prop-02-sala.jpg'],
            ['path' => 'images/properties/seed/prop-02-cocina.jpg', 'name' => 'prop-02-cocina.jpg'],
            ['path' => 'images/properties/seed/prop-03-exterior.jpg', 'name' => 'prop-03-exterior.jpg'],
            ['path' => 'images/properties/seed/prop-03-cocina.jpg', 'name' => 'prop-03-cocina.jpg'],
            ['path' => 'images/properties/seed/prop-03-sala.jpg', 'name' => 'prop-03-sala.jpg'],
            ['path' => 'images/properties/seed/prop-04-exterior.jpg', 'name' => 'prop-04-exterior.jpg'],
            ['path' => 'images/properties/seed/prop-04-sala.jpg', 'name' => 'prop-04-sala.jpg'],
            ['path' => 'images/properties/seed/prop-04-habitacion.jpg', 'name' => 'prop-04-habitacion.jpg'],
            ['path' => 'images/properties/seed/prop-05-exterior.jpg', 'name' => 'prop-05-exterior.jpg'],
            ['path' => 'images/properties/seed/prop-05-patio.jpg', 'name' => 'prop-05-patio.jpg'],
        ];

        $galleryExtras = [
            ['path' => 'images/properties/villa1.jpg', 'name' => 'fachada-principal.jpg'],
            ['path' => 'images/properties/villa2.jpg', 'name' => 'area-social.jpg'],
            ['path' => 'images/properties/villa3.jpg', 'name' => 'jardin-exterior.jpg'],
            ['path' => 'images/properties/villa4.jpg', 'name' => 'terraza-residencial.jpg'],
            ['path' => 'images/properties/villa5.jpg', 'name' => 'interior-contemporaneo.jpg'],
            ['path' => 'images/properties/villa6.jpg', 'name' => 'vista-panoramica.jpg'],
        ];

        $properties = $this->propertyDefinitions();

        foreach ($properties as $index => $definition) {
            $slug = Str::slug($definition['name']);
            $areaV2 = (float) $definition['area_v2'];
            $listingPhrase = mb_strtolower($definition['listing_type']->label());
            $amenitySummary = collect($definition['amenities'])
                ->take(3)
                ->pluck('label')
                ->implode(', ');
            $defaultDescription = $definition['description'] ?? "{$definition['name']} disponible {$listingPhrase} con {$definition['bedrooms']} habitaciones, {$definition['bathrooms']} baños y {$areaV2} v² de terreno. Incluye {$amenitySummary}.";

            $property = Property::withTrashed()->firstOrCreate(
                ['slug' => $slug],
                [
                    'name' => $definition['name'],
                    'description' => $defaultDescription,
                    'listing_type' => $definition['listing_type'],
                    'price' => $definition['price'],
                    'currency' => $definition['currency'],
                    'has_deal' => $definition['has_deal'],
                    'deal_price' => $definition['deal_price'],
                    'area_v2' => $areaV2,
                    'area_m2' => PropertyAreaConverter::varasToMeters($areaV2),
                    'construction_area_m2' => $definition['construction_area_m2'],
                    'bedrooms' => $definition['bedrooms'],
                    'bathrooms' => $definition['bathrooms'],
                    'floors' => $definition['floors'],
                    'garage_capacity' => $definition['garage_capacity'],
                    'amenities' => $definition['amenities'],
                    'rental_rules' => $definition['rental_rules'],
                    'is_active' => $definition['is_active'],
                    'created_by' => $admin?->id,
                    'updated_by' => $admin?->id,
                ]
            );

            if ($property->description === null) {
                $property->update(['description' => $defaultDescription]);
            }

            if ($property->images()->count() === 0) {
                $imageSet = match ($index) {
                    0 => [$generatedPool[0], $generatedPool[1], $generatedPool[2]],
                    1 => [$generatedPool[3], $generatedPool[4], $generatedPool[5]],
                    2 => [$generatedPool[6], $generatedPool[7], $generatedPool[8]],
                    3 => [$generatedPool[9], $generatedPool[10], $generatedPool[11]],
                    4 => [$generatedPool[12], $generatedPool[13], $galleryExtras[0]],
                    default => [
                        $generatedPool[($index * 3) % count($generatedPool)],
                        $generatedPool[(($index * 3) + 1) % count($generatedPool)],
                        $generatedPool[(($index * 3) + 2) % count($generatedPool)],
                        $galleryExtras[$index % count($galleryExtras)],
                    ],
                };

                foreach ($imageSet as $sortOrder => $img) {
                    $property->images()->create([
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
     * Get 15 Spanish luxury property definitions split across sale/rent and USD/HNL.
     *
     * @return list<array{
     *     name: string,
     *     listing_type: PropertyListingType,
     *     price: float,
     *     currency: PropertyCurrency,
     *     has_deal: bool,
     *     deal_price: float|null,
     *     area_v2: float,
     *     construction_area_m2: float|null,
     *     bedrooms: int,
     *     bathrooms: float,
     *     floors: int,
     *     garage_capacity: int,
     *     amenities: list<array{label: string, icon: string|null}>,
     *     rental_rules: list<array{label: string, icon: string|null}>|null,
     *     is_active: bool
     * }>
     */
    private function propertyDefinitions(): array
    {
        return [
            [
                'name' => 'Villa Residencial Las Colinas',
                'listing_type' => PropertyListingType::Sale,
                'price' => 485000.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => true,
                'deal_price' => 449000.00,
                'area_v2' => 820.00,
                'construction_area_m2' => 410.00,
                'bedrooms' => 4,
                'bathrooms' => 4.5,
                'floors' => 2,
                'garage_capacity' => 3,
                'amenities' => [
                    ['label' => 'Piscina privada', 'icon' => 'Waves'],
                    ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                    ['label' => 'Terraza con pérgola', 'icon' => 'Sun'],
                    ['label' => 'Planta eléctrica', 'icon' => 'Zap'],
                ],
                'rental_rules' => null,
                'is_active' => true,
            ],
            [
                'name' => 'Residencia El Hatillo Vista Montaña',
                'listing_type' => PropertyListingType::Sale,
                'price' => 11800000.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 1250.00,
                'construction_area_m2' => 480.00,
                'bedrooms' => 5,
                'bathrooms' => 5.5,
                'floors' => 2,
                'garage_capacity' => 4,
                'amenities' => [
                    ['label' => 'Vista panorámica a la montaña', 'icon' => 'Mountain'],
                    ['label' => 'Chimenea interior', 'icon' => 'Flame'],
                    ['label' => 'Jardines amplios', 'icon' => 'Trees'],
                    ['label' => 'Cisterna de 10,000 galones', 'icon' => 'Droplets'],
                ],
                'rental_rules' => null,
                'is_active' => true,
            ],
            [
                'name' => 'Casa Contemporánea Lomas del Guijarro',
                'listing_type' => PropertyListingType::Sale,
                'price' => 620000.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => true,
                'deal_price' => 589000.00,
                'area_v2' => 760.00,
                'construction_area_m2' => 455.00,
                'bedrooms' => 4,
                'bathrooms' => 4.0,
                'floors' => 3,
                'garage_capacity' => 3,
                'amenities' => [
                    ['label' => 'Cocina gourmet equipada', 'icon' => 'Utensils'],
                    ['label' => 'Cámaras de vigilancia', 'icon' => 'Camera'],
                    ['label' => 'Aire acondicionado central', 'icon' => 'Wind'],
                    ['label' => 'Sala de cine familiar', 'icon' => 'Tv'],
                ],
                'rental_rules' => null,
                'is_active' => true,
            ],
            [
                'name' => 'Penthouse Torre Tres Vientos',
                'listing_type' => PropertyListingType::Sale,
                'price' => 9400000.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 410.00,
                'construction_area_m2' => 285.00,
                'bedrooms' => 3,
                'bathrooms' => 3.5,
                'floors' => 1,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Elevador privado', 'icon' => 'Building2'],
                    ['label' => 'Gimnasio en torre', 'icon' => 'Dumbbell'],
                    ['label' => 'Internet fibra óptica', 'icon' => 'Wifi'],
                ],
                'rental_rules' => null,
                'is_active' => true,
            ],
            [
                'name' => 'Residencia Los Próceres Clásica',
                'listing_type' => PropertyListingType::Sale,
                'price' => 395000.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 680.00,
                'construction_area_m2' => 340.00,
                'bedrooms' => 4,
                'bathrooms' => 3.5,
                'floors' => 2,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Portón eléctrico', 'icon' => 'Lock'],
                    ['label' => 'Patio trasero con pérgola', 'icon' => 'Flower2'],
                    ['label' => 'Estudio independiente', 'icon' => null],
                ],
                'rental_rules' => null,
                'is_active' => true,
            ],
            [
                'name' => 'Villa Campestre Valle de Ángeles',
                'listing_type' => PropertyListingType::Sale,
                'price' => 7650000.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => true,
                'deal_price' => 6990000.00,
                'area_v2' => 1850.00,
                'construction_area_m2' => 320.00,
                'bedrooms' => 3,
                'bathrooms' => 2.5,
                'floors' => 1,
                'garage_capacity' => 4,
                'amenities' => [
                    ['label' => 'Bosque privado de pinos', 'icon' => 'Trees'],
                    ['label' => 'Área de barbacoa', 'icon' => 'Flame'],
                    ['label' => 'Se admiten mascotas', 'icon' => 'PawPrint'],
                ],
                'rental_rules' => null,
                'is_active' => true,
            ],
            [
                'name' => 'Townhouse Jardines de San Ignacio',
                'listing_type' => PropertyListingType::Sale,
                'price' => 275000.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 340.00,
                'construction_area_m2' => 225.00,
                'bedrooms' => 3,
                'bathrooms' => 2.5,
                'floors' => 2,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Circuito cerrado', 'icon' => 'ShieldCheck'],
                    ['label' => 'Casa club y piscina', 'icon' => 'Home'],
                    ['label' => 'Parqueo de visitas', 'icon' => 'ParkingCircle'],
                ],
                'rental_rules' => null,
                'is_active' => true,
            ],
            [
                'name' => 'Residencia Mirador del Picacho',
                'listing_type' => PropertyListingType::Sale,
                'price' => 14500000.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 1420.00,
                'construction_area_m2' => null,
                'bedrooms' => 5,
                'bathrooms' => 4.5,
                'floors' => 2,
                'garage_capacity' => 4,
                'amenities' => [
                    ['label' => 'Acabados de mármol importado', 'icon' => 'Sparkles'],
                    ['label' => 'Piscina climatizada', 'icon' => 'Waves'],
                    ['label' => 'Cuarto de servicio completo', 'icon' => null],
                ],
                'rental_rules' => null,
                'is_active' => false,
            ],
            [
                'name' => 'Apartamento Ejecutivo Boulevard Morazán',
                'listing_type' => PropertyListingType::Rent,
                'price' => 1850.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => true,
                'deal_price' => 1650.00,
                'area_v2' => 210.00,
                'construction_area_m2' => 145.00,
                'bedrooms' => 2,
                'bathrooms' => 2.5,
                'floors' => 1,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Totalmente amueblado', 'icon' => 'Armchair'],
                    ['label' => 'Seguridad 24/7', 'icon' => 'ShieldCheck'],
                    ['label' => 'Gimnasio equipado', 'icon' => 'Dumbbell'],
                ],
                'rental_rules' => [
                    ['label' => 'Contrato mínimo de 12 meses', 'icon' => 'Calendar'],
                    ['label' => 'No se permiten mascotas', 'icon' => 'Ban'],
                    ['label' => 'Depósito equivalente a 1 mes', 'icon' => 'KeyRound'],
                ],
                'is_active' => true,
            ],
            [
                'name' => 'Condominio Palmira Suites',
                'listing_type' => PropertyListingType::Rent,
                'price' => 38000.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 240.00,
                'construction_area_m2' => 168.00,
                'bedrooms' => 3,
                'bathrooms' => 2.5,
                'floors' => 1,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Aire acondicionado', 'icon' => 'Wind'],
                    ['label' => 'Cocina con línea blanca', 'icon' => 'Utensils'],
                    ['label' => 'Internet incluido', 'icon' => 'Wifi'],
                ],
                'rental_rules' => [
                    ['label' => 'Prohibido fumar en interiores', 'icon' => 'CigaretteOff'],
                    ['label' => 'Horario de silencio desde las 10:00 PM', 'icon' => 'VolumeX'],
                    ['label' => 'Servicios públicos por cuenta del inquilino', 'icon' => 'Receipt'],
                ],
                'is_active' => true,
            ],
            [
                'name' => 'Casa Familiar Residencial Las Hadas',
                'listing_type' => PropertyListingType::Rent,
                'price' => 2400.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 540.00,
                'construction_area_m2' => 290.00,
                'bedrooms' => 4,
                'bathrooms' => 3.5,
                'floors' => 2,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Jardín privado', 'icon' => 'Trees'],
                    ['label' => 'Cisterna y bomba hidroneumática', 'icon' => 'Droplets'],
                    ['label' => 'Área social techada', 'icon' => 'Sun'],
                ],
                'rental_rules' => [
                    ['label' => 'Se aceptan mascotas pequeñas', 'icon' => 'PawPrint'],
                    ['label' => 'Contrato renovable anualmente', 'icon' => 'FileText'],
                    ['label' => 'Mantenimiento de jardín incluido', 'icon' => null],
                ],
                'is_active' => true,
            ],
            [
                'name' => 'Loft Urbano La Hacienda',
                'listing_type' => PropertyListingType::Rent,
                'price' => 29500.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => true,
                'deal_price' => 26000.00,
                'area_v2' => 155.00,
                'construction_area_m2' => 108.00,
                'bedrooms' => 1,
                'bathrooms' => 1.5,
                'floors' => 1,
                'garage_capacity' => 1,
                'amenities' => [
                    ['label' => 'Diseño loft doble altura', 'icon' => 'Sparkles'],
                    ['label' => 'Control de acceso biométrico', 'icon' => 'Lock'],
                    ['label' => 'Terraza lounge compartida', 'icon' => 'Umbrella'],
                ],
                'rental_rules' => [
                    ['label' => 'Máximo 2 ocupantes permanentes', 'icon' => 'Users'],
                    ['label' => 'No se permiten fiestas ni eventos', 'icon' => 'Ban'],
                ],
                'is_active' => true,
            ],
            [
                'name' => 'Villa Costera Roatán Sunset',
                'listing_type' => PropertyListingType::Rent,
                'price' => 3500.00,
                'currency' => PropertyCurrency::Usd,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 920.00,
                'construction_area_m2' => 360.00,
                'bedrooms' => 4,
                'bathrooms' => 4.5,
                'floors' => 2,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Piscina infinita frente al mar', 'icon' => 'Waves'],
                    ['label' => 'Deck privado con pérgola', 'icon' => 'Sun'],
                    ['label' => 'Generador eléctrico automático', 'icon' => 'Zap'],
                ],
                'rental_rules' => [
                    ['label' => 'Estancia mínima de 6 meses', 'icon' => 'Clock'],
                    ['label' => 'Prohibido subarrendar la propiedad', 'icon' => 'ShieldAlert'],
                    ['label' => 'Incluye limpieza de piscina semanal', 'icon' => 'CheckCircle2'],
                ],
                'is_active' => true,
            ],
            [
                'name' => 'Apartamento Torre Metrópolis',
                'listing_type' => PropertyListingType::Rent,
                'price' => 46000.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 260.00,
                'construction_area_m2' => 180.00,
                'bedrooms' => 3,
                'bathrooms' => 3.0,
                'floors' => 1,
                'garage_capacity' => 2,
                'amenities' => [
                    ['label' => 'Sky lounge y salón de eventos', 'icon' => 'Building2'],
                    ['label' => 'Seguridad privada 24/7', 'icon' => 'ShieldCheck'],
                    ['label' => 'Estacionamiento techado', 'icon' => 'Car'],
                ],
                'rental_rules' => [
                    ['label' => 'Contrato mínimo de 12 meses', 'icon' => 'Calendar'],
                    ['label' => 'Cuota de condominio incluida', 'icon' => 'Receipt'],
                ],
                'is_active' => true,
            ],
            [
                'name' => 'Residencia Campestre Santa Lucía',
                'listing_type' => PropertyListingType::Rent,
                'price' => 32000.00,
                'currency' => PropertyCurrency::Hnl,
                'has_deal' => false,
                'deal_price' => null,
                'area_v2' => 980.00,
                'construction_area_m2' => null,
                'bedrooms' => 3,
                'bathrooms' => 2.5,
                'floors' => 2,
                'garage_capacity' => 3,
                'amenities' => [
                    ['label' => 'Entorno ecológico rodeado de árboles', 'icon' => 'Trees'],
                    ['label' => 'Chimenea de piedra', 'icon' => 'Flame'],
                    ['label' => 'Porche panorámico', 'icon' => 'Compass'],
                ],
                'rental_rules' => [
                    ['label' => 'Se permiten mascotas en área exterior', 'icon' => 'PawPrint'],
                    ['label' => 'Depósito de garantía de 1 mes', 'icon' => 'KeyRound'],
                ],
                'is_active' => false,
            ],
        ];
    }
}
