import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\RichTextImageController::store
* @see app/Http/Controllers/RichTextImageController.php:17
* @route '/dashboard/editor-images'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/editor-images',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RichTextImageController::store
* @see app/Http/Controllers/RichTextImageController.php:17
* @route '/dashboard/editor-images'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RichTextImageController::store
* @see app/Http/Controllers/RichTextImageController.php:17
* @route '/dashboard/editor-images'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\RichTextImageController::store
* @see app/Http/Controllers/RichTextImageController.php:17
* @route '/dashboard/editor-images'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\RichTextImageController::store
* @see app/Http/Controllers/RichTextImageController.php:17
* @route '/dashboard/editor-images'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const editorImages = {
    store: Object.assign(store, store),
}

export default editorImages