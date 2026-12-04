<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Property;

final class ProjectPresenter
{
    /**
     * Format a Project model for Inertia listing and detail views.
     *
     * @return array<string, mixed>
     */
    public static function toArray(Project $project): array
    {
        $images = $project->images->map(fn (ProjectImage $image): array => [
            'id' => $image->id,
            'url' => $image->url,
            'original_name' => $image->original_name,
            'sort_order' => $image->sort_order,
            'is_cover' => $image->is_cover,
        ])->values()->all();

        $coverImage = $project->images->firstWhere('is_cover', true) ?? $project->images->first();
        $coverImageUrl = $coverImage?->url;
        $seoImageUrl = SeoMetaFormatter::absoluteImageUrl($coverImageUrl);
        $seoDescription = SeoMetaFormatter::description(
            $project->description,
            "{$project->name} en {$project->location} — Proyecto exclusivo de RUVAR Bienes Raíces.",
        );

        $properties = $project->relationLoaded('properties')
            ? $project->properties->map(function (Property $property): array {
                $propertyCover = $property->relationLoaded('images')
                    ? ($property->images->firstWhere('is_cover', true) ?? $property->images->first())
                    : null;

                return [
                    'id' => $property->id,
                    'name' => $property->name,
                    'address' => $property->address,
                    'slug' => $property->slug,
                    'listing_type' => $property->listing_type->value,
                    'listing_type_label' => $property->listing_type->label(),
                    'price' => (float) $property->price,
                    'currency' => $property->currency->value,
                    'has_deal' => $property->has_deal,
                    'deal_price' => $property->deal_price !== null ? (float) $property->deal_price : null,
                    'is_active' => $property->is_active,
                    'cover_image_url' => $propertyCover?->url,
                ];
            })->values()->all()
            : [];

        return [
            'id' => $project->id,
            'name' => $project->name,
            'slug' => $project->slug,
            'description' => $project->description,
            'seo_description' => $seoDescription,
            'seo_image_url' => $seoImageUrl,
            'location' => $project->location,
            'amenities' => $project->amenities ?? [],
            'is_active' => $project->is_active,
            'cover_image_url' => $coverImageUrl,
            'images' => $images,
            'images_count' => count($images),
            'properties' => $properties,
            'properties_count' => $project->properties_count ?? count($properties),
            'property_ids' => array_column($properties, 'id'),
            'created_at' => $project->created_at?->format('d/m/Y H:i') ?? 'Reciente',
            'updated_at' => $project->updated_at?->format('d/m/Y H:i') ?? 'Reciente',
            'deleted_at' => $project->deleted_at?->format('d/m/Y H:i'),
        ];
    }

    /**
     * Format a lightweight Project summary for dropdowns and Property badges.
     *
     * @return array<string, mixed>
     */
    public static function toOption(Project $project): array
    {
        $coverImage = $project->relationLoaded('images')
            ? ($project->images->firstWhere('is_cover', true) ?? $project->images->first())
            : null;

        return [
            'id' => $project->id,
            'name' => $project->name,
            'slug' => $project->slug,
            'location' => $project->location,
            'is_active' => $project->is_active,
            'is_archived' => $project->trashed(),
            'cover_image_url' => $coverImage?->url,
        ];
    }
}
