<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Property;
use App\Models\Slider;
use App\Support\ProjectPresenter;
use App\Support\PropertyPresenter;
use App\Support\SliderPresenter;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Display the dark-mode public landing page with the hero slider, projects, and properties.
     */
    public function index(): Response
    {
        $heroSliderModel = Slider::query()
            ->active()
            ->where('slug', 'hero')
            ->with(['slides' => function ($query): void {
                $query->active()
                    ->orderBy('sort_order')
                    ->orderBy('id');
            }])
            ->first();

        $heroSlider = $heroSliderModel !== null
            ? SliderPresenter::toArray($heroSliderModel, onlyActiveSlides: true)
            : null;

        $properties = Property::query()
            ->active()
            ->with(['images', 'project.images'])
            ->latest('id')
            ->get()
            ->map(fn (Property $property): array => PropertyPresenter::toArray($property))
            ->values()
            ->all();

        $projects = Project::query()
            ->active()
            ->with([
                'images',
                'properties' => function ($query): void {
                    $query->active()->with('images')->latest('id');
                },
            ])
            ->withCount([
                'properties' => function ($query): void {
                    $query->active();
                },
            ])
            ->latest('id')
            ->get()
            ->map(fn (Project $project): array => ProjectPresenter::toArray($project))
            ->values()
            ->all();

        return Inertia::render('index', [
            'heroSlider' => $heroSlider,
            'properties' => $properties,
            'projects' => $projects,
        ]);
    }
}
