<?php

declare(strict_types=1);

namespace App\Actions\Projects;

use App\Models\Project;
use App\Models\Property;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class SyncProjectPropertiesAction
{
    /**
     * Synchronize the properties assigned to a project.
     *
     * @param  list<int>  $propertyIds
     */
    public function execute(Project $project, array $propertyIds, User $actor): void
    {
        DB::transaction(function () use ($project, $propertyIds, $actor): void {
            if ($propertyIds === []) {
                Property::query()
                    ->where('project_id', $project->id)
                    ->update([
                        'project_id' => null,
                        'updated_by' => $actor->id,
                    ]);

                return;
            }

            Property::query()
                ->where('project_id', $project->id)
                ->whereNotIn('id', $propertyIds)
                ->update([
                    'project_id' => null,
                    'updated_by' => $actor->id,
                ]);

            Property::query()
                ->whereIn('id', $propertyIds)
                ->whereNull('project_id')
                ->update([
                    'project_id' => $project->id,
                    'deleted_project_name' => null,
                    'updated_by' => $actor->id,
                ]);
        });
    }
}
