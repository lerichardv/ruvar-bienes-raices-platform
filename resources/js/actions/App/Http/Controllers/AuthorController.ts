import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuthorController::myProfile
* @see app/Http/Controllers/AuthorController.php:142
* @route '/dashboard/mi-perfil-autor'
*/
export const myProfile = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: myProfile.url(options),
    method: 'get',
})

myProfile.definition = {
    methods: ["get","head"],
    url: '/dashboard/mi-perfil-autor',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuthorController::myProfile
* @see app/Http/Controllers/AuthorController.php:142
* @route '/dashboard/mi-perfil-autor'
*/
myProfile.url = (options?: RouteQueryOptions) => {
    return myProfile.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuthorController::myProfile
* @see app/Http/Controllers/AuthorController.php:142
* @route '/dashboard/mi-perfil-autor'
*/
myProfile.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: myProfile.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuthorController::myProfile
* @see app/Http/Controllers/AuthorController.php:142
* @route '/dashboard/mi-perfil-autor'
*/
myProfile.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: myProfile.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuthorController::myProfile
* @see app/Http/Controllers/AuthorController.php:142
* @route '/dashboard/mi-perfil-autor'
*/
const myProfileForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: myProfile.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuthorController::myProfile
* @see app/Http/Controllers/AuthorController.php:142
* @route '/dashboard/mi-perfil-autor'
*/
myProfileForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: myProfile.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuthorController::myProfile
* @see app/Http/Controllers/AuthorController.php:142
* @route '/dashboard/mi-perfil-autor'
*/
myProfileForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: myProfile.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

myProfile.form = myProfileForm

/**
* @see \App\Http\Controllers\AuthorController::updateMyProfile
* @see app/Http/Controllers/AuthorController.php:156
* @route '/dashboard/mi-perfil-autor'
*/
export const updateMyProfile = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateMyProfile.url(options),
    method: 'put',
})

updateMyProfile.definition = {
    methods: ["put"],
    url: '/dashboard/mi-perfil-autor',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\AuthorController::updateMyProfile
* @see app/Http/Controllers/AuthorController.php:156
* @route '/dashboard/mi-perfil-autor'
*/
updateMyProfile.url = (options?: RouteQueryOptions) => {
    return updateMyProfile.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuthorController::updateMyProfile
* @see app/Http/Controllers/AuthorController.php:156
* @route '/dashboard/mi-perfil-autor'
*/
updateMyProfile.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateMyProfile.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\AuthorController::updateMyProfile
* @see app/Http/Controllers/AuthorController.php:156
* @route '/dashboard/mi-perfil-autor'
*/
const updateMyProfileForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateMyProfile.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuthorController::updateMyProfile
* @see app/Http/Controllers/AuthorController.php:156
* @route '/dashboard/mi-perfil-autor'
*/
updateMyProfileForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateMyProfile.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updateMyProfile.form = updateMyProfileForm

/**
* @see \App\Http\Controllers\AuthorController::index
* @see app/Http/Controllers/AuthorController.php:24
* @route '/dashboard/autores'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/autores',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuthorController::index
* @see app/Http/Controllers/AuthorController.php:24
* @route '/dashboard/autores'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuthorController::index
* @see app/Http/Controllers/AuthorController.php:24
* @route '/dashboard/autores'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuthorController::index
* @see app/Http/Controllers/AuthorController.php:24
* @route '/dashboard/autores'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuthorController::index
* @see app/Http/Controllers/AuthorController.php:24
* @route '/dashboard/autores'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuthorController::index
* @see app/Http/Controllers/AuthorController.php:24
* @route '/dashboard/autores'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuthorController::index
* @see app/Http/Controllers/AuthorController.php:24
* @route '/dashboard/autores'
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
* @see \App\Http\Controllers\AuthorController::store
* @see app/Http/Controllers/AuthorController.php:62
* @route '/dashboard/autores'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/autores',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuthorController::store
* @see app/Http/Controllers/AuthorController.php:62
* @route '/dashboard/autores'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuthorController::store
* @see app/Http/Controllers/AuthorController.php:62
* @route '/dashboard/autores'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuthorController::store
* @see app/Http/Controllers/AuthorController.php:62
* @route '/dashboard/autores'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuthorController::store
* @see app/Http/Controllers/AuthorController.php:62
* @route '/dashboard/autores'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\AuthorController::update
* @see app/Http/Controllers/AuthorController.php:96
* @route '/dashboard/autores/{authorProfile}'
*/
export const update = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/dashboard/autores/{authorProfile}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\AuthorController::update
* @see app/Http/Controllers/AuthorController.php:96
* @route '/dashboard/autores/{authorProfile}'
*/
update.url = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { authorProfile: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { authorProfile: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            authorProfile: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        authorProfile: typeof args.authorProfile === 'object'
        ? args.authorProfile.id
        : args.authorProfile,
    }

    return update.definition.url
            .replace('{authorProfile}', parsedArgs.authorProfile.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuthorController::update
* @see app/Http/Controllers/AuthorController.php:96
* @route '/dashboard/autores/{authorProfile}'
*/
update.put = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\AuthorController::update
* @see app/Http/Controllers/AuthorController.php:96
* @route '/dashboard/autores/{authorProfile}'
*/
const updateForm = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuthorController::update
* @see app/Http/Controllers/AuthorController.php:96
* @route '/dashboard/autores/{authorProfile}'
*/
updateForm.put = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\AuthorController::toggleStatus
* @see app/Http/Controllers/AuthorController.php:130
* @route '/dashboard/autores/{authorProfile}/toggle-status'
*/
export const toggleStatus = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus.url(args, options),
    method: 'patch',
})

toggleStatus.definition = {
    methods: ["patch"],
    url: '/dashboard/autores/{authorProfile}/toggle-status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\AuthorController::toggleStatus
* @see app/Http/Controllers/AuthorController.php:130
* @route '/dashboard/autores/{authorProfile}/toggle-status'
*/
toggleStatus.url = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { authorProfile: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { authorProfile: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            authorProfile: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        authorProfile: typeof args.authorProfile === 'object'
        ? args.authorProfile.id
        : args.authorProfile,
    }

    return toggleStatus.definition.url
            .replace('{authorProfile}', parsedArgs.authorProfile.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuthorController::toggleStatus
* @see app/Http/Controllers/AuthorController.php:130
* @route '/dashboard/autores/{authorProfile}/toggle-status'
*/
toggleStatus.patch = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleStatus.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\AuthorController::toggleStatus
* @see app/Http/Controllers/AuthorController.php:130
* @route '/dashboard/autores/{authorProfile}/toggle-status'
*/
const toggleStatusForm = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuthorController::toggleStatus
* @see app/Http/Controllers/AuthorController.php:130
* @route '/dashboard/autores/{authorProfile}/toggle-status'
*/
toggleStatusForm.patch = (args: { authorProfile: number | { id: number } } | [authorProfile: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggleStatus.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

toggleStatus.form = toggleStatusForm

const AuthorController = { myProfile, updateMyProfile, index, store, update, toggleStatus }

export default AuthorController