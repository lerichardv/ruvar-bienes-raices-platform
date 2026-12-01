<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

final class GalleryImageSyncer
{
    /**
     * Synchronize deletions, reordering, new uploads, and cover selection for gallery images.
     *
     * @param  callable(): HasMany<covariant Model, covariant Model>  $relationFactory
     * @param  list<UploadedFile>  $newImages
     * @param  list<int>  $deletedImageIds
     * @param  list<int>  $existingImageOrder
     * @param  list<string>  $imageOrder
     */
    public static function sync(
        callable $relationFactory,
        string $storageDirectory,
        array $newImages,
        array $deletedImageIds,
        array $existingImageOrder,
        array $imageOrder,
        ?string $coverSelection,
    ): void {
        if ($deletedImageIds !== []) {
            $imagesToDelete = $relationFactory()->whereIn('id', $deletedImageIds)->get();

            foreach ($imagesToDelete as $image) {
                if ($image->disk !== 'asset') {
                    Storage::disk($image->disk)->delete($image->path);
                }
                $image->delete();
            }
        }

        $nextOrder = 0;

        if ($imageOrder === [] && $existingImageOrder !== []) {
            foreach ($existingImageOrder as $imageId) {
                $updated = $relationFactory()
                    ->where('id', $imageId)
                    ->update(['sort_order' => $nextOrder]);

                if ($updated > 0) {
                    $nextOrder++;
                }
            }
        } elseif ($imageOrder === []) {
            $nextOrder = (int) ($relationFactory()->max('sort_order') ?? -1) + 1;
        }

        /** @var array<int, Model> $createdImagesByUploadIndex */
        $createdImagesByUploadIndex = [];

        foreach ($newImages as $index => $file) {
            $storedPath = $file->store($storageDirectory, 'public');

            if ($storedPath === false) {
                continue;
            }

            $createdImagesByUploadIndex[$index] = $relationFactory()->create([
                'disk' => 'public',
                'path' => $storedPath,
                'original_name' => $file->getClientOriginalName(),
                'sort_order' => $nextOrder,
                'is_cover' => false,
            ]);

            $nextOrder++;
        }

        if ($imageOrder !== []) {
            self::applyUnifiedImageOrder($relationFactory, $imageOrder, $createdImagesByUploadIndex);
        }

        self::assignCoverImage($relationFactory, $createdImagesByUploadIndex, $coverSelection);
    }

    /**
     * Extract a clean list of positive integers from request input.
     *
     * @return list<int>
     */
    public static function extractIntList(mixed $values): array
    {
        if (! is_array($values)) {
            return [];
        }

        $result = [];

        foreach ($values as $value) {
            $intValue = (int) $value;
            if ($intValue > 0) {
                $result[] = $intValue;
            }
        }

        return $result;
    }

    /**
     * Extract a clean list of non-empty strings from request input.
     *
     * @return list<string>
     */
    public static function extractStringList(mixed $values): array
    {
        if (! is_array($values)) {
            return [];
        }

        $result = [];

        foreach ($values as $value) {
            if (! is_string($value)) {
                continue;
            }

            $trimmed = trim($value);
            if ($trimmed !== '') {
                $result[] = $trimmed;
            }
        }

        return $result;
    }

    /**
     * Apply unified drag-and-drop ordering across existing and newly uploaded images.
     *
     * @param  callable(): HasMany<covariant Model, covariant Model>  $relationFactory
     * @param  list<string>  $imageOrder
     * @param  array<int, Model>  $createdImagesByUploadIndex
     */
    private static function applyUnifiedImageOrder(
        callable $relationFactory,
        array $imageOrder,
        array $createdImagesByUploadIndex,
    ): void {
        $orderedIds = [];

        foreach ($imageOrder as $token) {
            if (str_starts_with($token, 'existing:')) {
                $imageId = (int) substr($token, strlen('existing:'));
                if ($imageId > 0 && ! in_array($imageId, $orderedIds, true)) {
                    $orderedIds[] = $imageId;
                }
            } elseif (str_starts_with($token, 'new:')) {
                $uploadIndex = (int) substr($token, strlen('new:'));
                if (isset($createdImagesByUploadIndex[$uploadIndex])) {
                    $createdId = (int) $createdImagesByUploadIndex[$uploadIndex]->getKey();
                    if (! in_array($createdId, $orderedIds, true)) {
                        $orderedIds[] = $createdId;
                    }
                }
            }
        }

        $remainingIds = $relationFactory()
            ->whereNotIn('id', $orderedIds)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->pluck('id')
            ->all();

        $finalOrder = [...$orderedIds, ...$remainingIds];

        foreach ($finalOrder as $position => $imageId) {
            $relationFactory()
                ->where('id', $imageId)
                ->update(['sort_order' => $position]);
        }
    }

    /**
     * Ensure exactly one cover image is selected when images exist.
     *
     * @param  callable(): HasMany<covariant Model, covariant Model>  $relationFactory
     * @param  array<int, Model>  $createdImagesByUploadIndex
     */
    private static function assignCoverImage(
        callable $relationFactory,
        array $createdImagesByUploadIndex,
        ?string $coverSelection,
    ): void {
        $allImages = $relationFactory()->orderBy('sort_order')->orderBy('id')->get();

        if ($allImages->isEmpty()) {
            return;
        }

        $targetImageId = null;

        if ($coverSelection !== null && str_starts_with($coverSelection, 'existing:')) {
            $candidateId = (int) substr($coverSelection, strlen('existing:'));
            if ($allImages->contains('id', $candidateId)) {
                $targetImageId = $candidateId;
            }
        } elseif ($coverSelection !== null && str_starts_with($coverSelection, 'new:')) {
            $uploadIndex = (int) substr($coverSelection, strlen('new:'));
            if (isset($createdImagesByUploadIndex[$uploadIndex])) {
                $targetImageId = (int) $createdImagesByUploadIndex[$uploadIndex]->getKey();
            }
        }

        if ($targetImageId === null) {
            $existingCover = $allImages->firstWhere('is_cover', true);
            $fallbackImage = $existingCover ?? $allImages->first();
            $targetImageId = (int) $fallbackImage->getKey();
        }

        $relationFactory()->update(['is_cover' => false]);
        $relationFactory()->where('id', $targetImageId)->update(['is_cover' => true]);
    }
}
