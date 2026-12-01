<?php

declare(strict_types=1);

namespace App\Actions\Properties;

use App\Models\Property;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ForceDeletePropertyAction
{
    /**
     * Permanently delete an archived property and remove its stored image files.
     */
    public function execute(Property $property): void
    {
        $images = $property->images()->get();

        DB::transaction(function () use ($property): void {
            $property->images()->delete();
            $property->forceDelete();
        });

        foreach ($images as $image) {
            if ($image->disk !== 'asset') {
                Storage::disk($image->disk)->delete($image->path);
            }
        }

        Storage::disk('public')->deleteDirectory("properties/{$property->id}");
    }
}
