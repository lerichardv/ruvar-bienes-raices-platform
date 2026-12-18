import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ArticleCategoryController::index
* @see app/Http/Controllers/ArticleCategoryController.php:23
* @route '/dashboard/articulos/categorias'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/articulos/categorias',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ArticleCategoryController::index
* @see app/Http/Controllers/ArticleCategoryController.php:23
* @route '/dashboard/articulos/categorias'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArticleCategoryController::index
* @see app/Http/Controllers/ArticleCategoryController.php:23
* @route '/dashboard/articulos/categorias'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::index
* @see app/Http/Controllers/ArticleCategoryController.php:23
* @route '/dashboard/articulos/categorias'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::index
* @see app/Http/Controllers/ArticleCategoryController.php:23
* @route '/dashboard/articulos/categorias'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::index
* @see app/Http/Controllers/ArticleCategoryController.php:23
* @route '/dashboard/articulos/categorias'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::index
* @see app/Http/Controllers/ArticleCategoryController.php:23
* @route '/dashboard/articulos/categorias'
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
* @see \App\Http\Controllers\ArticleCategoryController::store
* @see app/Http/Controllers/ArticleCategoryController.php:55
* @route '/dashboard/articulos/categorias'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/articulos/categorias',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ArticleCategoryController::store
* @see app/Http/Controllers/ArticleCategoryController.php:55
* @route '/dashboard/articulos/categorias'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArticleCategoryController::store
* @see app/Http/Controllers/ArticleCategoryController.php:55
* @route '/dashboard/articulos/categorias'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::store
* @see app/Http/Controllers/ArticleCategoryController.php:55
* @route '/dashboard/articulos/categorias'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::store
* @see app/Http/Controllers/ArticleCategoryController.php:55
* @route '/dashboard/articulos/categorias'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\ArticleCategoryController::update
* @see app/Http/Controllers/ArticleCategoryController.php:85
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
export const update = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/articulos/categorias/{articleCategory}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\ArticleCategoryController::update
* @see app/Http/Controllers/ArticleCategoryController.php:85
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
update.url = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { articleCategory: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { articleCategory: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            articleCategory: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        articleCategory: typeof args.articleCategory === 'object'
        ? args.articleCategory.id
        : args.articleCategory,
    }

    return update.definition.url
            .replace('{articleCategory}', parsedArgs.articleCategory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArticleCategoryController::update
* @see app/Http/Controllers/ArticleCategoryController.php:85
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
update.put = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::update
* @see app/Http/Controllers/ArticleCategoryController.php:85
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
const updateForm = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::update
* @see app/Http/Controllers/ArticleCategoryController.php:85
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
updateForm.put = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\ArticleCategoryController::destroy
* @see app/Http/Controllers/ArticleCategoryController.php:109
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
export const destroy = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/dashboard/articulos/categorias/{articleCategory}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\ArticleCategoryController::destroy
* @see app/Http/Controllers/ArticleCategoryController.php:109
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
destroy.url = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { articleCategory: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { articleCategory: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            articleCategory: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        articleCategory: typeof args.articleCategory === 'object'
        ? args.articleCategory.id
        : args.articleCategory,
    }

    return destroy.definition.url
            .replace('{articleCategory}', parsedArgs.articleCategory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ArticleCategoryController::destroy
* @see app/Http/Controllers/ArticleCategoryController.php:109
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
destroy.delete = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::destroy
* @see app/Http/Controllers/ArticleCategoryController.php:109
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
const destroyForm = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ArticleCategoryController::destroy
* @see app/Http/Controllers/ArticleCategoryController.php:109
* @route '/dashboard/articulos/categorias/{articleCategory}'
*/
destroyForm.delete = (args: { articleCategory: number | { id: number } } | [articleCategory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const categories = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default categories