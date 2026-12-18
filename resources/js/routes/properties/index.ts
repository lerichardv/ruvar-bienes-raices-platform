import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:31
* @route '/dashboard/propiedades'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/propiedades',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:31
* @route '/dashboard/propiedades'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:31
* @route '/dashboard/propiedades'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:31
* @route '/dashboard/propiedades'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:31
* @route '/dashboard/propiedades'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:31
* @route '/dashboard/propiedades'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:31
* @route '/dashboard/propiedades'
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
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
export const archived = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: archived.url(options),
    method: 'get',
})

archived.definition = {
    methods: ["get","head"],
    url: '/dashboard/propiedades/archivadas',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
archived.url = (options?: RouteQueryOptions) => {
    return archived.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
archived.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: archived.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
archived.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: archived.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
const archivedForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: archived.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
archivedForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: archived.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:23
* @route '/dashboard/propiedades/archivadas'
*/
archivedForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: archived.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

archived.form = archivedForm

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:239
* @route '/dashboard/propiedades'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/propiedades',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:239
* @route '/dashboard/propiedades'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:239
* @route '/dashboard/propiedades'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:239
* @route '/dashboard/propiedades'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:239
* @route '/dashboard/propiedades'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\PropertyController::update
* @see app/Http/Controllers/PropertyController.php:308
* @route '/dashboard/propiedades/{property}'
*/
export const update = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/propiedades/{property}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\PropertyController::update
* @see app/Http/Controllers/PropertyController.php:308
* @route '/dashboard/propiedades/{property}'
*/
update.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::update
* @see app/Http/Controllers/PropertyController.php:308
* @route '/dashboard/propiedades/{property}'
*/
update.put = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\PropertyController::update
* @see app/Http/Controllers/PropertyController.php:308
* @route '/dashboard/propiedades/{property}'
*/
const updateForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::update
* @see app/Http/Controllers/PropertyController.php:308
* @route '/dashboard/propiedades/{property}'
*/
updateForm.put = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/propiedades/{property}/proyecto'
*/
export const assignProject = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: assignProject.url(args, options),
    method: 'patch',
})

assignProject.definition = {
    methods: ["patch"],
    url: '/dashboard/propiedades/{property}/proyecto',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/propiedades/{property}/proyecto'
*/
assignProject.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return assignProject.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/propiedades/{property}/proyecto'
*/
assignProject.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: assignProject.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/propiedades/{property}/proyecto'
*/
const assignProjectForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assignProject.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/propiedades/{property}/proyecto'
*/
assignProjectForm.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assignProject.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

assignProject.form = assignProjectForm

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
export const toggleStatus = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus.url(args, options),
    method: 'patch',
})

toggleStatus.definition = {
    methods: ["patch"],
    url: '/dashboard/propiedades/{property}/toggle-status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
toggleStatus.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return toggleStatus.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
toggleStatus.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
const toggleStatusForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
toggleStatusForm.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

toggleStatus.form = toggleStatusForm

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
export const destroy = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/dashboard/propiedades/{property}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
destroy.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
destroy.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
const destroyForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
destroyForm.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
export const restore = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

restore.definition = {
    methods: ["post"],
    url: '/dashboard/propiedades/{property}/restaurar',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
restore.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return restore.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
restore.post = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
const restoreForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/propiedades/{property}/restaurar'
*/
restoreForm.post = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

restore.form = restoreForm

/**
* @see \App\Http\Controllers\ArchivedPropertyController::forceDestroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
export const forceDestroy = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: forceDestroy.url(args, options),
    method: 'delete',
})

forceDestroy.definition = {
    methods: ["delete"],
    url: '/dashboard/propiedades/{property}/forzar-eliminacion',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::forceDestroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
forceDestroy.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return forceDestroy.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::forceDestroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
forceDestroy.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: forceDestroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::forceDestroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
const forceDestroyForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: forceDestroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::forceDestroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/propiedades/{property}/forzar-eliminacion'
*/
forceDestroyForm.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: forceDestroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

forceDestroy.form = forceDestroyForm

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
export const show = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/propiedades/{property}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
show.url = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { property: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
        args = { property: args.slug }
    }

    if (Array.isArray(args)) {
        args = {
            property: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        property: typeof args.property === 'object'
        ? args.property.slug
        : args.property,
    }

    return show.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
show.get = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
show.head = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
const showForm = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
showForm.get = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
showForm.head = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

const properties = {
    index: Object.assign(index, index),
    archived: Object.assign(archived, archived),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    assignProject: Object.assign(assignProject, assignProject),
    toggleStatus: Object.assign(toggleStatus, toggleStatus),
    destroy: Object.assign(destroy, destroy),
    restore: Object.assign(restore, restore),
    forceDestroy: Object.assign(forceDestroy, forceDestroy),
    show: Object.assign(show, show),
}

export default properties