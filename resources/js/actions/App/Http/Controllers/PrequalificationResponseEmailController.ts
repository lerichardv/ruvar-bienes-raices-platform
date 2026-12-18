import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::store
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
export const store = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/precalificaciones/{prequalification}/responder',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::store
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
store.url = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prequalification: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prequalification: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prequalification: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prequalification: typeof args.prequalification === 'object'
        ? args.prequalification.id
        : args.prequalification,
    }

    return store.definition.url
            .replace('{prequalification}', parsedArgs.prequalification.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::store
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
store.post = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::store
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
const storeForm = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::store
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
storeForm.post = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const PrequalificationResponseEmailController = { store }

export default PrequalificationResponseEmailController