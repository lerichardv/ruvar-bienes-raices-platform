import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\PropertyRequestController::store
* @see app/Http/Controllers/PropertyRequestController.php:100
* @route '/solicitudes-propiedad'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/solicitudes-propiedad',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PropertyRequestController::store
* @see app/Http/Controllers/PropertyRequestController.php:100
* @route '/solicitudes-propiedad'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyRequestController::store
* @see app/Http/Controllers/PropertyRequestController.php:100
* @route '/solicitudes-propiedad'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::store
* @see app/Http/Controllers/PropertyRequestController.php:100
* @route '/solicitudes-propiedad'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::store
* @see app/Http/Controllers/PropertyRequestController.php:100
* @route '/solicitudes-propiedad'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const propertyRequests = {
    store: Object.assign(store, store),
}

export default propertyRequests