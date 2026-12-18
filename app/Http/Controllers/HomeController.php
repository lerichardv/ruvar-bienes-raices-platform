<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Search\SearchCatalogAction;
use App\Enums\PropertyType;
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
    public function index(SearchCatalogAction $searchCatalog): Response
    {
        $heroSliderModel = Slider::query()
            ->active()
            ->where('slug', 'hero')
            ->with(['slides' => function ($query): void {
                $query->active()
                    ->with(['buttonProperty', 'buttonProject'])
                    ->orderBy('sort_order')
                    ->orderBy('id');
            }])
            ->first();

        $heroSlider = $heroSliderModel !== null
            ? SliderPresenter::toArray($heroSliderModel, onlyActiveSlides: true)
            : null;

        $totalPropertiesCount = Property::query()->active()->ofType(PropertyType::Property)->count();
        $totalLocalesCount = Property::query()->active()->ofType(PropertyType::Local)->count();
        $totalProjectsCount = Project::query()->active()->count();

        $properties = Property::query()
            ->active()
            ->ofType(PropertyType::Property)
            ->with(['images', 'project.images'])
            ->orderByDesc('has_deal')
            ->latest('id')
            ->limit(6)
            ->get()
            ->map(fn (Property $property): array => PropertyPresenter::toArray($property))
            ->values()
            ->all();

        $locales = Property::query()
            ->active()
            ->ofType(PropertyType::Local)
            ->with(['images', 'project.images'])
            ->orderByDesc('has_deal')
            ->latest('id')
            ->limit(6)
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
            ->limit(3)
            ->get()
            ->map(fn (Project $project): array => ProjectPresenter::toArray($project))
            ->values()
            ->all();

        return Inertia::render('index', [
            'heroSlider' => $heroSlider,
            'properties' => $properties,
            'locales' => $locales,
            'projects' => $projects,
            'totalPropertiesCount' => $totalPropertiesCount,
            'totalLocalesCount' => $totalLocalesCount,
            'totalProjectsCount' => $totalProjectsCount,
            'locationSuggestions' => $searchCatalog->locationSuggestions(),
        ])->withViewData([
            'metaTitle' => 'RUVAR Bienes Raíces — Propiedades y Proyectos Exclusivos',
            'metaDescription' => 'RUVAR Bienes Raíces: portafolio exclusivo de residencias de lujo, proyectos inmobiliarios contemporáneos e inversiones patrimoniales.',
            'metaImage' => asset('images/og-ruvar.jpg'),
        ]);
    }
}
