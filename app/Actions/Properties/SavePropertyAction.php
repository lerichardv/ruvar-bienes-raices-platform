<?php

declare(strict_types=1);

namespace App\Actions\Properties;

use App\Enums\AreaUnit;
use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\User;
use App\Support\PropertyAreaConverter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SavePropertyAction
{
    /**
     * Create or update a property along with its normalized dimensions, tags, and gallery images.
     *
     * @param  array<string, mixed>  $validated
     * @param  list<UploadedFile>  $newImages
     */
    public function execute(
        array $validated,
        array $newImages,
        User $actor,
        ?Property $property = null,
    ): Property {
        return DB::transaction(function () use ($validated, $newImages, $actor, $property): Property {
            $listingType = PropertyListingType::from((string) $validated['listing_type']);
            $currency = PropertyCurrency::from((string) $validated['currency']);
            $sourceUnit = AreaUnit::tryFrom((string) ($validated['area_source_unit'] ?? 'v2')) ?? AreaUnit::SquareVaras;

            $areas = PropertyAreaConverter::normalize(
                sourceUnit: $sourceUnit,
                areaV2: isset($validated['area_v2']) ? (float) $validated['area_v2'] : null,
                areaM2: isset($validated['area_m2']) ? (float) $validated['area_m2'] : null,
            );

            $amenities = $this->normalizeTagItems($validated['amenities'] ?? []);
            $rentalRules = $listingType === PropertyListingType::Rent
                ? $this->normalizeTagItems($validated['rental_rules'] ?? [])
                : null;

            $rawConstructionArea = $validated['construction_area_m2'] ?? null;
            $constructionArea = is_numeric($rawConstructionArea)
                ? round((float) $rawConstructionArea, 2)
                : null;

            $hasDeal = (bool) ($validated['has_deal'] ?? false);
            $rawDealPrice = $validated['deal_price'] ?? null;
            $dealPrice = $hasDeal && is_numeric($rawDealPrice)
                ? round((float) $rawDealPrice, 2)
                : null;

            $attributes = [
                'name' => trim((string) $validated['name']),
                'listing_type' => $listingType,
                'price' => round((float) $validated['price'], 2),
                'currency' => $currency,
                'has_deal' => $hasDeal,
                'deal_price' => $dealPrice,
                'area_v2' => $areas['area_v2'],
                'area_m2' => $areas['area_m2'],
                'construction_area_m2' => $constructionArea,
                'bedrooms' => (int) $validated['bedrooms'],
                'bathrooms' => round((float) $validated['bathrooms'], 1),
                'floors' => (int) $validated['floors'],
                'garage_capacity' => (int) $validated['garage_capacity'],
                'amenities' => $amenities,
                'rental_rules' => $rentalRules,
                'is_active' => (bool) ($validated['is_active'] ?? true),
                'updated_by' => $actor->id,
            ];

            if ($property === null) {
                $attributes['slug'] = $this->generateUniqueSlug((string) $attributes['name']);
                $attributes['created_by'] = $actor->id;
                $property = Property::create($attributes);
            } else {
                if ($property->name !== $attributes['name']) {
                    $attributes['slug'] = $this->generateUniqueSlug((string) $attributes['name'], $property->id);
                }
                $property->update($attributes);
            }

            $this->syncImages(
                property: $property,
                newImages: $newImages,
                deletedImageIds: $this->extractIntList($validated['deleted_image_ids'] ?? []),
                existingImageOrder: $this->extractIntList($validated['existing_image_order'] ?? []),
                imageOrder: $this->extractStringList($validated['image_order'] ?? []),
                coverSelection: isset($validated['cover_selection']) ? (string) $validated['cover_selection'] : null,
            );

            return $property->fresh(['images']) ?? $property;
        });
    }

    /**
     * Normalize amenities or rental rules into a clean list of labeled items with optional icon names.
     *
     * @return list<array{label: string, icon: string|null}>
     */
    private function normalizeTagItems(mixed $items): array
    {
        if (! is_array($items)) {
            return [];
        }

        $normalized = [];

        foreach ($items as $item) {
            if (! is_array($item)) {
                continue;
            }

            $label = trim((string) ($item['label'] ?? ''));

            if ($label === '') {
                continue;
            }

            $rawIcon = $item['icon'] ?? null;
            $icon = is_string($rawIcon) && trim($rawIcon) !== '' ? trim($rawIcon) : null;

            $normalized[] = [
                'label' => $label,
                'icon' => $icon,
            ];
        }

        return $normalized;
    }

    /**
     * Synchronize deletions, reordering, new uploads, and cover selection for property images.
     *
     * @param  list<UploadedFile>  $newImages
     * @param  list<int>  $deletedImageIds
     * @param  list<int>  $existingImageOrder
     * @param  list<string>  $imageOrder
     */
    private function syncImages(
        Property $property,
        array $newImages,
        array $deletedImageIds,
        array $existingImageOrder,
        array $imageOrder,
        ?string $coverSelection,
    ): void {
        if ($deletedImageIds !== []) {
            $imagesToDelete = $property->images()->whereIn('id', $deletedImageIds)->get();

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
                $updated = $property->images()
                    ->where('id', $imageId)
                    ->update(['sort_order' => $nextOrder]);

                if ($updated > 0) {
                    $nextOrder++;
                }
            }
        } elseif ($imageOrder === []) {
            $nextOrder = (int) ($property->images()->max('sort_order') ?? -1) + 1;
        }

        /** @var array<int, PropertyImage> $createdImagesByUploadIndex */
        $createdImagesByUploadIndex = [];

        foreach ($newImages as $index => $file) {
            $storedPath = $file->store("properties/{$property->id}", 'public');

            if ($storedPath === false) {
                continue;
            }

            $createdImagesByUploadIndex[$index] = $property->images()->create([
                'disk' => 'public',
                'path' => $storedPath,
                'original_name' => $file->getClientOriginalName(),
                'sort_order' => $nextOrder,
                'is_cover' => false,
            ]);

            $nextOrder++;
        }

        if ($imageOrder !== []) {
            $this->applyUnifiedImageOrder($property, $imageOrder, $createdImagesByUploadIndex);
        }

        $this->assignCoverImage($property, $createdImagesByUploadIndex, $coverSelection);
    }

    /**
     * Apply unified drag-and-drop ordering across existing and newly uploaded images.
     *
     * @param  list<string>  $imageOrder
     * @param  array<int, PropertyImage>  $createdImagesByUploadIndex
     */
    private function applyUnifiedImageOrder(
        Property $property,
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
                    $createdId = $createdImagesByUploadIndex[$uploadIndex]->id;
                    if (! in_array($createdId, $orderedIds, true)) {
                        $orderedIds[] = $createdId;
                    }
                }
            }
        }

        $remainingIds = $property->images()
            ->whereNotIn('id', $orderedIds)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->pluck('id')
            ->all();

        $finalOrder = [...$orderedIds, ...$remainingIds];

        foreach ($finalOrder as $position => $imageId) {
            $property->images()
                ->where('id', $imageId)
                ->update(['sort_order' => $position]);
        }
    }

    /**
     * Ensure exactly one cover image is selected when images exist.
     *
     * @param  array<int, PropertyImage>  $createdImagesByUploadIndex
     */
    private function assignCoverImage(
        Property $property,
        array $createdImagesByUploadIndex,
        ?string $coverSelection,
    ): void {
        $allImages = $property->images()->orderBy('sort_order')->orderBy('id')->get();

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
                $targetImageId = $createdImagesByUploadIndex[$uploadIndex]->id;
            }
        }

        if ($targetImageId === null) {
            $existingCover = $allImages->firstWhere('is_cover', true);
            $fallbackImage = $existingCover ?? $allImages->first();
            $targetImageId = $fallbackImage->id;
        }

        $property->images()->update(['is_cover' => false]);
        $property->images()->where('id', $targetImageId)->update(['is_cover' => true]);
    }

    /**
     * Extract a clean list of positive integers from request input.
     *
     * @return list<int>
     */
    private function extractIntList(mixed $values): array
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
    private function extractStringList(mixed $values): array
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
     * Generate a unique URL-safe slug for the property.
     */
    private function generateUniqueSlug(string $name, ?int $ignorePropertyId = null): string
    {
        $baseSlug = Str::slug($name);

        if ($baseSlug === '') {
            $baseSlug = 'propiedad';
        }

        $slug = $baseSlug;
        $counter = 1;

        while (
            Property::withTrashed()
                ->where('slug', $slug)
                ->when($ignorePropertyId !== null, fn ($query) => $query->where('id', '!=', $ignorePropertyId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
