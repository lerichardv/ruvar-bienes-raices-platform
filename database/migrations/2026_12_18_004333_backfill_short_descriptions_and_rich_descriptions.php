<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('projects')
            ->select(['id', 'name', 'location', 'short_description', 'description'])
            ->orderBy('id')
            ->each(function (object $project): void {
                $rawDescription = trim((string) ($project->description ?? ''));
                $plainDescription = trim((string) preg_replace('/\s+/', ' ', strip_tags($rawDescription)));

                $shortDescription = trim((string) ($project->short_description ?? ''));
                if ($shortDescription === '') {
                    $fallback = "{$project->name} en {$project->location} — Proyecto exclusivo de RUVAR Bienes Raíces.";
                    $shortDescription = Str::limit($plainDescription !== '' ? $plainDescription : $fallback, 320, '');
                }

                $richDescription = $rawDescription;
                if ($richDescription !== '' && ! preg_match('/<\/?[a-z][\s\S]*>/i', $richDescription)) {
                    $paragraphs = preg_split('/\R{2,}/', $richDescription) ?: [$richDescription];
                    $richDescription = collect($paragraphs)
                        ->map(fn (string $paragraph): string => '<p>'.nl2br(e(trim($paragraph)), false).'</p>')
                        ->implode('');
                } elseif ($richDescription === '') {
                    $richDescription = '<p>'.e($shortDescription).'</p>';
                }

                DB::table('projects')
                    ->where('id', $project->id)
                    ->update([
                        'short_description' => $shortDescription,
                        'description' => $richDescription,
                    ]);
            });

        DB::table('properties')
            ->select(['id', 'short_description', 'description'])
            ->whereNull('short_description')
            ->whereNotNull('description')
            ->orderBy('id')
            ->each(function (object $property): void {
                $plain = trim((string) preg_replace('/\s+/', ' ', strip_tags((string) $property->description)));
                if ($plain === '') {
                    return;
                }

                DB::table('properties')
                    ->where('id', $property->id)
                    ->update([
                        'short_description' => Str::limit($plain, 320, ''),
                    ]);
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Data backfill migration: no destructive rollback.
    }
};
