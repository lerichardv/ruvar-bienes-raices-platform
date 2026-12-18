import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\PropertyRequestFollowUpController::store
* @see app/Http/Controllers/PropertyRequestFollowUpController.php:21
* @route '/dashboard/solicitudes/{propertyRequest}/seguimientos'
*/
export const store = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/solicitudes/{propertyRequest}/seguimientos',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PropertyRequestFollowUpController::store
* @see app/Http/Controllers/PropertyRequestFollowUpController.php:21
* @route '/dashboard/solicitudes/{propertyRequest}/seguimientos'
*/
store.url = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { propertyRequest: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { propertyRequest: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            propertyRequest: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        propertyRequest: typeof args.propertyRequest === 'object'
        ? args.propertyRequest.id
        : args.propertyRequest,
    }

    return store.definition.url
            .replace('{propertyRequest}', parsedArgs.propertyRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyRequestFollowUpController::store
* @see app/Http/Controllers/PropertyRequestFollowUpController.php:21
* @route '/dashboard/solicitudes/{propertyRequest}/seguimientos'
*/
store.post = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyRequestFollowUpController::store
* @see app/Http/Controllers/PropertyRequestFollowUpController.php:21
* @route '/dashboard/solicitudes/{propertyRequest}/seguimientos'
*/
const storeForm = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyRequestFollowUpController::store
* @see app/Http/Controllers/PropertyRequestFollowUpController.php:21
* @route '/dashboard/solicitudes/{propertyRequest}/seguimientos'
*/
storeForm.post = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const PropertyRequestFollowUpController = { store }

export default PropertyRequestFollowUpController