<?php

declare(strict_types=1);

namespace App\Actions\Projects;

use App\Models\Project;
use App\Models\User;
use App\Support\GalleryImageSyncer;
use App\Support\TagItemNormalizer;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SaveProjectAction
{
    public function __construct(
        private readonly SyncProjectPropertiesAction $syncPropertiesAction,
    ) {}

    /**
     * Create or update a project along with its gallery images, amenities, and assigned properties.
     *
     * @param  array<string, mixed>  $validated
     * @param  list<UploadedFile>  $newImages
     */
    public function execute(
        array $validated,
        array $newImages,
        User $actor,
        ?Project $project = null,
    ): Project {
        return DB::transaction(function () use ($validated, $newImages, $actor, $project): Project {
            $rawDescription = $validated['description'] ?? null;
            $description = is_string($rawDescription) && trim($rawDescription) !== ''
                ? trim($rawDescription)
                : null;

            $attributes = [
                'name' => trim((string) $validated['name']),
                'location' => trim((string) $validated['location']),
                'description' => $description,
                'amenities' => TagItemNormalizer::normalize($validated['amenities'] ?? []),
                'is_active' => (bool) ($validated['is_active'] ?? true),
                'updated_by' => $actor->id,
            ];

            if ($project === null) {
                $attributes['slug'] = $this->generateUniqueSlug((string) $attributes['name']);
                $attributes['created_by'] = $actor->id;
                $project = Project::create($attributes);
            } else {
                if ($project->name !== $attributes['name']) {
                    $attributes['slug'] = $this->generateUniqueSlug((string) $attributes['name'], $project->id);
                }
                $project->update($attributes);
            }

            GalleryImageSyncer::sync(
                relationFactory: fn () => $project->images(),
                storageDirectory: "projects/{$project->id}",
                newImages: $newImages,
                deletedImageIds: GalleryImageSyncer::extractIntList($validated['deleted_image_ids'] ?? []),
                existingImageOrder: GalleryImageSyncer::extractIntList($validated['existing_image_order'] ?? []),
                imageOrder: GalleryImageSyncer::extractStringList($validated['image_order'] ?? []),
                coverSelection: isset($validated['cover_selection']) ? (string) $validated['cover_selection'] : null,
            );

            $propertyIds = GalleryImageSyncer::extractIntList($validated['property_ids'] ?? []);
            $this->syncPropertiesAction->execute($project, $propertyIds, $actor);

            return $project->fresh(['images', 'properties.images']) ?? $project;
        });
    }

    /**
     * Generate a unique URL-safe slug for the project.
     */
    private function generateUniqueSlug(string $name, ?int $ignoreProjectId = null): string
    {
        $baseSlug = Str::slug($name);

        if ($baseSlug === '') {
            $baseSlug = 'proyecto';
        }

        $slug = $baseSlug;
        $counter = 1;

        while (
            Project::withTrashed()
                ->where('slug', $slug)
                ->when($ignoreProjectId !== null, fn ($query) => $query->where('id', '!=', $ignoreProjectId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
