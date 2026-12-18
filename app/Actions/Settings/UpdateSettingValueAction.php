<?php

declare(strict_types=1);

namespace App\Actions\Settings;

use App\Enums\SettingType;
use App\Models\Setting;
use App\Models\User;
use App\Services\Media\ImageOptimizationService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class UpdateSettingValueAction
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}

    /**
     * Update only the value (and file/disk when applicable) of an existing seeder-defined setting.
     *
     * @param  array<string, mixed>  $validated
     */
    public function execute(
        Setting $setting,
        array $validated,
        ?UploadedFile $uploadedFile,
        User $actor,
    ): Setting {
        return DB::transaction(function () use ($setting, $validated, $uploadedFile, $actor): Setting {
            if (in_array($setting->type, [SettingType::Image, SettingType::File], true)) {
                $clearFile = (bool) ($validated['clear_file'] ?? false);

                if ($uploadedFile !== null) {
                    $storedPath = $setting->type === SettingType::Image
                        ? $this->imageOptimizer->optimizeAndStore($uploadedFile, "settings/{$setting->key}", 'public')
                        : $uploadedFile->store("settings/{$setting->key}", 'public');

                    if ($storedPath === false) {
                        throw new RuntimeException('No se pudo almacenar el archivo de configuración.');
                    }

                    if ($setting->value !== null && $setting->disk !== 'asset' && $setting->disk !== null) {
                        Storage::disk($setting->disk)->delete($setting->value);
                    }

                    $setting->value = $storedPath;
                    $setting->disk = 'public';
                    $setting->original_name = $uploadedFile->getClientOriginalName();
                } elseif ($clearFile) {
                    if ($setting->value !== null && $setting->disk !== 'asset' && $setting->disk !== null) {
                        Storage::disk($setting->disk)->delete($setting->value);
                    }

                    $setting->value = null;
                    $setting->disk = null;
                    $setting->original_name = null;
                }
            } elseif ($setting->type === SettingType::Boolean) {
                $setting->value = ((bool) ($validated['value'] ?? false)) ? '1' : '0';
            } elseif ($setting->type === SettingType::Integer) {
                $rawValue = $validated['value'] ?? null;
                $setting->value = $rawValue !== null ? (string) ((int) $rawValue) : null;
            } elseif ($setting->type === SettingType::Object) {
                $rawObject = $validated['value'] ?? null;
                $setting->value = is_array($rawObject)
                    ? (string) json_encode($rawObject, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
                    : null;
            } else {
                $rawText = $validated['value'] ?? null;
                $trimmed = is_string($rawText) ? trim($rawText) : null;
                $setting->value = $trimmed !== '' ? $trimmed : null;
            }

            $setting->updated_by = $actor->id;
            $setting->save();

            return $setting->fresh() ?? $setting;
        });
    }
}
