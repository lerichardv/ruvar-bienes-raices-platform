import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SlideController::store
* @see app/Http/Controllers/SlideController.php:25
* @route '/dashboard/sliders/{slider}/slides'
*/
export const store = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/sliders/{slider}/slides',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SlideController::store
* @see app/Http/Controllers/SlideController.php:25
* @route '/dashboard/sliders/{slider}/slides'
*/
store.url = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slider: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { slider: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            slider: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slider: typeof args.slider === 'object'
        ? args.slider.id
        : args.slider,
    }

    return store.definition.url
            .replace('{slider}', parsedArgs.slider.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SlideController::store
* @see app/Http/Controllers/SlideController.php:25
* @route '/dashboard/sliders/{slider}/slides'
*/
store.post = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SlideController::store
* @see app/Http/Controllers/SlideController.php:25
* @route '/dashboard/sliders/{slider}/slides'
*/
const storeForm = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SlideController::store
* @see app/Http/Controllers/SlideController.php:25
* @route '/dashboard/sliders/{slider}/slides'
*/
storeForm.post = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\SlideController::update
* @see app/Http/Controllers/SlideController.php:47
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
export const update = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/sliders/{slider}/slides/{slide}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\SlideController::update
* @see app/Http/Controllers/SlideController.php:47
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
update.url = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            slider: args[0],
            slide: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slider: typeof args.slider === 'object'
        ? args.slider.id
        : args.slider,
        slide: typeof args.slide === 'object'
        ? args.slide.id
        : args.slide,
    }

    return update.definition.url
            .replace('{slider}', parsedArgs.slider.toString())
            .replace('{slide}', parsedArgs.slide.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SlideController::update
* @see app/Http/Controllers/SlideController.php:47
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
update.put = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\SlideController::update
* @see app/Http/Controllers/SlideController.php:47
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
const updateForm = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SlideController::update
* @see app/Http/Controllers/SlideController.php:47
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
updateForm.put = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\SlideController::reorder
* @see app/Http/Controllers/SlideController.php:71
* @route '/dashboard/sliders/{slider}/slides/reorder'
*/
export const reorder = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: reorder.url(args, options),
    method: 'patch',
})

reorder.definition = {
    methods: ["patch"],
    url: '/dashboard/sliders/{slider}/slides/reorder',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SlideController::reorder
* @see app/Http/Controllers/SlideController.php:71
* @route '/dashboard/sliders/{slider}/slides/reorder'
*/
reorder.url = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slider: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { slider: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            slider: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slider: typeof args.slider === 'object'
        ? args.slider.id
        : args.slider,
    }

    return reorder.definition.url
            .replace('{slider}', parsedArgs.slider.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SlideController::reorder
* @see app/Http/Controllers/SlideController.php:71
* @route '/dashboard/sliders/{slider}/slides/reorder'
*/
reorder.patch = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: reorder.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\SlideController::reorder
* @see app/Http/Controllers/SlideController.php:71
* @route '/dashboard/sliders/{slider}/slides/reorder'
*/
const reorderForm = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reorder.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SlideController::reorder
* @see app/Http/Controllers/SlideController.php:71
* @route '/dashboard/sliders/{slider}/slides/reorder'
*/
reorderForm.patch = (args: { slider: number | { id: number } } | [slider: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reorder.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

reorder.form = reorderForm

/**
* @see \App\Http\Controllers\SlideController::toggleStatus
* @see app/Http/Controllers/SlideController.php:92
* @route '/dashboard/sliders/{slider}/slides/{slide}/toggle-status'
*/
export const toggleStatus = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus.url(args, options),
    method: 'patch',
})

toggleStatus.definition = {
    methods: ["patch"],
    url: '/dashboard/sliders/{slider}/slides/{slide}/toggle-status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\SlideController::toggleStatus
* @see app/Http/Controllers/SlideController.php:92
* @route '/dashboard/sliders/{slider}/slides/{slide}/toggle-status'
*/
toggleStatus.url = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            slider: args[0],
            slide: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slider: typeof args.slider === 'object'
        ? args.slider.id
        : args.slider,
        slide: typeof args.slide === 'object'
        ? args.slide.id
        : args.slide,
    }

    return toggleStatus.definition.url
            .replace('{slider}', parsedArgs.slider.toString())
            .replace('{slide}', parsedArgs.slide.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SlideController::toggleStatus
* @see app/Http/Controllers/SlideController.php:92
* @route '/dashboard/sliders/{slider}/slides/{slide}/toggle-status'
*/
toggleStatus.patch = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\SlideController::toggleStatus
* @see app/Http/Controllers/SlideController.php:92
* @route '/dashboard/sliders/{slider}/slides/{slide}/toggle-status'
*/
const toggleStatusForm = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SlideController::toggleStatus
* @see app/Http/Controllers/SlideController.php:92
* @route '/dashboard/sliders/{slider}/slides/{slide}/toggle-status'
*/
toggleStatusForm.patch = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\SlideController::destroy
* @see app/Http/Controllers/SlideController.php:112
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
export const destroy = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/dashboard/sliders/{slider}/slides/{slide}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\SlideController::destroy
* @see app/Http/Controllers/SlideController.php:112
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
destroy.url = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            slider: args[0],
            slide: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slider: typeof args.slider === 'object'
        ? args.slider.id
        : args.slider,
        slide: typeof args.slide === 'object'
        ? args.slide.id
        : args.slide,
    }

    return destroy.definition.url
            .replace('{slider}', parsedArgs.slider.toString())
            .replace('{slide}', parsedArgs.slide.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SlideController::destroy
* @see app/Http/Controllers/SlideController.php:112
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
destroy.delete = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\SlideController::destroy
* @see app/Http/Controllers/SlideController.php:112
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
const destroyForm = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SlideController::destroy
* @see app/Http/Controllers/SlideController.php:112
* @route '/dashboard/sliders/{slider}/slides/{slide}'
*/
destroyForm.delete = (args: { slider: number | { id: number }, slide: number | { id: number } } | [slider: number | { id: number }, slide: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const slides = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    reorder: Object.assign(reorder, reorder),
    toggleStatus: Object.assign(toggleStatus, toggleStatus),
    destroy: Object.assign(destroy, destroy),
}

export default slides