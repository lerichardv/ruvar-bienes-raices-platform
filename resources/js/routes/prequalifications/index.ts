import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\PrequalificationController::store
* @see app/Http/Controllers/PrequalificationController.php:95
* @route '/precalificaciones'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/precalificaciones',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PrequalificationController::store
* @see app/Http/Controllers/PrequalificationController.php:95
* @route '/precalificaciones'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PrequalificationController::store
* @see app/Http/Controllers/PrequalificationController.php:95
* @route '/precalificaciones'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PrequalificationController::store
* @see app/Http/Controllers/PrequalificationController.php:95
* @route '/precalificaciones'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PrequalificationController::store
* @see app/Http/Controllers/PrequalificationController.php:95
* @route '/precalificaciones'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const prequalifications = {
    store: Object.assign(store, store),
}

export default prequalifications