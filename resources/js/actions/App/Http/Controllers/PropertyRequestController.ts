import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\PropertyRequestController::index
* @see app/Http/Controllers/PropertyRequestController.php:28
* @route '/dashboard/solicitudes'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/solicitudes',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyRequestController::index
* @see app/Http/Controllers/PropertyRequestController.php:28
* @route '/dashboard/solicitudes'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyRequestController::index
* @see app/Http/Controllers/PropertyRequestController.php:28
* @route '/dashboard/solicitudes'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::index
* @see app/Http/Controllers/PropertyRequestController.php:28
* @route '/dashboard/solicitudes'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::index
* @see app/Http/Controllers/PropertyRequestController.php:28
* @route '/dashboard/solicitudes'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::index
* @see app/Http/Controllers/PropertyRequestController.php:28
* @route '/dashboard/solicitudes'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::index
* @see app/Http/Controllers/PropertyRequestController.php:28
* @route '/dashboard/solicitudes'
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
* @see \App\Http\Controllers\PropertyRequestController::update
* @see app/Http/Controllers/PropertyRequestController.php:134
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
export const update = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/dashboard/solicitudes/{propertyRequest}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyRequestController::update
* @see app/Http/Controllers/PropertyRequestController.php:134
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
update.url = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{propertyRequest}', parsedArgs.propertyRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyRequestController::update
* @see app/Http/Controllers/PropertyRequestController.php:134
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
update.patch = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::update
* @see app/Http/Controllers/PropertyRequestController.php:134
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
const updateForm = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::update
* @see app/Http/Controllers/PropertyRequestController.php:134
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
updateForm.patch = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\PropertyRequestController::destroy
* @see app/Http/Controllers/PropertyRequestController.php:155
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
export const destroy = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/dashboard/solicitudes/{propertyRequest}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PropertyRequestController::destroy
* @see app/Http/Controllers/PropertyRequestController.php:155
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
destroy.url = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{propertyRequest}', parsedArgs.propertyRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyRequestController::destroy
* @see app/Http/Controllers/PropertyRequestController.php:155
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
destroy.delete = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::destroy
* @see app/Http/Controllers/PropertyRequestController.php:155
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
const destroyForm = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyRequestController::destroy
* @see app/Http/Controllers/PropertyRequestController.php:155
* @route '/dashboard/solicitudes/{propertyRequest}'
*/
destroyForm.delete = (args: { propertyRequest: number | { id: number } } | [propertyRequest: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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

const PropertyRequestController = { index, update, destroy, store }

export default PropertyRequestController