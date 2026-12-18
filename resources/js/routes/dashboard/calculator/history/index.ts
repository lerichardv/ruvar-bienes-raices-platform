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

const history = {
    destroy: Object.assign(destroy, destroy),
}

export default history