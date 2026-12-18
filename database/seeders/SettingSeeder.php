<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\SettingType;
use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $definitions = [
            [
                'key' => 'phone',
                'label' => 'Teléfono / WhatsApp de Contacto',
                'description' => 'Número institucional utilizado por el botón Contactar para dirigir a WhatsApp desde el sitio web.',
                'group' => 'contacto',
                'type' => SettingType::String,
                'default_value' => '+504 9999-9999',
                'meta' => [
                    'input_type' => 'tel',
                    'placeholder' => '+504 9999-9999',
                ],
                'sort_order' => 1,
            ],
            [
                'key' => 'whatsapp_numbers',
                'label' => 'Números de WhatsApp (Rotación)',
                'description' => 'Lista de números de WhatsApp que se alternan automáticamente en cada clic del botón flotante en la esquina inferior derecha.',
                'group' => 'contacto',
                'type' => SettingType::Object,
                'default_value' => '[]',
                'meta' => [
                    'input_type' => 'whatsapp_numbers',
                ],
                'sort_order' => 2,
            ],
            [
                'key' => 'email',
                'label' => 'Correo Electrónico Institucional',
                'description' => 'Correo oficial de contacto mostrado públicamente en el sitio web de RUVAR Bienes Raíces.',
                'group' => 'contacto',
                'type' => SettingType::String,
                'default_value' => 'contacto@ruvarbienesraices.com',
                'meta' => [
                    'input_type' => 'email',
                    'placeholder' => 'contacto@ruvarbienesraices.com',
                ],
                'sort_order' => 3,
            ],
            [
                'key' => 'notifications_email',
                'label' => 'Correo para Notificaciones',
                'description' => 'Correo electrónico donde se reciben las notificaciones de nuevas solicitudes enviadas desde el formulario del sitio web.',
                'group' => 'notificaciones',
                'type' => SettingType::String,
                'default_value' => 'contacto@ruvarbienesraices.com',
                'meta' => [
                    'input_type' => 'email',
                    'placeholder' => 'notificaciones@ruvarbienesraices.com',
                ],
                'sort_order' => 4,
            ],
        ];

        foreach ($definitions as $definition) {
            $setting = Setting::firstOrNew(['key' => $definition['key']]);

            $setting->label = $definition['label'];
            $setting->description = $definition['description'];
            $setting->group = $definition['group'];
            $setting->type = $definition['type'];
            $setting->meta = $definition['meta'];
            $setting->sort_order = $definition['sort_order'];

            if (! $setting->exists) {
                $setting->value = $definition['default_value'];
            }

            $setting->save();
        }
    }
}
