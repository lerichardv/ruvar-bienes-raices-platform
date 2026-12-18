import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\FinancialCalculatorController::destroy
* @see app/Http/Controllers/FinancialCalculatorController.php:152
* @route '/dashboard/calculadora/historial/{financialCalculation}'
*/
export const destroy = (args: { financialCalculation: number | { id: number } } | [financialCalculation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/dashboard/calculadora/historial/{financialCalculation}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\FinancialCalculatorController::destroy
* @see app/Http/Controllers/FinancialCalculatorController.php:152
* @route '/dashboard/calculadora/historial/{financialCalculation}'
*/
destroy.url = (args: { financialCalculation: number | { id: number } } | [financialCalculation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { financialCalculation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { financialCalculation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            financialCalculation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        financialCalculation: typeof args.financialCalculation === 'object'
        ? args.financialCalculation.id
        : args.financialCalculation,
    }

    return destroy.definition.url
            .replace('{financialCalculation}', parsedArgs.financialCalculation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FinancialCalculatorController::destroy
* @see app/Http/Controllers/FinancialCalculatorController.php:152
* @route '/dashboard/calculadora/historial/{financialCalculation}'
*/
destroy.delete = (args: { financialCalculation: number | { id: number } } | [financialCalculation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\FinancialCalculatorController::destroy
* @see app/Http/Controllers/FinancialCalculatorController.php:152
* @route '/dashboard/calculadora/historial/{financialCalculation}'
*/
const destroyForm = (args: { financialCalculation: number | { id: number } } | [financialCalculation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\FinancialCalculatorController::destroy
* @see app/Http/Controllers/FinancialCalculatorController.php:152
* @route '/dashboard/calculadora/historial/{financialCalculation}'
*/
destroyForm.delete = (args: { financialCalculation: number | { id: number } } | [financialCalculation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

/**
* @see \App\Http\Controllers\FinancialCalculatorController::index
* @see app/Http/Controllers/FinancialCalculatorController.php:26
* @route '/calculadora'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/calculadora',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\FinancialCalculatorController::index
* @see app/Http/Controllers/FinancialCalculatorController.php:26
* @route '/calculadora'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\FinancialCalculatorController::index
* @see app/Http/Controllers/FinancialCalculatorController.php:26
* @route '/calculadora'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\FinancialCalculatorController::index
* @see app/Http/Controllers/FinancialCalculatorController.php:26
* @route '/calculadora'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\FinancialCalculatorController::index
* @see app/Http/Controllers/FinancialCalculatorController.php:26
* @route '/calculadora'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\FinancialCalculatorController::index
* @see app/Http/Controllers/FinancialCalculatorController.php:26
* @route '/calculadora'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\FinancialCalculatorController::index
* @see app/Http/Controllers/FinancialCalculatorController.php:26
* @route '/calculadora'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\FinancialCalculatorController::store
* @see app/Http/Controllers/FinancialCalculatorController.php:97
* @route '/calculadora/calcular'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/calculadora/calcular',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\FinancialCalculatorController::store
* @see app/Http/Controllers/FinancialCalculatorController.php:97
* @route '/calculadora/calcular'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\FinancialCalculatorController::store
* @see app/Http/Controllers/FinancialCalculatorController.php:97
* @route '/calculadora/calcular'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\FinancialCalculatorController::store
* @see app/Http/Controllers/FinancialCalculatorController.php:97
* @route '/calculadora/calcular'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\FinancialCalculatorController::store
* @see app/Http/Controllers/FinancialCalculatorController.php:97
* @route '/calculadora/calcular'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const FinancialCalculatorController = { destroy, index, store }

export default FinancialCalculatorController