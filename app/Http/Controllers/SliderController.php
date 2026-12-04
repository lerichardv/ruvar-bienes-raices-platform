<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Sliders\SaveSliderAction;
use App\Http\Requests\Sliders\StoreSliderRequest;
use App\Http\Requests\Sliders\UpdateSliderRequest;
use App\Models\Project;
use App\Models\Property;
use App\Models\Slide;
use App\Models\Slider;
use App\Models\User;
use App\Support\SliderPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SliderController extends Controller
{
    /**
     * Display the sliders and slides management screen.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Slider::class);

        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');

        $sliders = Slider::query()
            ->with(['slides.buttonProperty', 'slides.buttonProject'])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($nested) use ($search): void {
                    $nested->where('name', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%");
                });
            })
            ->when(in_array($status, ['active', 'inactive'], true), function ($query) use ($status): void {
                $query->where('is_active', $status === 'active');
            })
            ->orderByRaw("CASE WHEN slug = 'hero' THEN 0 ELSE 1 END")
            ->orderBy('id')
            ->get()
            ->map(fn (Slider $slider): array => SliderPresenter::toArray($slider))
            ->values()
            ->all();

        $properties = Property::query()
            ->active()
            ->orderBy('name')
            ->get()
            ->map(fn (Property $property): array => [
                'id' => $property->id,
                'name' => $property->name,
                'slug' => $property->slug,
                'listing_type_label' => $property->listing_type->label(),
            ])
            ->values()
            ->all();

        $projects = Project::query()
            ->active()
            ->orderBy('name')
            ->get()
            ->map(fn (Project $project): array => [
                'id' => $project->id,
                'name' => $project->name,
                'slug' => $project->slug,
                'location' => $project->location,
            ])
            ->values()
            ->all();

        $heroSlider = Slider::query()->where('slug', 'hero')->first();

        $stats = [
            'total_sliders' => Slider::query()->count(),
            'active_sliders' => Slider::query()->active()->count(),
            'total_slides' => Slide::query()->count(),
            'active_slides' => Slide::query()->active()->count(),
            'hero_active' => $heroSlider?->is_active ?? false,
        ];

        /** @var User|null $user */
        $user = $request->user();

        return Inertia::render('dashboard/sliders/index', [
            'sliders' => $sliders,
            'properties' => $properties,
            'projects' => $projects,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'can' => [
                'manage' => $user?->hasPermission('sliders', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Store a newly created slider.
     */
    public function store(StoreSliderRequest $request, SaveSliderAction $action): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $action->execute(
            validated: $request->validated(),
            actor: $actor,
        );

        return redirect()->route('sliders.index')
            ->with('success', 'Slider creado exitosamente.');
    }

    /**
     * Update the specified slider configuration.
     */
    public function update(
        UpdateSliderRequest $request,
        Slider $slider,
        SaveSliderAction $action,
    ): RedirectResponse {
        /** @var User $actor */
        $actor = $request->user();

        $action->execute(
            validated: $request->validated(),
            actor: $actor,
            slider: $slider,
        );

        return redirect()->route('sliders.index')
            ->with('success', 'Configuración del slider actualizada.');
    }

    /**
     * Toggle the active/inactive status of a slider.
     */
    public function toggleStatus(Request $request, Slider $slider): RedirectResponse
    {
        Gate::authorize('update', $slider);

        /** @var User|null $actor */
        $actor = $request->user();

        $slider->is_active = ! $slider->is_active;
        $slider->updated_by = $actor?->id;
        $slider->save();

        $statusLabel = $slider->is_active ? 'activado' : 'desactivado';

        return redirect()->back()
            ->with('success', "El slider ha sido {$statusLabel} correctamente.");
    }

    /**
     * Delete the specified slider and its uploaded slide images.
     */
    public function destroy(Slider $slider): RedirectResponse
    {
        Gate::authorize('delete', $slider);

        if ($slider->slug === 'hero') {
            return redirect()->back()
                ->with('error', 'El slider principal (hero) no puede eliminarse; puedes desactivarlo o editar sus diapositivas.');
        }

        $slider->loadMissing('slides');

        foreach ($slider->slides as $slide) {
            if ($slide->image_disk !== 'asset') {
                Storage::disk($slide->image_disk)->delete($slide->image_path);
            }
        }

        $slider->delete();

        return redirect()->route('sliders.index')
            ->with('success', 'Slider eliminado correctamente.');
    }
}
