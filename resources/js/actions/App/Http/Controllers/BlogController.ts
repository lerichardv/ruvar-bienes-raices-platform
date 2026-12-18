import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\BlogController::index
* @see app/Http/Controllers/BlogController.php:24
* @route '/blog'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/blog',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BlogController::index
* @see app/Http/Controllers/BlogController.php:24
* @route '/blog'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\BlogController::index
* @see app/Http/Controllers/BlogController.php:24
* @route '/blog'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::index
* @see app/Http/Controllers/BlogController.php:24
* @route '/blog'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BlogController::index
* @see app/Http/Controllers/BlogController.php:24
* @route '/blog'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::index
* @see app/Http/Controllers/BlogController.php:24
* @route '/blog'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::index
* @see app/Http/Controllers/BlogController.php:24
* @route '/blog'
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
* @see \App\Http\Controllers\BlogController::showAuthor
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
export const showAuthor = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showAuthor.url(args, options),
    method: 'get',
})

showAuthor.definition = {
    methods: ["get","head"],
    url: '/blog/autores/{authorProfile}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BlogController::showAuthor
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
showAuthor.url = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { authorProfile: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
        args = { authorProfile: args.slug }
    }

    if (Array.isArray(args)) {
        args = {
            authorProfile: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        authorProfile: typeof args.authorProfile === 'object'
        ? args.authorProfile.slug
        : args.authorProfile,
    }

    return showAuthor.definition.url
            .replace('{authorProfile}', parsedArgs.authorProfile.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BlogController::showAuthor
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
showAuthor.get = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showAuthor.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::showAuthor
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
showAuthor.head = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showAuthor.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BlogController::showAuthor
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
const showAuthorForm = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: showAuthor.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::showAuthor
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
showAuthorForm.get = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: showAuthor.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::showAuthor
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
showAuthorForm.head = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: showAuthor.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

showAuthor.form = showAuthorForm

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:74
* @route '/blog/{article}'
*/
export const show = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/blog/{article}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:74
* @route '/blog/{article}'
*/
show.url = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { article: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
        args = { article: args.slug }
    }

    if (Array.isArray(args)) {
        args = {
            article: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        article: typeof args.article === 'object'
        ? args.article.slug
        : args.article,
    }

    return show.definition.url
            .replace('{article}', parsedArgs.article.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:74
* @route '/blog/{article}'
*/
show.get = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:74
* @route '/blog/{article}'
*/
show.head = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:74
* @route '/blog/{article}'
*/
const showForm = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:74
* @route '/blog/{article}'
*/
showForm.get = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:74
* @route '/blog/{article}'
*/
showForm.head = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\BlogController::storeComment
* @see app/Http/Controllers/BlogController.php:116
* @route '/blog/{article}/comentarios'
*/
export const storeComment = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeComment.url(args, options),
    method: 'post',
})

storeComment.definition = {
    methods: ["post"],
    url: '/blog/{article}/comentarios',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BlogController::storeComment
* @see app/Http/Controllers/BlogController.php:116
* @route '/blog/{article}/comentarios'
*/
storeComment.url = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { article: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
        args = { article: args.slug }
    }

    if (Array.isArray(args)) {
        args = {
            article: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        article: typeof args.article === 'object'
        ? args.article.slug
        : args.article,
    }

    return storeComment.definition.url
            .replace('{article}', parsedArgs.article.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BlogController::storeComment
* @see app/Http/Controllers/BlogController.php:116
* @route '/blog/{article}/comentarios'
*/
storeComment.post = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeComment.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BlogController::storeComment
* @see app/Http/Controllers/BlogController.php:116
* @route '/blog/{article}/comentarios'
*/
const storeCommentForm = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeComment.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BlogController::storeComment
* @see app/Http/Controllers/BlogController.php:116
* @route '/blog/{article}/comentarios'
*/
storeCommentForm.post = (args: { article: string | { slug: string } } | [article: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeComment.url(args, options),
    method: 'post',
})

storeComment.form = storeCommentForm

const BlogController = { index, showAuthor, show, storeComment }

export default BlogController