<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Property;
use App\Models\PropertyImage;

final class PropertyPresenter
{
    /**
     * Format a Property model for Inertia listing and detail views.
     *
     * @return array<string, mixed>
     */
    public static function toArray(Property $property): array
    {
        $images = $property->images->map(fn (PropertyImage $image): array => [
            'id' => $image->id,
            'media_type' => $image->media_type ?? 'image',
            'url' => $image->url,
            'external_url' => $image->external_url,
            'thumbnail_url' => $image->thumbnail_url,
            'original_name' => $image->original_name,
            'sort_order' => $image->sort_order,
            'is_cover' => $image->is_cover,
        ])->values()->all();

        $coverItem = $property->images->firstWhere('is_cover', true) ?? $property->images->first();
        $firstImageFallback = $property->images->firstWhere('media_type', 'image')?->url;
        $coverImageUrl = $coverItem === null
            ? null
            : (($coverItem->media_type ?? 'image') === 'image'
                ? $coverItem->url
                : ($coverItem->thumbnail_url ?? $firstImageFallback));
        $seoImageUrl = SeoMetaFormatter::absoluteImageUrl($coverImageUrl);

        return [
            'id' => $property->id,
            'project_id' => $property->project_id,
            'quantity' => $property->quantity,
            'project' => $property->relationLoaded('project') && $property->project !== null
                ? ProjectPresenter::toOption($property->project)
                : null,
            'deleted_project_name' => $property->deleted_project_name,
            'name' => $property->name,
            'address' => $property->address,
            'city' => $property->city,
            'slug' => $property->slug,
            'property_type' => $property->property_type?->value ?? 'property',
            'short_description' => $property->short_description,
            'description' => $property->description,
            'seo_description' => self::buildSeoDescription($property),
            'seo_image_url' => $seoImageUrl,
            'listing_type' => $property->listing_type->value,
            'listing_type_label' => $property->listing_type->label(),
            'price' => (float) $property->price,
            'currency' => $property->currency->value,
            'currency_symbol' => $property->currency->symbol(),
            'has_deal' => $property->has_deal,
            'deal_price' => $property->deal_price !== null ? (float) $property->deal_price : null,
            'area_v2' => (float) $property->area_v2,
            'area_m2' => (float) $property->area_m2,
            'construction_area_m2' => $property->construction_area_m2 !== null ? (float) $property->construction_area_m2 : null,
            'bedrooms' => $property->bedrooms,
            'bathrooms' => (float) $property->bathrooms,
            'floors' => $property->floors,
            'garage_capacity' => $property->garage_capacity,
            'amenities' => $property->amenities ?? [],
            'rental_rules' => $property->rental_rules ?? [],
            'is_active' => $property->is_active,
            'cover_image_url' => $coverImageUrl,
            'images' => $images,
            'images_count' => count($images),
            'created_at' => $property->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'updated_at' => $property->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
            'deleted_at' => $property->deleted_at?->format('d/m/Y H:i'),
        ];
    }

    /**
     * Build a clean 160-character SEO meta description from the property's description or attributes.
     */
    private static function buildSeoDescription(Property $property): string
    {
        $listingPhrase = mb_strtolower($property->listing_type->label());
        $fallback = "{$property->name} {$listingPhrase} en RUVAR Bienes Raíces. {$property->bedrooms} hab., {$property->bathrooms} baños y {$property->area_v2} v² de terreno.";

        return SeoMetaFormatter::description($property->short_description ?: $property->description, $fallback);
    }
}
