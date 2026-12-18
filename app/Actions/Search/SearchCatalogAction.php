<?php

declare(strict_types=1);

namespace App\Actions\Search;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Enums\PropertyType;
use App\Models\Project;
use App\Models\Property;
use App\Support\ProjectPresenter;
use App\Support\PropertyPresenter;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class SearchCatalogAction
{
    /**
     * Spanish stop-words ignored when multi-token queries contain stronger location/keyword terms.
     *
     * @var list<string>
     */
    private const array STOP_WORDS = [
        'de',
        'del',
        'la',
        'las',
        'el',
        'los',
        'en',
        'y',
        'a',
        'con',
        'para',
        'por',
        'un',
        'una',
    ];

    /**
     * Collect distinct active location suggestions from projects and properties.
     *
     * @return list<string>
     */
    public function locationSuggestions(): array
    {
        $projectLocations = Project::query()
            ->active()
            ->whereNotNull('location')
            ->pluck('location')
            ->all();

        $propertyAddresses = Property::query()
            ->active()
            ->whereNotNull('address')
            ->pluck('address')
            ->all();

        $seen = [];
        $suggestions = [];

        foreach ([...$projectLocations, ...$propertyAddresses] as $raw) {
            if (! is_string($raw)) {
                continue;
            }

            $trimmed = trim(preg_replace('/\s+/', ' ', $raw) ?? '');

            if ($trimmed === '') {
                continue;
            }

            $key = $this->normalizeText($trimmed);

            if (isset($seen[$key])) {
                continue;
            }

            $seen[$key] = true;
            $suggestions[] = $trimmed;
        }

        natcasesort($suggestions);

        return array_slice(array_values($suggestions), 0, 30);
    }

    /**
     * Search active properties and projects with weighted relevance ranking and fallback suggestions.
     *
     * @param  array{
     *     q: string,
     *     type: string,
     *     listing_type?: string,
     *     currency: string,
     *     min_price: float|null,
     *     max_price: float|null,
     *     exclusive: bool,
     *     bedrooms: int|null,
     *     scope: string,
     *     sort: string
     * }  $filters
     * @return array{
     *     properties: list<array<string, mixed>>,
     *     projects: list<array<string, mixed>>,
     *     relatedProperties: list<array<string, mixed>>,
     *     relatedProjects: list<array<string, mixed>>,
     *     counts: array{total: int, properties: int, projects: int},
     *     locationSuggestions: list<string>
     * }
     */
    public function execute(array $filters): array
    {
        $activeProperties = Property::query()
            ->active()
            ->with(['images', 'project.images'])
            ->latest('id')
            ->get();

        $activeProjects = Project::query()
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
            ->get();

        $normalizedQuery = $this->normalizeText($filters['q']);
        $tokens = $this->tokenize($normalizedQuery);

        $scoredProperties = $this->filterAndScoreProperties($activeProperties, $filters, $normalizedQuery, $tokens);
        $scoredProjects = $this->filterAndScoreProjects($activeProjects, $filters, $normalizedQuery, $tokens);

        $sortedProperties = $this->sortScoredItems($scoredProperties, $filters['sort']);
        $sortedProjects = $this->sortScoredItems($scoredProjects, $filters['sort']);

        $formattedProperties = array_map(
            static fn (array $entry): array => PropertyPresenter::toArray($entry['model']),
            $sortedProperties,
        );

        $formattedProjects = array_map(
            static fn (array $entry): array => ProjectPresenter::toArray($entry['model']),
            $sortedProjects,
        );

        $relatedProperties = [];
        $relatedProjects = [];

        if ($formattedProperties === [] && $formattedProjects === [] && $this->hasAnyFilter($filters)) {
            $related = $this->buildRelatedFallback($activeProperties, $activeProjects, $filters, $normalizedQuery, $tokens);
            $relatedProperties = $related['properties'];
            $relatedProjects = $related['projects'];
        }

        $locationSuggestions = $this->extractSuggestionsFromLoaded($activeProjects, $activeProperties);

        return [
            'properties' => $formattedProperties,
            'projects' => $formattedProjects,
            'relatedProperties' => $relatedProperties,
            'relatedProjects' => $relatedProjects,
            'counts' => [
                'total' => count($formattedProperties) + count($formattedProjects),
                'properties' => count($formattedProperties),
                'projects' => count($formattedProjects),
            ],
            'locationSuggestions' => $locationSuggestions,
        ];
    }

    /**
     * Filter and score active properties.
     *
     * @param  Collection<int, Property>  $properties
     * @param  array<string, mixed>  $filters
     * @param  list<string>  $tokens
     * @return list<array{model: Property, score: float, sort_price: float, id: int}>
     */
    private function filterAndScoreProperties(
        Collection $properties,
        array $filters,
        string $normalizedQuery,
        array $tokens,
    ): array {
        $results = [];

        foreach ($properties as $property) {
            if (! $this->propertyMatchesStructuredFilters($property, $filters)) {
                continue;
            }

            $score = $this->scoreProperty($property, $normalizedQuery, $tokens, $filters);

            if ($normalizedQuery !== '' && $score <= 0.0) {
                continue;
            }

            $results[] = [
                'model' => $property,
                'score' => $score,
                'sort_price' => $this->effectivePrice($property),
                'id' => $property->id,
            ];
        }

        return $results;
    }

    /**
     * Filter and score active projects.
     *
     * @param  Collection<int, Project>  $projects
     * @param  array<string, mixed>  $filters
     * @param  list<string>  $tokens
     * @return list<array{model: Project, score: float, sort_price: float|null, id: int}>
     */
    private function filterAndScoreProjects(
        Collection $projects,
        array $filters,
        string $normalizedQuery,
        array $tokens,
    ): array {
        $hasPropertySpecificFilter = $this->hasPropertySpecificFilter($filters);
        $results = [];

        foreach ($projects as $project) {
            $matchingUnitPrices = [];

            if ($hasPropertySpecificFilter) {
                foreach ($project->properties as $unit) {
                    if ($this->propertyMatchesStructuredFilters($unit, $filters, ignoreExclusive: true)) {
                        $matchingUnitPrices[] = $this->effectivePrice($unit);
                    }
                }

                if ($matchingUnitPrices === []) {
                    continue;
                }
            } else {
                foreach ($project->properties as $unit) {
                    $matchingUnitPrices[] = $this->effectivePrice($unit);
                }
            }

            $score = $this->scoreProject($project, $normalizedQuery, $tokens, $filters);

            if ($normalizedQuery !== '' && $score <= 0.0) {
                continue;
            }

            $sortPrice = null;

            if ($matchingUnitPrices !== []) {
                $sortPrice = $filters['sort'] === 'price_desc'
                    ? max($matchingUnitPrices)
                    : min($matchingUnitPrices);
            }

            $results[] = [
                'model' => $project,
                'score' => $score,
                'sort_price' => $sortPrice,
                'id' => $project->id,
            ];
        }

        return $results;
    }

    /**
     * Determine whether a property satisfies non-text structured filters.
     *
     * @param  array<string, mixed>  $filters
     */
    private function propertyMatchesStructuredFilters(
        Property $property,
        array $filters,
        bool $ignoreExclusive = false,
    ): bool {
        $type = (string) $filters['type'];
        $listingType = (string) ($filters['listing_type'] ?? 'all');
        $exclusive = (bool) $filters['exclusive'];
        $currency = (string) $filters['currency'];
        $minPrice = $filters['min_price'];
        $maxPrice = $filters['max_price'];
        $bedrooms = $filters['bedrooms'];

        if (! $ignoreExclusive && ($exclusive || $type === 'project')) {
            if (! $this->belongsToActiveProject($property)) {
                return false;
            }
        }

        if ($type === PropertyType::Property->value && $property->property_type !== PropertyType::Property) {
            return false;
        }

        if ($type === PropertyType::Local->value && $property->property_type !== PropertyType::Local) {
            return false;
        }

        if ($listingType === PropertyListingType::Sale->value && $property->listing_type !== PropertyListingType::Sale) {
            return false;
        }

        if ($listingType === PropertyListingType::Rent->value && $property->listing_type !== PropertyListingType::Rent) {
            return false;
        }

        if (
            in_array($currency, [PropertyCurrency::Usd->value, PropertyCurrency::Hnl->value], true)
            && $property->currency->value !== $currency
        ) {
            return false;
        }

        $effectivePrice = $this->effectivePrice($property);

        if ($minPrice !== null && $effectivePrice < (float) $minPrice) {
            return false;
        }

        if ($maxPrice !== null && $effectivePrice > (float) $maxPrice) {
            return false;
        }

        if ($bedrooms !== null && $property->bedrooms < (int) $bedrooms) {
            return false;
        }

        return true;
    }

    /**
     * Compute weighted relevance score for a property.
     *
     * @param  list<string>  $tokens
     * @param  array<string, mixed>  $filters
     */
    private function scoreProperty(
        Property $property,
        string $normalizedQuery,
        array $tokens,
        array $filters,
    ): float {
        $tieBreaker = ($property->has_deal ? 1.5 : 0.0)
            + ($this->belongsToActiveProject($property) ? 0.5 : 0.0);

        if ($normalizedQuery === '') {
            return 10.0 + $tieBreaker;
        }

        $propertyCity = $this->normalizeText((string) ($property->city ?? $property->project?->city ?? ''));
        if ($propertyCity !== '') {
            if ($propertyCity !== $normalizedQuery && ! str_contains($propertyCity, $normalizedQuery)) {
                return 0.0;
            }
        }

        $address = $this->normalizeText((string) ($property->address ?? ''));
        $name = $this->normalizeText($property->name);
        $projectLocation = $this->normalizeText((string) ($property->project?->location ?? ''));
        $projectName = $this->normalizeText((string) ($property->project?->name ?? ''));
        $amenities = $this->normalizeText($this->flattenTagLabels($property->amenities ?? []));
        $description = $this->normalizeText((string) ($property->description ?? ''));

        $score = $propertyCity !== '' ? 150.0 : 0.0;

        // Exact or phrase-level bonuses
        $score += $this->phraseWeight($address, $normalizedQuery, 120.0, 95.0, 75.0);
        $score += $this->phraseWeight($projectLocation, $normalizedQuery, 105.0, 85.0, 68.0);
        $score += $this->phraseWeight($name, $normalizedQuery, 100.0, 80.0, 62.0);
        $score += $this->phraseWeight($projectName, $normalizedQuery, 70.0, 58.0, 45.0);
        $score += $this->phraseWeight($amenities, $normalizedQuery, 45.0, 38.0, 30.0);
        $score += $this->phraseWeight($description, $normalizedQuery, 30.0, 24.0, 18.0);

        $matchedTokens = 0;

        foreach ($tokens as $token) {
            $tokenScore = 0.0;

            if ($address !== '' && str_contains($address, $token)) {
                $tokenScore += 32.0;
            }

            if ($projectLocation !== '' && str_contains($projectLocation, $token)) {
                $tokenScore += 28.0;
            }

            if ($name !== '' && str_contains($name, $token)) {
                $tokenScore += 26.0;
            }

            if ($projectName !== '' && str_contains($projectName, $token)) {
                $tokenScore += 20.0;
            }

            if ($amenities !== '' && str_contains($amenities, $token)) {
                $tokenScore += 14.0;
            }

            if ($description !== '' && str_contains($description, $token)) {
                $tokenScore += 8.0;
            }

            if ($tokenScore > 0.0) {
                $matchedTokens++;
                $score += $tokenScore;
            }
        }

        if ($score <= 0.0) {
            return 0.0;
        }

        // Full token coverage bonus so multi-word queries rank complete matches at the top
        if ($tokens !== [] && $matchedTokens === count($tokens)) {
            $score += 40.0;
        }

        return $score + $tieBreaker + $this->budgetProximityBonus($this->effectivePrice($property), $filters);
    }

    /**
     * Compute weighted relevance score for a project.
     *
     * @param  list<string>  $tokens
     * @param  array<string, mixed>  $filters
     */
    private function scoreProject(
        Project $project,
        string $normalizedQuery,
        array $tokens,
        array $filters,
    ): float {
        $tieBreaker = ((bool) $filters['exclusive'] ? 3.0 : 0.0)
            + min(2.0, ((int) ($project->properties_count ?? $project->properties->count())) * 0.25);

        if ($normalizedQuery === '') {
            return 10.0 + $tieBreaker;
        }

        $projectCity = $this->normalizeText((string) ($project->city ?? ''));
        if ($projectCity !== '') {
            if ($projectCity !== $normalizedQuery && ! str_contains($projectCity, $normalizedQuery)) {
                return 0.0;
            }
        }

        $location = $this->normalizeText($project->location);
        $name = $this->normalizeText($project->name);
        $amenities = $this->normalizeText($this->flattenTagLabels($project->amenities ?? []));
        $description = $this->normalizeText((string) ($project->description ?? ''));
        $unitsText = $this->normalizeText(
            $project->properties
                ->map(static fn (Property $unit): string => trim($unit->name.' '.($unit->address ?? '')))
                ->implode(' '),
        );

        $score = $projectCity !== '' ? 150.0 : 0.0;

        $score += $this->phraseWeight($location, $normalizedQuery, 120.0, 95.0, 75.0);
        $score += $this->phraseWeight($name, $normalizedQuery, 105.0, 82.0, 65.0);
        $score += $this->phraseWeight($amenities, $normalizedQuery, 45.0, 38.0, 30.0);
        $score += $this->phraseWeight($description, $normalizedQuery, 30.0, 24.0, 18.0);
        $score += $this->phraseWeight($unitsText, $normalizedQuery, 25.0, 20.0, 15.0);

        $matchedTokens = 0;

        foreach ($tokens as $token) {
            $tokenScore = 0.0;

            if ($location !== '' && str_contains($location, $token)) {
                $tokenScore += 34.0;
            }

            if ($name !== '' && str_contains($name, $token)) {
                $tokenScore += 28.0;
            }

            if ($amenities !== '' && str_contains($amenities, $token)) {
                $tokenScore += 14.0;
            }

            if ($description !== '' && str_contains($description, $token)) {
                $tokenScore += 8.0;
            }

            if ($unitsText !== '' && str_contains($unitsText, $token)) {
                $tokenScore += 8.0;
            }

            if ($tokenScore > 0.0) {
                $matchedTokens++;
                $score += $tokenScore;
            }
        }

        if ($score <= 0.0) {
            return 0.0;
        }

        if ($tokens !== [] && $matchedTokens === count($tokens)) {
            $score += 40.0;
        }

        return $score + $tieBreaker;
    }

    /**
     * Build fallback related items when strict filters produce zero exact matches.
     *
     * @param  Collection<int, Property>  $activeProperties
     * @param  Collection<int, Project>  $activeProjects
     * @param  array<string, mixed>  $filters
     * @param  list<string>  $tokens
     * @return array{properties: list<array<string, mixed>>, projects: list<array<string, mixed>>}
     */
    private function buildRelatedFallback(
        Collection $activeProperties,
        Collection $activeProjects,
        array $filters,
        string $normalizedQuery,
        array $tokens,
    ): array {
        $relaxedFilters = [
            ...$filters,
            'min_price' => $filters['min_price'] !== null ? round((float) $filters['min_price'] * 0.75, 2) : null,
            'max_price' => $filters['max_price'] !== null ? round((float) $filters['max_price'] * 1.25, 2) : null,
            'bedrooms' => null,
        ];

        $fallbackProperties = $activeProperties
            ->map(function (Property $property) use ($relaxedFilters, $normalizedQuery, $tokens): array {
                $score = 0.0;

                if ($normalizedQuery !== '') {
                    $score += $this->scoreProperty($property, $normalizedQuery, $tokens, $relaxedFilters);
                }

                if ($this->propertyMatchesStructuredFilters($property, $relaxedFilters)) {
                    $score += 20.0;
                }

                if (
                    $relaxedFilters['type'] === $property->listing_type->value
                    || ($relaxedFilters['exclusive'] && $this->belongsToActiveProject($property))
                ) {
                    $score += 10.0;
                }

                if ($property->has_deal) {
                    $score += 2.0;
                }

                return [
                    'model' => $property,
                    'score' => $score,
                    'id' => $property->id,
                ];
            })
            ->sort(static function (array $a, array $b): int {
                return $b['score'] <=> $a['score'] ?: $b['id'] <=> $a['id'];
            })
            ->take(3)
            ->map(static fn (array $entry): array => PropertyPresenter::toArray($entry['model']))
            ->values()
            ->all();

        $fallbackProjects = $activeProjects
            ->map(function (Project $project) use ($relaxedFilters, $normalizedQuery, $tokens): array {
                $score = $normalizedQuery !== ''
                    ? $this->scoreProject($project, $normalizedQuery, $tokens, $relaxedFilters)
                    : 5.0;

                if ($relaxedFilters['exclusive']) {
                    $score += 15.0;
                }

                return [
                    'model' => $project,
                    'score' => $score,
                    'id' => $project->id,
                ];
            })
            ->sort(static function (array $a, array $b): int {
                return $b['score'] <=> $a['score'] ?: $b['id'] <=> $a['id'];
            })
            ->take(3)
            ->map(static fn (array $entry): array => ProjectPresenter::toArray($entry['model']))
            ->values()
            ->all();

        return [
            'properties' => $fallbackProperties,
            'projects' => $fallbackProjects,
        ];
    }

    /**
     * Sort scored property or project rows according to the chosen sort mode.
     *
     * @template TModel of Property|Project
     *
     * @param  list<array{model: TModel, score: float, sort_price: float|null, id: int}>  $items
     * @return list<array{model: TModel, score: float, sort_price: float|null, id: int}>
     */
    private function sortScoredItems(array $items, string $sort): array
    {
        usort($items, static function (array $a, array $b) use ($sort): int {
            return match ($sort) {
                'price_asc' => ($a['sort_price'] ?? INF) <=> ($b['sort_price'] ?? INF)
                    ?: $b['score'] <=> $a['score']
                    ?: $b['id'] <=> $a['id'],
                'price_desc' => ($b['sort_price'] ?? -1.0) <=> ($a['sort_price'] ?? -1.0)
                    ?: $b['score'] <=> $a['score']
                    ?: $b['id'] <=> $a['id'],
                'newest' => $b['id'] <=> $a['id'],
                default => $b['score'] <=> $a['score']
                    ?: $b['id'] <=> $a['id'],
            };
        });

        return $items;
    }

    /**
     * Extract unique location suggestions from already-loaded collections to avoid duplicate queries.
     *
     * @param  Collection<int, Project>  $projects
     * @param  Collection<int, Property>  $properties
     * @return list<string>
     */
    private function extractSuggestionsFromLoaded(Collection $projects, Collection $properties): array
    {
        $rawLocations = [
            ...$projects->pluck('location')->all(),
            ...$properties->pluck('address')->all(),
        ];

        $seen = [];
        $suggestions = [];

        foreach ($rawLocations as $raw) {
            if (! is_string($raw)) {
                continue;
            }

            $trimmed = trim(preg_replace('/\s+/', ' ', $raw) ?? '');

            if ($trimmed === '') {
                continue;
            }

            $key = $this->normalizeText($trimmed);

            if (isset($seen[$key])) {
                continue;
            }

            $seen[$key] = true;
            $suggestions[] = $trimmed;
        }

        natcasesort($suggestions);

        return array_slice(array_values($suggestions), 0, 30);
    }

    private function effectivePrice(Property $property): float
    {
        if ($property->has_deal && $property->deal_price !== null) {
            return (float) $property->deal_price;
        }

        return (float) $property->price;
    }

    private function belongsToActiveProject(Property $property): bool
    {
        return $property->project_id !== null
            && $property->project !== null
            && $property->project->is_active
            && ! $property->project->trashed();
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    private function hasPropertySpecificFilter(array $filters): bool
    {
        return in_array(
            $filters['type'],
            [PropertyType::Property->value, PropertyType::Local->value],
            true,
        )
            || in_array(
                (string) ($filters['listing_type'] ?? 'all'),
                [PropertyListingType::Sale->value, PropertyListingType::Rent->value],
                true,
            )
            || in_array($filters['currency'], [PropertyCurrency::Usd->value, PropertyCurrency::Hnl->value], true)
            || $filters['min_price'] !== null
            || $filters['max_price'] !== null
            || $filters['bedrooms'] !== null;
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    private function hasAnyFilter(array $filters): bool
    {
        return $filters['q'] !== ''
            || $filters['type'] !== 'all'
            || ($filters['listing_type'] ?? 'all') !== 'all'
            || $filters['currency'] !== 'all'
            || $filters['min_price'] !== null
            || $filters['max_price'] !== null
            || $filters['exclusive'] === true
            || $filters['bedrooms'] !== null;
    }

    private function phraseWeight(
        string $haystack,
        string $needle,
        float $exactWeight,
        float $prefixWeight,
        float $containsWeight,
    ): float {
        if ($haystack === '' || $needle === '') {
            return 0.0;
        }

        if ($haystack === $needle) {
            return $exactWeight;
        }

        if (str_starts_with($haystack, $needle)) {
            return $prefixWeight;
        }

        if (str_contains($haystack, $needle)) {
            return $containsWeight;
        }

        return 0.0;
    }

    /**
     * Small tie-breaker favoring properties close to the middle of a requested budget range.
     *
     * @param  array<string, mixed>  $filters
     */
    private function budgetProximityBonus(float $effectivePrice, array $filters): float
    {
        $minPrice = $filters['min_price'];
        $maxPrice = $filters['max_price'];

        if ($minPrice === null || $maxPrice === null || $maxPrice <= $minPrice) {
            return 0.0;
        }

        $midpoint = ((float) $minPrice + (float) $maxPrice) / 2.0;
        $halfSpan = ((float) $maxPrice - (float) $minPrice) / 2.0;
        $distanceRatio = min(1.0, abs($effectivePrice - $midpoint) / max(1.0, $halfSpan));

        return round((1.0 - $distanceRatio) * 3.0, 2);
    }

    /**
     * @param  array<int, array{label?: string|null, icon?: string|null}>  $tags
     */
    private function flattenTagLabels(array $tags): string
    {
        $labels = [];

        foreach ($tags as $tag) {
            if (isset($tag['label']) && is_string($tag['label'])) {
                $labels[] = $tag['label'];
            }
        }

        return implode(' ', $labels);
    }

    private function normalizeText(string $value): string
    {
        $ascii = Str::ascii(mb_strtolower(trim($value)));
        $cleaned = preg_replace('/[^a-z0-9\s]+/', ' ', $ascii) ?? '';

        return trim(preg_replace('/\s+/', ' ', $cleaned) ?? '');
    }

    /**
     * @return list<string>
     */
    private function tokenize(string $normalized): array
    {
        if ($normalized === '') {
            return [];
        }

        $rawTokens = array_values(array_unique(array_filter(
            explode(' ', $normalized),
            static fn (string $token): bool => $token !== '',
        )));

        if (count($rawTokens) <= 1) {
            return $rawTokens;
        }

        $meaningful = array_values(array_filter(
            $rawTokens,
            static fn (string $token): bool => strlen($token) >= 2 && ! in_array($token, self::STOP_WORDS, true),
        ));

        return $meaningful !== [] ? $meaningful : $rawTokens;
    }
}
