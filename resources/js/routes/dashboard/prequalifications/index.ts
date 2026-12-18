import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\PrequalificationController::index
* @see app/Http/Controllers/PrequalificationController.php:31
* @route '/dashboard/precalificaciones'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/precalificaciones',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PrequalificationController::index
* @see app/Http/Controllers/PrequalificationController.php:31
* @route '/dashboard/precalificaciones'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PrequalificationController::index
* @see app/Http/Controllers/PrequalificationController.php:31
* @route '/dashboard/precalificaciones'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PrequalificationController::index
* @see app/Http/Controllers/PrequalificationController.php:31
* @route '/dashboard/precalificaciones'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PrequalificationController::index
* @see app/Http/Controllers/PrequalificationController.php:31
* @route '/dashboard/precalificaciones'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PrequalificationController::index
* @see app/Http/Controllers/PrequalificationController.php:31
* @route '/dashboard/precalificaciones'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PrequalificationController::index
* @see app/Http/Controllers/PrequalificationController.php:31
* @route '/dashboard/precalificaciones'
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
* @see \App\Http\Controllers\PrequalificationController::update
* @see app/Http/Controllers/PrequalificationController.php:162
* @route '/dashboard/precalificaciones/{prequalification}'
*/
export const update = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/dashboard/precalificaciones/{prequalification}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PrequalificationController::update
* @see app/Http/Controllers/PrequalificationController.php:162
* @route '/dashboard/precalificaciones/{prequalification}'
*/
update.url = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prequalification: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prequalification: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prequalification: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prequalification: typeof args.prequalification === 'object'
        ? args.prequalification.id
        : args.prequalification,
    }

    return update.definition.url
            .replace('{prequalification}', parsedArgs.prequalification.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PrequalificationController::update
* @see app/Http/Controllers/PrequalificationController.php:162
* @route '/dashboard/precalificaciones/{prequalification}'
*/
update.patch = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PrequalificationController::update
* @see app/Http/Controllers/PrequalificationController.php:162
* @route '/dashboard/precalificaciones/{prequalification}'
*/
const updateForm = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PrequalificationController::update
* @see app/Http/Controllers/PrequalificationController.php:162
* @route '/dashboard/precalificaciones/{prequalification}'
*/
updateForm.patch = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\PrequalificationResponseEmailController::respond
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
export const respond = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: respond.url(args, options),
    method: 'post',
})

respond.definition = {
    methods: ["post"],
    url: '/dashboard/precalificaciones/{prequalification}/responder',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::respond
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
respond.url = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prequalification: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prequalification: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prequalification: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prequalification: typeof args.prequalification === 'object'
        ? args.prequalification.id
        : args.prequalification,
    }

    return respond.definition.url
            .replace('{prequalification}', parsedArgs.prequalification.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::respond
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
respond.post = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: respond.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::respond
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
const respondForm = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: respond.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PrequalificationResponseEmailController::respond
* @see app/Http/Controllers/PrequalificationResponseEmailController.php:23
* @route '/dashboard/precalificaciones/{prequalification}/responder'
*/
respondForm.post = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: respond.url(args, options),
    method: 'post',
})

respond.form = respondForm

/**
* @see \App\Http\Controllers\PrequalificationController::destroy
* @see app/Http/Controllers/PrequalificationController.php:185
* @route '/dashboard/precalificaciones/{prequalification}'
*/
export const destroy = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/dashboard/precalificaciones/{prequalification}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PrequalificationController::destroy
* @see app/Http/Controllers/PrequalificationController.php:185
* @route '/dashboard/precalificaciones/{prequalification}'
*/
destroy.url = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prequalification: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prequalification: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prequalification: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prequalification: typeof args.prequalification === 'object'
        ? args.prequalification.id
        : args.prequalification,
    }

    return destroy.definition.url
            .replace('{prequalification}', parsedArgs.prequalification.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PrequalificationController::destroy
* @see app/Http/Controllers/PrequalificationController.php:185
* @route '/dashboard/precalificaciones/{prequalification}'
*/
destroy.delete = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\PrequalificationController::destroy
* @see app/Http/Controllers/PrequalificationController.php:185
* @route '/dashboard/precalificaciones/{prequalification}'
*/
const destroyForm = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PrequalificationController::destroy
* @see app/Http/Controllers/PrequalificationController.php:185
* @route '/dashboard/precalificaciones/{prequalification}'
*/
destroyForm.delete = (args: { prequalification: number | { id: number } } | [prequalification: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const prequalifications = {
    index: Object.assign(index, index),
    update: Object.assign(update, update),
    respond: Object.assign(respond, respond),
    destroy: Object.assign(destroy, destroy),
}

export default prequalifications