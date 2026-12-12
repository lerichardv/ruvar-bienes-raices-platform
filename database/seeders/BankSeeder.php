<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Bank;
use Illuminate\Database\Seeder;

class BankSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $banks = [
            [
                'name' => 'BAC Credomatic',
                'slug' => 'bac-credomatic',
                'annual_interest_rate' => 10.500,
                'min_down_payment_percent' => 10.00,
                'default_term_years' => 20,
                'max_term_years' => 30,
                'notes' => 'Financiamiento habitacional con aprobación ágil y plazos de hasta 30 años.',
                'sort_order' => 1,
            ],
            [
                'name' => 'Banco Atlántida',
                'slug' => 'banco-atlantida',
                'annual_interest_rate' => 10.250,
                'min_down_payment_percent' => 10.00,
                'default_term_years' => 20,
                'max_term_years' => 30,
                'notes' => 'Préstamos hipotecarios para compra de vivienda nueva o usada.',
                'sort_order' => 2,
            ],
            [
                'name' => 'Banco Ficohsa',
                'slug' => 'banco-ficohsa',
                'annual_interest_rate' => 10.750,
                'min_down_payment_percent' => 15.00,
                'default_term_years' => 20,
                'max_term_years' => 25,
                'notes' => 'Soluciones hipotecarias residenciales e inversión patrimonial.',
                'sort_order' => 3,
            ],
            [
                'name' => 'Banpaís',
                'slug' => 'banpais',
                'annual_interest_rate' => 10.000,
                'min_down_payment_percent' => 10.00,
                'default_term_years' => 20,
                'max_term_years' => 25,
                'notes' => 'Crédito vivienda con cuotas niveladas y evaluación personalizada.',
                'sort_order' => 4,
            ],
            [
                'name' => 'Fondos Banhprovi',
                'slug' => 'fondos-banhprovi',
                'annual_interest_rate' => 7.000,
                'min_down_payment_percent' => 10.00,
                'default_term_years' => 20,
                'max_term_years' => 30,
                'notes' => 'Tasa preferencial referencial para vivienda elegible bajo programa Banhprovi.',
                'sort_order' => 5,
            ],
        ];

        foreach ($banks as $data) {
            Bank::firstOrCreate(
                ['slug' => $data['slug']],
                [
                    ...$data,
                    'is_active' => true,
                ],
            );
        }
    }
}
