<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Search\SearchCatalogAction;
use App\Http\Requests\PublicSearchRequest;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    /**
     * Display the public property and project search results page.
     */
    public function index(PublicSearchRequest $request, SearchCatalogAction $searchCatalog): Response
    {
        $filters = $request->normalizedFilters();
        $result = $searchCatalog->execute($filters);

        $metaTitle = $filters['q'] !== ''
            ? "Resultados para \"{$filters['q']}\" — RUVAR Bienes Raíces"
            : 'Buscar Propiedades y Proyectos — RUVAR Bienes Raíces';

        $metaDescription = $filters['q'] !== ''
            ? "Explora {$result['counts']['total']} propiedades y proyectos relacionados con \"{$filters['q']}\" en RUVAR Bienes Raíces."
            : 'Encuentra propiedades en venta, alquiler y proyectos inmobiliarios exclusivos en RUVAR Bienes Raíces.';

        return Inertia::render('search/index', [
            'properties' => $result['properties'],
            'projects' => $result['projects'],
            'relatedProperties' => $result['relatedProperties'],
            'relatedProjects' => $result['relatedProjects'],
            'counts' => $result['counts'],
            'filters' => $filters,
            'locationSuggestions' => $result['locationSuggestions'],
        ])->withViewData([
            'metaTitle' => $metaTitle,
            'metaDescription' => $metaDescription,
            'metaImage' => asset('images/og-ruvar.jpg'),
        ]);
    }
}
