<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\PropertyCurrency;
use App\Enums\PropertyListingType;
use App\Enums\PropertyType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class PublicSearchRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalize and sanitize incoming query parameters so malformed URLs never fail.
     */
    protected function prepareForValidation(): void
    {
        $rawQuery = $this->input('q', $this->input('search', ''));
        $query = is_scalar($rawQuery)
            ? Str::limit(trim((string) $rawQuery), 120, '')
            : '';

        $rawType = is_scalar($this->input('type')) ? strtolower(trim((string) $this->input('type'))) : 'all';
        $rawListingType = is_scalar($this->input('listing_type'))
            ? strtolower(trim((string) $this->input('listing_type')))
            : 'all';

        // Backward-compatibility: map legacy type=sale/rent into listing_type
        if (in_array($rawType, [PropertyListingType::Sale->value, PropertyListingType::Rent->value], true)) {
            if ($rawListingType === 'all') {
                $rawListingType = $rawType;
            }
            $rawType = 'all';
        }

        $allowedTypes = [
            'all',
            PropertyType::Property->value,
            PropertyType::Local->value,
            'project',
        ];
        $type = in_array($rawType, $allowedTypes, true) ? $rawType : 'all';

        $allowedListingTypes = ['all', PropertyListingType::Sale->value, PropertyListingType::Rent->value];
        $listingType = in_array($rawListingType, $allowedListingTypes, true) ? $rawListingType : 'all';

        $rawCurrency = is_scalar($this->input('currency')) ? strtoupper(trim((string) $this->input('currency'))) : 'all';
        $allowedCurrencies = ['all', PropertyCurrency::Usd->value, PropertyCurrency::Hnl->value];
        $currency = in_array($rawCurrency, $allowedCurrencies, true) ? $rawCurrency : 'all';

        $minPrice = $this->parsePositiveFloat($this->input('min_price'));
        $maxPrice = $this->parsePositiveFloat($this->input('max_price'));

        if ($minPrice !== null && $maxPrice !== null && $minPrice > $maxPrice) {
            [$minPrice, $maxPrice] = [$maxPrice, $minPrice];
        }

        $bedrooms = $this->parsePositiveInt($this->input('bedrooms'), 1, 10);

        $rawScope = is_scalar($this->input('scope')) ? strtolower(trim((string) $this->input('scope'))) : 'all';
        $scope = in_array($rawScope, ['all', 'properties', 'projects'], true) ? $rawScope : 'all';

        $rawSort = is_scalar($this->input('sort')) ? strtolower(trim((string) $this->input('sort'))) : 'relevance';
        $sort = in_array($rawSort, ['relevance', 'price_asc', 'price_desc', 'newest'], true) ? $rawSort : 'relevance';

        $this->merge([
            'q' => $query,
            'type' => $type,
            'listing_type' => $listingType,
            'currency' => $currency,
            'min_price' => $minPrice,
            'max_price' => $maxPrice,
            'exclusive' => $this->boolean('exclusive'),
            'bedrooms' => $bedrooms,
            'scope' => $scope,
            'sort' => $sort,
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:120'],
            'type' => ['required', 'string', 'in:all,property,local,project'],
            'listing_type' => ['required', 'string', 'in:all,sale,rent'],
            'currency' => ['required', 'string', 'in:all,USD,HNL'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'exclusive' => ['required', 'boolean'],
            'bedrooms' => ['nullable', 'integer', 'min:1', 'max:10'],
            'scope' => ['required', 'string', 'in:all,properties,projects'],
            'sort' => ['required', 'string', 'in:relevance,price_asc,price_desc,newest'],
        ];
    }

    /**
     * Return the normalized filter payload for the search action and Inertia response.
     *
     * @return array{
     *     q: string,
     *     type: string,
     *     listing_type: string,
     *     currency: string,
     *     min_price: float|null,
     *     max_price: float|null,
     *     exclusive: bool,
     *     bedrooms: int|null,
     *     scope: string,
     *     sort: string
     * }
     */
    public function normalizedFilters(): array
    {
        $validated = $this->validated();

        return [
            'q' => (string) ($validated['q'] ?? ''),
            'type' => (string) ($validated['type'] ?? 'all'),
            'listing_type' => (string) ($validated['listing_type'] ?? 'all'),
            'currency' => (string) ($validated['currency'] ?? 'all'),
            'min_price' => isset($validated['min_price']) ? (float) $validated['min_price'] : null,
            'max_price' => isset($validated['max_price']) ? (float) $validated['max_price'] : null,
            'exclusive' => (bool) ($validated['exclusive'] ?? false),
            'bedrooms' => isset($validated['bedrooms']) ? (int) $validated['bedrooms'] : null,
            'scope' => (string) ($validated['scope'] ?? 'all'),
            'sort' => (string) ($validated['sort'] ?? 'relevance'),
        ];
    }

    private function parsePositiveFloat(mixed $value): ?float
    {
        if (! is_scalar($value)) {
            return null;
        }

        $cleaned = str_replace([',', ' '], '', trim((string) $value));

        if ($cleaned === '' || ! is_numeric($cleaned)) {
            return null;
        }

        $parsed = (float) $cleaned;

        return $parsed > 0 ? round($parsed, 2) : null;
    }

    private function parsePositiveInt(mixed $value, int $min, int $max): ?int
    {
        if (! is_scalar($value)) {
            return null;
        }

        $cleaned = trim((string) $value);

        if ($cleaned === '' || ! ctype_digit($cleaned)) {
            return null;
        }

        $parsed = (int) $cleaned;

        if ($parsed < $min) {
            return null;
        }

        return min($parsed, $max);
    }
}
