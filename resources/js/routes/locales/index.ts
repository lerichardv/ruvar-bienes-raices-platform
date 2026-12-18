import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/locales',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::index
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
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
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
export const archived = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: archived.url(options),
    method: 'get',
})

archived.definition = {
    methods: ["get","head"],
    url: '/dashboard/locales/archivados',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
archived.url = (options?: RouteQueryOptions) => {
    return archived.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
archived.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: archived.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
archived.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: archived.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
const archivedForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: archived.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
*/
archivedForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: archived.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::archived
* @see app/Http/Controllers/ArchivedPropertyController.php:31
* @route '/dashboard/locales/archivados'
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
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/locales',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::store
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\PropertyController::update
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
*/
export const update = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/locales/{property}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\PropertyController::update
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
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
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
*/
update.put = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\PropertyController::update
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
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
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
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
* @route '/dashboard/locales/{property}/proyecto'
*/
export const assignProject = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: assignProject.url(args, options),
    method: 'patch',
})

assignProject.definition = {
    methods: ["patch"],
    url: '/dashboard/locales/{property}/proyecto',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/locales/{property}/proyecto'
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
* @route '/dashboard/locales/{property}/proyecto'
*/
assignProject.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: assignProject.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/locales/{property}/proyecto'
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
* @route '/dashboard/locales/{property}/proyecto'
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
* @route '/dashboard/locales/{property}/toggle-status'
*/
export const toggleStatus = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus.url(args, options),
    method: 'patch',
})

toggleStatus.definition = {
    methods: ["patch"],
    url: '/dashboard/locales/{property}/toggle-status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/locales/{property}/toggle-status'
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
* @route '/dashboard/locales/{property}/toggle-status'
*/
toggleStatus.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/locales/{property}/toggle-status'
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
* @route '/dashboard/locales/{property}/toggle-status'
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
* @route '/dashboard/locales/{property}'
*/
export const destroy = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/dashboard/locales/{property}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/locales/{property}'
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
* @route '/dashboard/locales/{property}'
*/
destroy.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/locales/{property}'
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
* @route '/dashboard/locales/{property}'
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
* @route '/dashboard/locales/{property}/restaurar'
*/
export const restore = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

restore.definition = {
    methods: ["post"],
    url: '/dashboard/locales/{property}/restaurar',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/locales/{property}/restaurar'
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
* @route '/dashboard/locales/{property}/restaurar'
*/
restore.post = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/locales/{property}/restaurar'
*/
const restoreForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::restore
* @see app/Http/Controllers/ArchivedPropertyController.php:74
* @route '/dashboard/locales/{property}/restaurar'
*/
restoreForm.post = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

restore.form = restoreForm

/**
* @see \App\Http\Controllers\ArchivedPropertyController::forceDestroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/locales/{property}/forzar-eliminacion'
*/
export const forceDestroy = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: forceDestroy.url(args, options),
    method: 'delete',
})

forceDestroy.definition = {
    methods: ["delete"],
    url: '/dashboard/locales/{property}/forzar-eliminacion',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\ArchivedPropertyController::forceDestroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/locales/{property}/forzar-eliminacion'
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
* @route '/dashboard/locales/{property}/forzar-eliminacion'
*/
forceDestroy.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: forceDestroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\ArchivedPropertyController::forceDestroy
* @see app/Http/Controllers/ArchivedPropertyController.php:88
* @route '/dashboard/locales/{property}/forzar-eliminacion'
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
* @route '/dashboard/locales/{property}/forzar-eliminacion'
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
* @route '/locales/{property}'
*/
export const show = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/locales/{property}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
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
* @route '/locales/{property}'
*/
show.get = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
show.head = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
const showForm = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
showForm.get = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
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

const locales = {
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

export default locales