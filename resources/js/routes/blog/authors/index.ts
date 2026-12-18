import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
export const show = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/blog/autores/{authorProfile}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
show.url = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{authorProfile}', parsedArgs.authorProfile.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
show.get = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
show.head = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
const showForm = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
showForm.get = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BlogController::show
* @see app/Http/Controllers/BlogController.php:148
* @route '/blog/autores/{authorProfile}'
*/
showForm.head = (args: { authorProfile: string | { slug: string } } | [authorProfile: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

const authors = {
    show: Object.assign(show, show),
}

export default authors