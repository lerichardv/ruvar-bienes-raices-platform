import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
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
const assignProject73d75157ca22507ae0a478bea36302e2 = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: assignProject73d75157ca22507ae0a478bea36302e2.url(args, options),
    method: 'patch',
})

assignProject73d75157ca22507ae0a478bea36302e2.definition = {
    methods: ["patch"],
    url: '/dashboard/propiedades/{property}/proyecto',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/propiedades/{property}/proyecto'
*/
assignProject73d75157ca22507ae0a478bea36302e2.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return assignProject73d75157ca22507ae0a478bea36302e2.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/propiedades/{property}/proyecto'
*/
assignProject73d75157ca22507ae0a478bea36302e2.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: assignProject73d75157ca22507ae0a478bea36302e2.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/propiedades/{property}/proyecto'
*/
const assignProject73d75157ca22507ae0a478bea36302e2Form = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assignProject73d75157ca22507ae0a478bea36302e2.url(args, {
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
assignProject73d75157ca22507ae0a478bea36302e2Form.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assignProject73d75157ca22507ae0a478bea36302e2.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

assignProject73d75157ca22507ae0a478bea36302e2.form = assignProject73d75157ca22507ae0a478bea36302e2Form
/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/locales/{property}/proyecto'
*/
const assignProjecta9ef0069a0708be3a86a524ab9b107eb = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: assignProjecta9ef0069a0708be3a86a524ab9b107eb.url(args, options),
    method: 'patch',
})

assignProjecta9ef0069a0708be3a86a524ab9b107eb.definition = {
    methods: ["patch"],
    url: '/dashboard/locales/{property}/proyecto',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/locales/{property}/proyecto'
*/
assignProjecta9ef0069a0708be3a86a524ab9b107eb.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return assignProjecta9ef0069a0708be3a86a524ab9b107eb.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/locales/{property}/proyecto'
*/
assignProjecta9ef0069a0708be3a86a524ab9b107eb.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: assignProjecta9ef0069a0708be3a86a524ab9b107eb.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyController::assignProject
* @see app/Http/Controllers/PropertyController.php:371
* @route '/dashboard/locales/{property}/proyecto'
*/
const assignProjecta9ef0069a0708be3a86a524ab9b107ebForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assignProjecta9ef0069a0708be3a86a524ab9b107eb.url(args, {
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
assignProjecta9ef0069a0708be3a86a524ab9b107ebForm.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assignProjecta9ef0069a0708be3a86a524ab9b107eb.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

assignProjecta9ef0069a0708be3a86a524ab9b107eb.form = assignProjecta9ef0069a0708be3a86a524ab9b107ebForm

/**
* Multiple routes resolve to \App\Http\Controllers\PropertyController::assignProject, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `assignProject['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const assignProject = {
    '/dashboard/propiedades/{property}/proyecto': assignProject73d75157ca22507ae0a478bea36302e2,
    '/dashboard/locales/{property}/proyecto': assignProjecta9ef0069a0708be3a86a524ab9b107eb,
}

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
const toggleStatus39d4b2b3d11ff39bb8ddb21504d17710 = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.url(args, options),
    method: 'patch',
})

toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.definition = {
    methods: ["patch"],
    url: '/dashboard/propiedades/{property}/toggle-status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/propiedades/{property}/toggle-status'
*/
const toggleStatus39d4b2b3d11ff39bb8ddb21504d17710Form = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.url(args, {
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
toggleStatus39d4b2b3d11ff39bb8ddb21504d17710Form.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

toggleStatus39d4b2b3d11ff39bb8ddb21504d17710.form = toggleStatus39d4b2b3d11ff39bb8ddb21504d17710Form
/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/locales/{property}/toggle-status'
*/
const toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.url(args, options),
    method: 'patch',
})

toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.definition = {
    methods: ["patch"],
    url: '/dashboard/locales/{property}/toggle-status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/locales/{property}/toggle-status'
*/
toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/locales/{property}/toggle-status'
*/
toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PropertyController::toggleStatus
* @see app/Http/Controllers/PropertyController.php:406
* @route '/dashboard/locales/{property}/toggle-status'
*/
const toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69aForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.url(args, {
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
toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69aForm.patch = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a.form = toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69aForm

/**
* Multiple routes resolve to \App\Http\Controllers\PropertyController::toggleStatus, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `toggleStatus['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const toggleStatus = {
    '/dashboard/propiedades/{property}/toggle-status': toggleStatus39d4b2b3d11ff39bb8ddb21504d17710,
    '/dashboard/locales/{property}/toggle-status': toggleStatus6bf7dbc9e9b59edb57f1312ee0c1b69a,
}

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
const destroy6739a128007e1a6d065b2d433f598706 = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy6739a128007e1a6d065b2d433f598706.url(args, options),
    method: 'delete',
})

destroy6739a128007e1a6d065b2d433f598706.definition = {
    methods: ["delete"],
    url: '/dashboard/propiedades/{property}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
destroy6739a128007e1a6d065b2d433f598706.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy6739a128007e1a6d065b2d433f598706.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
destroy6739a128007e1a6d065b2d433f598706.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy6739a128007e1a6d065b2d433f598706.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/propiedades/{property}'
*/
const destroy6739a128007e1a6d065b2d433f598706Form = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy6739a128007e1a6d065b2d433f598706.url(args, {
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
destroy6739a128007e1a6d065b2d433f598706Form.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy6739a128007e1a6d065b2d433f598706.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy6739a128007e1a6d065b2d433f598706.form = destroy6739a128007e1a6d065b2d433f598706Form
/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/locales/{property}'
*/
const destroy176915b5a05c4193e156420961434129 = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy176915b5a05c4193e156420961434129.url(args, options),
    method: 'delete',
})

destroy176915b5a05c4193e156420961434129.definition = {
    methods: ["delete"],
    url: '/dashboard/locales/{property}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/locales/{property}'
*/
destroy176915b5a05c4193e156420961434129.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy176915b5a05c4193e156420961434129.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/locales/{property}'
*/
destroy176915b5a05c4193e156420961434129.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy176915b5a05c4193e156420961434129.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\PropertyController::destroy
* @see app/Http/Controllers/PropertyController.php:426
* @route '/dashboard/locales/{property}'
*/
const destroy176915b5a05c4193e156420961434129Form = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy176915b5a05c4193e156420961434129.url(args, {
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
destroy176915b5a05c4193e156420961434129Form.delete = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy176915b5a05c4193e156420961434129.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy176915b5a05c4193e156420961434129.form = destroy176915b5a05c4193e156420961434129Form

/**
* Multiple routes resolve to \App\Http\Controllers\PropertyController::destroy, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `destroy['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const destroy = {
    '/dashboard/propiedades/{property}': destroy6739a128007e1a6d065b2d433f598706,
    '/dashboard/locales/{property}': destroy176915b5a05c4193e156420961434129,
}

/**
* @see \App\Http\Controllers\PropertyController::localesIndex
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
export const localesIndex = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: localesIndex.url(options),
    method: 'get',
})

localesIndex.definition = {
    methods: ["get","head"],
    url: '/dashboard/locales',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::localesIndex
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
localesIndex.url = (options?: RouteQueryOptions) => {
    return localesIndex.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::localesIndex
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
localesIndex.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: localesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::localesIndex
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
localesIndex.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: localesIndex.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::localesIndex
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
const localesIndexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: localesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::localesIndex
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
*/
localesIndexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: localesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::localesIndex
* @see app/Http/Controllers/PropertyController.php:39
* @route '/dashboard/locales'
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

/**
* @see \App\Http\Controllers\PropertyController::storeLocal
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
export const storeLocal = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeLocal.url(options),
    method: 'post',
})

storeLocal.definition = {
    methods: ["post"],
    url: '/dashboard/locales',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PropertyController::storeLocal
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
storeLocal.url = (options?: RouteQueryOptions) => {
    return storeLocal.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::storeLocal
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
storeLocal.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeLocal.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::storeLocal
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
const storeLocalForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeLocal.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::storeLocal
* @see app/Http/Controllers/PropertyController.php:247
* @route '/dashboard/locales'
*/
storeLocalForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeLocal.url(options),
    method: 'post',
})

storeLocal.form = storeLocalForm

/**
* @see \App\Http\Controllers\PropertyController::updateLocal
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
*/
export const updateLocal = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateLocal.url(args, options),
    method: 'put',
})

updateLocal.definition = {
    methods: ["put"],
    url: '/dashboard/locales/{property}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\PropertyController::updateLocal
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
*/
updateLocal.url = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return updateLocal.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::updateLocal
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
*/
updateLocal.put = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateLocal.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\PropertyController::updateLocal
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
*/
const updateLocalForm = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateLocal.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PropertyController::updateLocal
* @see app/Http/Controllers/PropertyController.php:316
* @route '/dashboard/locales/{property}'
*/
updateLocalForm.put = (args: { property: number | { id: number } } | [property: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateLocal.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updateLocal.form = updateLocalForm

/**
* @see \App\Http\Controllers\PropertyController::publicIndex
* @see app/Http/Controllers/PropertyController.php:125
* @route '/propiedades'
*/
export const publicIndex = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: publicIndex.url(options),
    method: 'get',
})

publicIndex.definition = {
    methods: ["get","head"],
    url: '/propiedades',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::publicIndex
* @see app/Http/Controllers/PropertyController.php:125
* @route '/propiedades'
*/
publicIndex.url = (options?: RouteQueryOptions) => {
    return publicIndex.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::publicIndex
* @see app/Http/Controllers/PropertyController.php:125
* @route '/propiedades'
*/
publicIndex.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: publicIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::publicIndex
* @see app/Http/Controllers/PropertyController.php:125
* @route '/propiedades'
*/
publicIndex.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: publicIndex.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::publicIndex
* @see app/Http/Controllers/PropertyController.php:125
* @route '/propiedades'
*/
const publicIndexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: publicIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::publicIndex
* @see app/Http/Controllers/PropertyController.php:125
* @route '/propiedades'
*/
publicIndexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: publicIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::publicIndex
* @see app/Http/Controllers/PropertyController.php:125
* @route '/propiedades'
*/
publicIndexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: publicIndex.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

publicIndex.form = publicIndexForm

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
const show0f0fd6613739f7d5abe9babfe05c33d5 = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show0f0fd6613739f7d5abe9babfe05c33d5.url(args, options),
    method: 'get',
})

show0f0fd6613739f7d5abe9babfe05c33d5.definition = {
    methods: ["get","head"],
    url: '/propiedades/{property}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
show0f0fd6613739f7d5abe9babfe05c33d5.url = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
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

    return show0f0fd6613739f7d5abe9babfe05c33d5.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
show0f0fd6613739f7d5abe9babfe05c33d5.get = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show0f0fd6613739f7d5abe9babfe05c33d5.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
show0f0fd6613739f7d5abe9babfe05c33d5.head = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show0f0fd6613739f7d5abe9babfe05c33d5.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
const show0f0fd6613739f7d5abe9babfe05c33d5Form = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show0f0fd6613739f7d5abe9babfe05c33d5.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
show0f0fd6613739f7d5abe9babfe05c33d5Form.get = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show0f0fd6613739f7d5abe9babfe05c33d5.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/propiedades/{property}'
*/
show0f0fd6613739f7d5abe9babfe05c33d5Form.head = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show0f0fd6613739f7d5abe9babfe05c33d5.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show0f0fd6613739f7d5abe9babfe05c33d5.form = show0f0fd6613739f7d5abe9babfe05c33d5Form
/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
const show0f7d3177caea2898e2c8a8efc1d50711 = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show0f7d3177caea2898e2c8a8efc1d50711.url(args, options),
    method: 'get',
})

show0f7d3177caea2898e2c8a8efc1d50711.definition = {
    methods: ["get","head"],
    url: '/locales/{property}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
show0f7d3177caea2898e2c8a8efc1d50711.url = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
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

    return show0f7d3177caea2898e2c8a8efc1d50711.definition.url
            .replace('{property}', parsedArgs.property.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
show0f7d3177caea2898e2c8a8efc1d50711.get = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show0f7d3177caea2898e2c8a8efc1d50711.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
show0f7d3177caea2898e2c8a8efc1d50711.head = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show0f7d3177caea2898e2c8a8efc1d50711.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
const show0f7d3177caea2898e2c8a8efc1d50711Form = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show0f7d3177caea2898e2c8a8efc1d50711.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
show0f7d3177caea2898e2c8a8efc1d50711Form.get = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show0f7d3177caea2898e2c8a8efc1d50711.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::show
* @see app/Http/Controllers/PropertyController.php:193
* @route '/locales/{property}'
*/
show0f7d3177caea2898e2c8a8efc1d50711Form.head = (args: { property: string | { slug: string } } | [property: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show0f7d3177caea2898e2c8a8efc1d50711.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show0f7d3177caea2898e2c8a8efc1d50711.form = show0f7d3177caea2898e2c8a8efc1d50711Form

/**
* Multiple routes resolve to \App\Http\Controllers\PropertyController::show, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `show['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const show = {
    '/propiedades/{property}': show0f0fd6613739f7d5abe9babfe05c33d5,
    '/locales/{property}': show0f7d3177caea2898e2c8a8efc1d50711,
}

/**
* @see \App\Http\Controllers\PropertyController::publicLocalesIndex
* @see app/Http/Controllers/PropertyController.php:133
* @route '/locales'
*/
export const publicLocalesIndex = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: publicLocalesIndex.url(options),
    method: 'get',
})

publicLocalesIndex.definition = {
    methods: ["get","head"],
    url: '/locales',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PropertyController::publicLocalesIndex
* @see app/Http/Controllers/PropertyController.php:133
* @route '/locales'
*/
publicLocalesIndex.url = (options?: RouteQueryOptions) => {
    return publicLocalesIndex.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PropertyController::publicLocalesIndex
* @see app/Http/Controllers/PropertyController.php:133
* @route '/locales'
*/
publicLocalesIndex.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: publicLocalesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::publicLocalesIndex
* @see app/Http/Controllers/PropertyController.php:133
* @route '/locales'
*/
publicLocalesIndex.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: publicLocalesIndex.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PropertyController::publicLocalesIndex
* @see app/Http/Controllers/PropertyController.php:133
* @route '/locales'
*/
const publicLocalesIndexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: publicLocalesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::publicLocalesIndex
* @see app/Http/Controllers/PropertyController.php:133
* @route '/locales'
*/
publicLocalesIndexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: publicLocalesIndex.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PropertyController::publicLocalesIndex
* @see app/Http/Controllers/PropertyController.php:133
* @route '/locales'
*/
publicLocalesIndexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: publicLocalesIndex.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

publicLocalesIndex.form = publicLocalesIndexForm

const PropertyController = { index, store, update, assignProject, toggleStatus, destroy, localesIndex, storeLocal, updateLocal, publicIndex, show, publicLocalesIndex }

export default PropertyController