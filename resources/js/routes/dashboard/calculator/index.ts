import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
import history from './history'
/**
* @see \App\Http\Controllers\BankController::index
* @see app/Http/Controllers/BankController.php:28
* @route '/dashboard/calculadora'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/calculadora',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BankController::index
* @see app/Http/Controllers/BankController.php:28
* @route '/dashboard/calculadora'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\BankController::index
* @see app/Http/Controllers/BankController.php:28
* @route '/dashboard/calculadora'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BankController::index
* @see app/Http/Controllers/BankController.php:28
* @route '/dashboard/calculadora'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BankController::index
* @see app/Http/Controllers/BankController.php:28
* @route '/dashboard/calculadora'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BankController::index
* @see app/Http/Controllers/BankController.php:28
* @route '/dashboard/calculadora'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BankController::index
* @see app/Http/Controllers/BankController.php:28
* @route '/dashboard/calculadora'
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

const calculator = {
    index: Object.assign(index, index),
    history: Object.assign(history, history),
}

export default calculator