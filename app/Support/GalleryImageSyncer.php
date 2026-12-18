<?php

declare(strict_types=1);

namespace App\Support;

use App\Services\Media\ImageOptimizationService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

final class GalleryImageSyncer
{
    /**
     * Synchronize deletions, reordering, new uploads (images & videos), external video links,
     * optional video thumbnails, and cover selection for gallery items.
     *
     * @param  callable(): HasMany<covariant Model, covariant Model>  $relationFactory
     * @param  list<UploadedFile>  $newImages
     * @param  list<int>  $deletedImageIds
     * @param  list<int>  $existingImageOrder
     * @param  list<string>  $imageOrder
     * @param  list<UploadedFile>  $newVideos
     * @param  list<string>  $videoLinks
     * @param  array<string, UploadedFile>  $videoThumbnails
     */
    public static function sync(
        callable $relationFactory,
        string $storageDirectory,
        array $newImages,
        array $deletedImageIds,
        array $existingImageOrder,
        array $imageOrder,
        ?string $coverSelection,
        array $newVideos = [],
        array $videoLinks = [],
        array $videoThumbnails = [],
    ): void {
        if ($deletedImageIds !== []) {
            $itemsToDelete = $relationFactory()->whereIn('id', $deletedImageIds)->get();

            foreach ($itemsToDelete as $item) {
                if ($item->disk !== 'asset' && is_string($item->path) && $item->path !== '') {
                    Storage::disk($item->disk)->delete($item->path);
                }
                if (
                    is_string($item->thumbnail_path ?? null)
                    && $item->thumbnail_path !== ''
                    && ($item->thumbnail_disk ?? 'public') !== 'asset'
                ) {
                    Storage::disk($item->thumbnail_disk ?? 'public')->delete($item->thumbnail_path);
                }
                $item->delete();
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

        /** @var array<string, Model> $createdByToken */
        $createdByToken = [];
        $imageOptimizer = app(ImageOptimizationService::class);

        foreach ($newImages as $index => $file) {
            $storedPath = $imageOptimizer->optimizeAndStore($file, $storageDirectory, 'public');

            $createdByToken["new:{$index}"] = $relationFactory()->create([
                'disk' => 'public',
                'media_type' => 'image',
                'path' => $storedPath,
                'original_name' => $file->getClientOriginalName(),
                'sort_order' => $nextOrder++,
                'is_cover' => false,
            ]);
        }

        foreach ($newVideos as $index => $file) {
            $storedPath = $file->store($storageDirectory, 'public');

            if ($storedPath === false) {
                continue;
            }

            $createdByToken["video_upload:{$index}"] = $relationFactory()->create([
                'disk' => 'public',
                'media_type' => 'video_upload',
                'path' => $storedPath,
                'original_name' => $file->getClientOriginalName(),
                'sort_order' => $nextOrder++,
                'is_cover' => false,
            ]);
        }

        foreach ($videoLinks as $index => $url) {
            $trimmedUrl = trim($url);
            if ($trimmedUrl === '') {
                continue;
            }

            $createdByToken["video_link:{$index}"] = $relationFactory()->create([
                'disk' => 'external',
                'media_type' => 'video_link',
                'path' => null,
                'external_url' => $trimmedUrl,
                'original_name' => self::extractLinkLabel($trimmedUrl),
                'sort_order' => $nextOrder++,
                'is_cover' => false,
            ]);
        }

        foreach ($videoThumbnails as $token => $thumbFile) {
            if (! $thumbFile instanceof UploadedFile) {
                continue;
            }

            $targetModel = null;
            if (isset($createdByToken[$token])) {
                $targetModel = $createdByToken[$token];
            } elseif (str_starts_with($token, 'existing:')) {
                $existingId = (int) substr($token, strlen('existing:'));
                if ($existingId > 0) {
                    $targetModel = $relationFactory()->where('id', $existingId)->first();
                }
            }

            if ($targetModel === null) {
                continue;
            }

            $thumbPath = $imageOptimizer->optimizeAndStore(
                $thumbFile,
                "{$storageDirectory}/thumbnails",
                'public',
            );

            if (
                is_string($targetModel->thumbnail_path ?? null)
                && $targetModel->thumbnail_path !== ''
                && ($targetModel->thumbnail_disk ?? 'public') !== 'asset'
            ) {
                Storage::disk($targetModel->thumbnail_disk ?? 'public')->delete($targetModel->thumbnail_path);
            }

            $targetModel->update([
                'thumbnail_disk' => 'public',
                'thumbnail_path' => $thumbPath,
            ]);
        }

        if ($imageOrder !== []) {
            self::applyUnifiedMediaOrder($relationFactory, $imageOrder, $createdByToken);
        }

        self::assignCoverMedia($relationFactory, $createdByToken, $coverSelection);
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
     * Apply unified drag-and-drop ordering across existing and newly added gallery items.
     *
     * @param  callable(): HasMany<covariant Model, covariant Model>  $relationFactory
     * @param  list<string>  $imageOrder
     * @param  array<string, Model>  $createdByToken
     */
    private static function applyUnifiedMediaOrder(
        callable $relationFactory,
        array $imageOrder,
        array $createdByToken,
    ): void {
        $orderedIds = [];

        foreach ($imageOrder as $token) {
            if (str_starts_with($token, 'existing:')) {
                $itemId = (int) substr($token, strlen('existing:'));
                if ($itemId > 0 && ! in_array($itemId, $orderedIds, true)) {
                    $orderedIds[] = $itemId;
                }
            } elseif (isset($createdByToken[$token])) {
                $createdId = (int) $createdByToken[$token]->getKey();
                if (! in_array($createdId, $orderedIds, true)) {
                    $orderedIds[] = $createdId;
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

        foreach ($finalOrder as $position => $itemId) {
            $relationFactory()
                ->where('id', $itemId)
                ->update(['sort_order' => $position]);
        }
    }

    /**
     * Ensure a valid cover item is selected when gallery items exist.
     *
     * @param  callable(): HasMany<covariant Model, covariant Model>  $relationFactory
     * @param  array<string, Model>  $createdByToken
     */
    private static function assignCoverMedia(
        callable $relationFactory,
        array $createdByToken,
        ?string $coverSelection,
    ): void {
        $allItems = $relationFactory()->orderBy('sort_order')->orderBy('id')->get();

        if ($allItems->isEmpty()) {
            return;
        }

        $targetItemId = null;

        if ($coverSelection !== null && str_starts_with($coverSelection, 'existing:')) {
            $candidateId = (int) substr($coverSelection, strlen('existing:'));
            $candidate = $allItems->firstWhere('id', $candidateId);
            if ($candidate !== null && self::canServeAsCover($candidate)) {
                $targetItemId = $candidateId;
            }
        } elseif ($coverSelection !== null && isset($createdByToken[$coverSelection])) {
            $candidate = $allItems->firstWhere('id', (int) $createdByToken[$coverSelection]->getKey());
            if ($candidate !== null && self::canServeAsCover($candidate)) {
                $targetItemId = (int) $candidate->getKey();
            }
        }

        if ($targetItemId === null) {
            $existingCover = $allItems->first(fn (Model $item): bool => (bool) $item->is_cover && self::canServeAsCover($item));
            $fallback = $existingCover
                ?? $allItems->first(fn (Model $item): bool => self::canServeAsCover($item))
                ?? $allItems->first();
            $targetItemId = (int) $fallback->getKey();
        }

        $relationFactory()->update(['is_cover' => false]);
        $relationFactory()->where('id', $targetItemId)->update(['is_cover' => true]);
    }

    private static function canServeAsCover(Model $item): bool
    {
        if (($item->media_type ?? 'image') === 'image') {
            return true;
        }

        return is_string($item->thumbnail_path ?? null) && $item->thumbnail_path !== '';
    }

    private static function extractLinkLabel(string $url): string
    {
        $host = parse_url($url, PHP_URL_HOST);

        return is_string($host) && $host !== '' ? "Video ({$host})" : 'Video externo';
    }
}
