<?php

declare(strict_types=1);

namespace App\Actions\Properties;

use App\Enums\AreaUnit;
use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Enums\PropertyType;
use App\Models\Property;
use App\Models\User;
use App\Support\GalleryImageSyncer;
use App\Support\PropertyAreaConverter;
use App\Support\TagItemNormalizer;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SavePropertyAction
{
    /**
     * Create or update a property along with its normalized dimensions, tags, project link, and gallery images.
     *
     * @param  array<string, mixed>  $validated
     * @param  list<UploadedFile>  $newImages
     * @param  list<UploadedFile>  $newVideos
     * @param  array<string, UploadedFile>  $videoThumbnails
     */
    public function execute(
        array $validated,
        array $newImages,
        User $actor,
        ?Property $property = null,
        array $newVideos = [],
        array $videoThumbnails = [],
    ): Property {
        return DB::transaction(function () use ($validated, $newImages, $actor, $property, $newVideos, $videoThumbnails): Property {
            $listingType = PropertyListingType::from((string) $validated['listing_type']);
            $propertyType = PropertyType::tryFrom((string) ($validated['property_type'] ?? ''))
                ?? $property?->property_type
                ?? PropertyType::Property;
            $currency = PropertyCurrency::from((string) $validated['currency']);
            $sourceUnit = AreaUnit::tryFrom((string) ($validated['area_source_unit'] ?? 'v2')) ?? AreaUnit::SquareVaras;

            $areas = PropertyAreaConverter::normalize(
                sourceUnit: $sourceUnit,
                areaV2: isset($validated['area_v2']) ? (float) $validated['area_v2'] : null,
                areaM2: isset($validated['area_m2']) ? (float) $validated['area_m2'] : null,
            );

            $amenities = TagItemNormalizer::normalize($validated['amenities'] ?? []);
            $rentalRules = $listingType === PropertyListingType::Rent
                ? TagItemNormalizer::normalize($validated['rental_rules'] ?? [])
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

            $rawProjectId = $validated['project_id'] ?? null;
            $projectId = is_numeric($rawProjectId) && (int) $rawProjectId > 0
                ? (int) $rawProjectId
                : null;

            $rawAddress = $validated['address'] ?? null;
            $address = is_string($rawAddress) && trim($rawAddress) !== ''
                ? trim($rawAddress)
                : null;

            $rawCity = $validated['city'] ?? null;
            $city = is_string($rawCity) && trim($rawCity) !== ''
                ? trim($rawCity)
                : null;

            $rawShortDescription = $validated['short_description'] ?? null;
            $shortDescription = is_string($rawShortDescription) && trim($rawShortDescription) !== ''
                ? trim($rawShortDescription)
                : null;

            $rawDescription = $validated['description'] ?? null;
            $description = is_string($rawDescription) && trim($rawDescription) !== ''
                ? trim($rawDescription)
                : null;

            $attributes = [
                'project_id' => $projectId,
                'quantity' => $projectId !== null ? (int) ($validated['quantity'] ?? 1) : null,
                'deleted_project_name' => null,
                'name' => trim((string) $validated['name']),
                'address' => $address,
                'city' => $city,
                'short_description' => $shortDescription,
                'description' => $description,
                'property_type' => $propertyType,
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

            GalleryImageSyncer::sync(
                relationFactory: fn () => $property->images(),
                storageDirectory: "properties/{$property->id}",
                newImages: $newImages,
                deletedImageIds: GalleryImageSyncer::extractIntList($validated['deleted_image_ids'] ?? []),
                existingImageOrder: GalleryImageSyncer::extractIntList($validated['existing_image_order'] ?? []),
                imageOrder: GalleryImageSyncer::extractStringList($validated['image_order'] ?? []),
                coverSelection: isset($validated['cover_selection']) ? (string) $validated['cover_selection'] : null,
                newVideos: $newVideos,
                videoLinks: GalleryImageSyncer::extractStringList($validated['video_links'] ?? []),
                videoThumbnails: $videoThumbnails,
            );

            return $property->fresh(['images', 'project.images']) ?? $property;
        });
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
