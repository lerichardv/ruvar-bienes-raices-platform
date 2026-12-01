<?php

declare(strict_types=1);

namespace App\Actions\Projects;

use App\Models\Project;
use App\Models\Property;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ForceDeleteProjectAction
{
    /**
     * Permanently delete an archived project, unassign its properties, and remove stored images.
     */
    public function execute(Project $project): void
    {
        $images = $project->images()->get();

        DB::transaction(function () use ($project): void {
            Property::withTrashed()
                ->where('project_id', $project->id)
                ->update([
                    'project_id' => null,
                    'deleted_project_name' => $project->name,
                ]);

            $project->images()->delete();
            $project->forceDelete();
        });

        foreach ($images as $image) {
            if ($image->disk !== 'asset') {
                Storage::disk($image->disk)->delete($image->path);
            }
        }

        Storage::disk('public')->deleteDirectory("projects/{$project->id}");
    }
}
