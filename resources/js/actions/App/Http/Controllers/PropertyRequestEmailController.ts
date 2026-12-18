import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\PropertyRequestEmailController::store
* @see app/Http/Controllers/PropertyRequestEmailController.php:24
* @route '/dashboard/solicitudes/{propertyRequest}/correo'
*/
export const store = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/solicitudes/{propertyRequest}/correo',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PropertyRequestEmailController::store
* @see app/Http/Controllers/PropertyRequestEmailController.php:24
* @route '/dashboard/solicitudes/{propertyRequest}/correo'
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
* @see \App\Http\Controllers\PropertyRequestEmailController::store
* @see app/Http/Controllers/PropertyRequestEmailController.php:24
* @route '/dashboard/solicitudes/{propertyRequest}/correo'
*/
store.post = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyRequestEmailController::store
* @see app/Http/Controllers/PropertyRequestEmailController.php:24
* @route '/dashboard/solicitudes/{propertyRequest}/correo'
*/
const storeForm = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyRequestEmailController::store
* @see app/Http/Controllers/PropertyRequestEmailController.php:24
* @route '/dashboard/solicitudes/{propertyRequest}/correo'
*/
storeForm.post = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const PropertyRequestEmailController = { store }

export default PropertyRequestEmailController