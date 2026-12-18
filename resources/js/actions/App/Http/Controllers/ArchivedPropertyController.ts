import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ArchivedPropertyController::index
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/propiedades/archivadas',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::index
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::index
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::index
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::index
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::index
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::index
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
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
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
const restore44508dec47d0f6a06e3b9baf237097c2 = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore44508dec47d0f6a06e3b9baf237097c2.url(args, options),
    method: 'post',
})

restore44508dec47d0f6a06e3b9baf237097c2.definition = {
    methods: ["post"],
    url: '/dashboard/propiedades/{property}/restaurar',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
restore44508dec47d0f6a06e3b9baf237097c2.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { property: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { property: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            property: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        property: typeof args.property === 'object'
        ? args.property.id
        : args.property,
    }

    return restore44508dec47d0f6a06e3b9baf237097c2.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
restore44508dec47d0f6a06e3b9baf237097c2.post = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore44508dec47d0f6a06e3b9baf237097c2.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
const restore44508dec47d0f6a06e3b9baf237097c2Form = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore44508dec47d0f6a06e3b9baf237097c2.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
restore44508dec47d0f6a06e3b9baf237097c2Form.post = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore44508dec47d0f6a06e3b9baf237097c2.url(args, options),
    method: 'post',
})

restore44508dec47d0f6a06e3b9baf237097c2.form = restore44508dec47d0f6a06e3b9baf237097c2Form
/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/locales/{property}/restaurar'
*/
const restore766c5772b42b3bc621e918a3085bb650 = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore766c5772b42b3bc621e918a3085bb650.url(args, options),
    method: 'post',
})

restore766c5772b42b3bc621e918a3085bb650.definition = {
    methods: ["post"],
    url: '/dashboard/locales/{property}/restaurar',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/locales/{property}/restaurar'
*/
restore766c5772b42b3bc621e918a3085bb650.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { property: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { property: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            property: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        property: typeof args.property === 'object'
        ? args.property.id
        : args.property,
    }

    return restore766c5772b42b3bc621e918a3085bb650.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/locales/{property}/restaurar'
*/
restore766c5772b42b3bc621e918a3085bb650.post = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore766c5772b42b3bc621e918a3085bb650.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/locales/{property}/restaurar'
*/
const restore766c5772b42b3bc621e918a3085bb650Form = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore766c5772b42b3bc621e918a3085bb650.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/locales/{property}/restaurar'
*/
restore766c5772b42b3bc621e918a3085bb650Form.post = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore766c5772b42b3bc621e918a3085bb650.url(args, options),
    method: 'post',
})

restore766c5772b42b3bc621e918a3085bb650.form = restore766c5772b42b3bc621e918a3085bb650Form

/**
* Multiple routes resolve to \App\Http\Controllers\ArchivedPropertyController::restore, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `restore['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const restore = {
    '/dashboard/propiedades/{property}/restaurar': restore44508dec47d0f6a06e3b9baf237097c2,
    '/dashboard/locales/{property}/restaurar': restore766c5772b42b3bc621e918a3085bb650,
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
const destroy981c8c61d61f126d8504fa315f62c8dd = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy981c8c61d61f126d8504fa315f62c8dd.url(args, options),
    method: 'delete',
})

destroy981c8c61d61f126d8504fa315f62c8dd.definition = {
    methods: ["delete"],
    url: '/dashboard/propiedades/{property}/forzar-eliminacion',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
destroy981c8c61d61f126d8504fa315f62c8dd.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { property: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { property: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            property: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        property: typeof args.property === 'object'
        ? args.property.id
        : args.property,
    }

    return destroy981c8c61d61f126d8504fa315f62c8dd.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
destroy981c8c61d61f126d8504fa315f62c8dd.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy981c8c61d61f126d8504fa315f62c8dd.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
const destroy981c8c61d61f126d8504fa315f62c8ddForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy981c8c61d61f126d8504fa315f62c8dd.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
destroy981c8c61d61f126d8504fa315f62c8ddForm.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy981c8c61d61f126d8504fa315f62c8dd.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy981c8c61d61f126d8504fa315f62c8dd.form = destroy981c8c61d61f126d8504fa315f62c8ddForm
/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/locales/{property}/forzar-eliminacion'
*/
const destroy761897176e571f4192aa0c3ef2d341ae = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy761897176e571f4192aa0c3ef2d341ae.url(args, options),
    method: 'delete',
})

destroy761897176e571f4192aa0c3ef2d341ae.definition = {
    methods: ["delete"],
    url: '/dashboard/locales/{property}/forzar-eliminacion',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/locales/{property}/forzar-eliminacion'
*/
destroy761897176e571f4192aa0c3ef2d341ae.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { property: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { property: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            property: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        property: typeof args.property === 'object'
        ? args.property.id
        : args.property,
    }

    return destroy761897176e571f4192aa0c3ef2d341ae.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/locales/{property}/forzar-eliminacion'
*/
destroy761897176e571f4192aa0c3ef2d341ae.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy761897176e571f4192aa0c3ef2d341ae.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/locales/{property}/forzar-eliminacion'
*/
const destroy761897176e571f4192aa0c3ef2d341aeForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy761897176e571f4192aa0c3ef2d341ae.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::destroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/locales/{property}/forzar-eliminacion'
*/
destroy761897176e571f4192aa0c3ef2d341aeForm.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy761897176e571f4192aa0c3ef2d341ae.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy761897176e571f4192aa0c3ef2d341ae.form = destroy761897176e571f4192aa0c3ef2d341aeForm

/**
* Multiple routes resolve to \App\Http\Controllers\ArchivedPropertyController::destroy, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `destroy['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const destroy = {
    '/dashboard/propiedades/{property}/forzar-eliminacion': destroy981c8c61d61f126d8504fa315f62c8dd,
    '/dashboard/locales/{property}/forzar-eliminacion': destroy761897176e571f4192aa0c3ef2d341ae,
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::localesIndex
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
export const localesIndex = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: localesIndex.url(options),
    method: 'get',
})

localesIndex.definition = {
    methods: ["get","head"],
    url: '/dashboard/locales/archivados',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::localesIndex
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
localesIndex.url = (options?: RouteQueryOptions) => {
    return localesIndex.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::localesIndex
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
localesIndex.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: localesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::localesIndex
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
localesIndex.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: localesIndex.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::localesIndex
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
const localesIndexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: localesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::localesIndex
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
localesIndexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: localesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::localesIndex
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
localesIndexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: localesIndex.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

localesIndex.form = localesIndexForm

const ArchivedPropertyController = { index, restore, destroy, localesIndex }

export default ArchivedPropertyController