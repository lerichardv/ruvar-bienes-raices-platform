<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\SettingType;
use Database\Factories\SettingFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property string $key
 * @property string $label
 * @property string|null $description
 * @property string $group
 * @property SettingType $type
 * @property string|null $value
 * @property string|null $disk
 * @property string|null $original_name
 * @property array<string, mixed>|null $meta
 * @property int $sort_order
 * @property int|null $updated_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string|null $file_url
 */
class Setting extends Model
{
    /** @use HasFactory<SettingFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'key',
        'label',
        'description',
        'group',
        'type',
        'value',
        'disk',
        'original_name',
        'meta',
        'sort_order',
        'updated_by',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => SettingType::class,
            'meta' => 'array',
            'sort_order' => 'integer',
        ];
    }

    /**
     * Get the user who last updated this setting.
     *
     * @return BelongsTo<User, $this>
     */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Get the public URL for image or file settings.
     *
     * @return Attribute<string|null, never>
     */
    protected function fileUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! in_array($this->type, [SettingType::Image, SettingType::File], true)) {
                return null;
            }

            if ($this->value === null || $this->value === '') {
                return null;
            }

            if ($this->disk === 'asset') {
                return asset($this->value);
            }

            return Storage::disk($this->disk ?: 'public')->url($this->value);
        });
    }

    /**
     * Resolve the typed value for presentation or runtime consumption.
     */
    public function resolvedValue(): mixed
    {
        return match ($this->type) {
            SettingType::Integer => $this->value !== null && $this->value !== '' ? (int) $this->value : null,
            SettingType::Boolean => $this->value === '1' || $this->value === 'true',
            SettingType::Object => $this->decodeObjectValue(),
            SettingType::Image, SettingType::File => $this->file_url,
            default => $this->value,
        };
    }

    /**
     * Fetch public contact settings safely for shared Inertia props.
     *
     * @return array{phone: string|null, email: string|null}
     */
    public static function publicContactMap(): array
    {
        if (! Schema::hasTable('settings')) {
            return [
                'phone' => null,
                'email' => null,
            ];
        }

        $rows = self::query()
            ->whereIn('key', ['phone', 'email'])
            ->get()
            ->keyBy('key');

        $phone = $rows->get('phone')?->value;
        $email = $rows->get('email')?->value;

        return [
            'phone' => is_string($phone) && trim($phone) !== '' ? trim($phone) : null,
            'email' => is_string($email) && trim($email) !== '' ? trim($email) : null,
        ];
    }

    /**
     * Fetch the configured notification recipient email address, falling back to mail config.
     */
    public static function notificationEmail(): ?string
    {
        if (Schema::hasTable('settings')) {
            $setting = self::query()
                ->where('key', 'notifications_email')
                ->first(['value']);

            if ($setting !== null) {
                return is_string($setting->value) && trim($setting->value) !== ''
                    ? trim($setting->value)
                    : null;
            }
        }

        $fallback = config('mail.admin.address');

        return is_string($fallback) && trim($fallback) !== '' ? trim($fallback) : null;
    }

    /**
     * Decode JSON object setting safely.
     *
     * @return array<string, mixed>|null
     */
    private function decodeObjectValue(): ?array
    {
        if ($this->value === null || trim($this->value) === '') {
            return null;
        }

        $decoded = json_decode($this->value, true);

        return is_array($decoded) ? $decoded : null;
    }
}
