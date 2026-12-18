<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\SettingType;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Database\Seeders\SettingSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SettingManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
        $this->seed(SettingSeeder::class);
    }

    public function test_seeder_populates_organization_phone_and_email_and_renders_configuration_page(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $response = $this->actingAs($admin)->get(route('configuration.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/configuration/index')
            ->has('settings', 4)
            ->where('settings.0.key', 'phone')
            ->where('settings.0.type', 'string')
            ->where('settings.1.key', 'whatsapp_numbers')
            ->where('settings.1.type', 'object')
            ->where('settings.2.key', 'email')
            ->where('settings.2.type', 'string')
            ->where('settings.3.key', 'notifications_email')
            ->where('settings.3.type', 'string')
            ->where('can.manage', true)
        );
    }

    public function test_seeder_preserves_existing_values_when_re_run(): void
    {
        $phoneSetting = Setting::where('key', 'phone')->firstOrFail();
        $phoneSetting->update(['value' => '+504 8888-1234']);

        $this->seed(SettingSeeder::class);

        $this->assertSame('+504 8888-1234', $phoneSetting->fresh()->value);
    }

    public function test_admin_can_update_settings_of_every_supported_type_without_changing_key_or_type(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $phone = Setting::where('key', 'phone')->firstOrFail();
        $intSetting = Setting::factory()->create([
            'key' => 'max_featured',
            'label' => 'Máximo destacados',
            'type' => SettingType::Integer,
            'value' => '6',
        ]);
        $boolSetting = Setting::factory()->create([
            'key' => 'show_banner',
            'label' => 'Mostrar banner',
            'type' => SettingType::Boolean,
            'value' => '0',
        ]);
        $objectSetting = Setting::factory()->create([
            'key' => 'social_links',
            'label' => 'Redes Sociales',
            'type' => SettingType::Object,
            'value' => '{"instagram":""}',
        ]);
        $imageSetting = Setting::factory()->create([
            'key' => 'og_cover',
            'label' => 'Imagen OG',
            'type' => SettingType::Image,
            'value' => null,
        ]);
        $fileSetting = Setting::factory()->create([
            'key' => 'brochure_pdf',
            'label' => 'Brochure Corporativo',
            'type' => SettingType::File,
            'value' => null,
        ]);

        // Update string (and verify key/type tampering is ignored)
        $this->actingAs($admin)
            ->put(route('configuration.update', $phone), [
                'key' => 'hacked_key',
                'type' => 'int',
                'value' => '+504 9988-7766',
            ])
            ->assertRedirect(route('configuration.index'));

        $phone->refresh();
        $this->assertSame('phone', $phone->key);
        $this->assertSame(SettingType::String, $phone->type);
        $this->assertSame('+504 9988-7766', $phone->value);

        // Update integer
        $this->actingAs($admin)
            ->put(route('configuration.update', $intSetting), ['value' => '12'])
            ->assertRedirect(route('configuration.index'));
        $this->assertSame('12', $intSetting->fresh()->value);

        // Update boolean
        $this->actingAs($admin)
            ->put(route('configuration.update', $boolSetting), ['value' => true])
            ->assertRedirect(route('configuration.index'));
        $this->assertSame('1', $boolSetting->fresh()->value);

        // Update object from JSON string
        $this->actingAs($admin)
            ->put(route('configuration.update', $objectSetting), [
                'value' => '{"instagram":"https://instagram.com/ruvar"}',
            ])
            ->assertRedirect(route('configuration.index'));
        $this->assertSame(
            ['instagram' => 'https://instagram.com/ruvar'],
            $objectSetting->fresh()->resolvedValue(),
        );

        // Update image
        $this->actingAs($admin)
            ->put(route('configuration.update', $imageSetting), [
                'file' => UploadedFile::fake()->image('og.png', 1200, 630),
            ])
            ->assertRedirect(route('configuration.index'));
        $imageSetting->refresh();
        $this->assertNotNull($imageSetting->value);
        Storage::disk('public')->assertExists($imageSetting->value);

        // Update file
        $this->actingAs($admin)
            ->put(route('configuration.update', $fileSetting), [
                'file' => UploadedFile::fake()->create('brochure.pdf', 100, 'application/pdf'),
            ])
            ->assertRedirect(route('configuration.index'));
        $fileSetting->refresh();
        $this->assertNotNull($fileSetting->value);
        Storage::disk('public')->assertExists($fileSetting->value);
    }

    public function test_typed_validation_rejects_mismatched_values(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();

        $email = Setting::where('key', 'email')->firstOrFail();
        $notificationsEmail = Setting::where('key', 'notifications_email')->firstOrFail();
        $intSetting = Setting::factory()->create([
            'key' => 'items_limit',
            'type' => SettingType::Integer,
            'value' => '5',
        ]);
        $objectSetting = Setting::factory()->create([
            'key' => 'hours',
            'type' => SettingType::Object,
            'value' => '{}',
        ]);

        $this->actingAs($admin)
            ->put(route('configuration.update', $email), ['value' => 'not-an-email'])
            ->assertSessionHasErrors('value');

        $this->actingAs($admin)
            ->put(route('configuration.update', $notificationsEmail), ['value' => 'bad-notifications-email'])
            ->assertSessionHasErrors('value');

        $this->actingAs($admin)
            ->put(route('configuration.update', $intSetting), ['value' => 'abc'])
            ->assertSessionHasErrors('value');

        $this->actingAs($admin)
            ->put(route('configuration.update', $objectSetting), ['value' => '{bad json'])
            ->assertSessionHasErrors('value');
    }

    public function test_admin_can_update_whatsapp_numbers_and_shares_them_publicly(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $whatsappSetting = Setting::where('key', 'whatsapp_numbers')->firstOrFail();

        $payload = [
            ['country_code' => '+504', 'number' => '99887766'],
            ['country_code' => '+1', 'number' => '3055551234'],
        ];

        $this->actingAs($admin)
            ->put(route('configuration.update', $whatsappSetting), [
                'value' => json_encode($payload),
            ])
            ->assertRedirect(route('configuration.index'));

        $contactMap = Setting::publicContactMap();

        $this->assertSame($payload, $contactMap['whatsapp_numbers']);
    }

    public function test_whatsapp_numbers_rejects_non_numeric_phone_values(): void
    {
        $admin = User::where('email', 'ricardo.valladares.triminio@gmail.com')->firstOrFail();
        $whatsappSetting = Setting::where('key', 'whatsapp_numbers')->firstOrFail();

        $this->actingAs($admin)
            ->put(route('configuration.update', $whatsappSetting), [
                'value' => json_encode([
                    ['country_code' => '+504', 'number' => '9988-abc'],
                ]),
            ])
            ->assertSessionHasErrors('value.0.number');

        $this->actingAs($admin)
            ->put(route('configuration.update', $whatsappSetting), [
                'value' => json_encode([
                    ['country_code' => '504', 'number' => '99887766'],
                ]),
            ])
            ->assertSessionHasErrors('value.0.country_code');
    }
}
