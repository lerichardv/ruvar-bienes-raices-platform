<?php

use App\Http\Controllers\ArchivedArticleController;
use App\Http\Controllers\ArchivedProjectController;
use App\Http\Controllers\ArchivedPropertyController;
use App\Http\Controllers\ArticleCategoryController;
use App\Http\Controllers\ArticleCommentController;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\AuthorController;
use App\Http\Controllers\BankController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\FinancialCalculatorController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PrequalificationController;
use App\Http\Controllers\PrequalificationResponseEmailController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\PropertyRequestController;
use App\Http\Controllers\PropertyRequestEmailController;
use App\Http\Controllers\PropertyRequestFollowUpController;
use App\Http\Controllers\RichTextImageController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\SlideController;
use App\Http\Controllers\SliderController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::inertia('/politica-de-privacidad', 'privacy-policy')->name('privacy-policy');

Route::prefix('dashboard')->middleware(['auth'])->group(function () {
    Route::inertia('/', 'dashboard/index')->name('dashboard');
    Route::post('editor-images', [RichTextImageController::class, 'store'])
        ->name('dashboard.editor-images.store');

    // Projects Management
    Route::middleware('permission:proyectos,view')->group(function () {
        Route::get('proyectos', [ProjectController::class, 'index'])
            ->name('projects.index');
        Route::get('proyectos/archivados', [ArchivedProjectController::class, 'index'])
            ->name('projects.archived');
    });

    Route::middleware('permission:proyectos,manage')->group(function () {
        Route::post('proyectos', [ProjectController::class, 'store'])
            ->name('projects.store');
        Route::put('proyectos/{project}', [ProjectController::class, 'update'])
            ->name('projects.update');
        Route::patch('proyectos/{project}/propiedades', [ProjectController::class, 'syncProperties'])
            ->name('projects.sync-properties');
        Route::patch('proyectos/{project}/toggle-status', [ProjectController::class, 'toggleStatus'])
            ->name('projects.toggle-status');
        Route::delete('proyectos/{project}', [ProjectController::class, 'destroy'])
            ->name('projects.destroy');
        Route::post('proyectos/{project}/restaurar', [ArchivedProjectController::class, 'restore'])
            ->withTrashed()
            ->name('projects.restore');
        Route::delete('proyectos/{project}/forzar-eliminacion', [ArchivedProjectController::class, 'destroy'])
            ->withTrashed()
            ->name('projects.force-destroy');
    });

    // Properties Management
    Route::middleware('permission:propiedades,view')->group(function () {
        Route::get('propiedades', [PropertyController::class, 'index'])
            ->name('properties.index');
        Route::get('propiedades/archivadas', [ArchivedPropertyController::class, 'index'])
            ->name('properties.archived');
    });

    Route::middleware('permission:propiedades,manage')->group(function () {
        Route::post('propiedades', [PropertyController::class, 'store'])
            ->name('properties.store');
        Route::put('propiedades/{property}', [PropertyController::class, 'update'])
            ->name('properties.update');
        Route::patch('propiedades/{property}/proyecto', [PropertyController::class, 'assignProject'])
            ->name('properties.assign-project');
        Route::patch('propiedades/{property}/toggle-status', [PropertyController::class, 'toggleStatus'])
            ->name('properties.toggle-status');
        Route::delete('propiedades/{property}', [PropertyController::class, 'destroy'])
            ->name('properties.destroy');
        Route::post('propiedades/{property}/restaurar', [ArchivedPropertyController::class, 'restore'])
            ->withTrashed()
            ->name('properties.restore');
        Route::delete('propiedades/{property}/forzar-eliminacion', [ArchivedPropertyController::class, 'destroy'])
            ->withTrashed()
            ->name('properties.force-destroy');
    });

    // Locales Management
    Route::middleware('permission:propiedades,view')->group(function () {
        Route::get('locales', [PropertyController::class, 'localesIndex'])
            ->name('locales.index');
        Route::get('locales/archivados', [ArchivedPropertyController::class, 'localesIndex'])
            ->name('locales.archived');
    });

    Route::middleware('permission:propiedades,manage')->group(function () {
        Route::post('locales', [PropertyController::class, 'storeLocal'])
            ->name('locales.store');
        Route::put('locales/{property}', [PropertyController::class, 'updateLocal'])
            ->name('locales.update');
        Route::patch('locales/{property}/proyecto', [PropertyController::class, 'assignProject'])
            ->name('locales.assign-project');
        Route::patch('locales/{property}/toggle-status', [PropertyController::class, 'toggleStatus'])
            ->name('locales.toggle-status');
        Route::delete('locales/{property}', [PropertyController::class, 'destroy'])
            ->name('locales.destroy');
        Route::post('locales/{property}/restaurar', [ArchivedPropertyController::class, 'restore'])
            ->withTrashed()
            ->name('locales.restore');
        Route::delete('locales/{property}/forzar-eliminacion', [ArchivedPropertyController::class, 'destroy'])
            ->withTrashed()
            ->name('locales.force-destroy');
    });

    // Property Listing Requests (Leads & Follow-Ups)
    Route::middleware('permission:solicitudes,view')->group(function () {
        Route::get('solicitudes', [PropertyRequestController::class, 'index'])
            ->name('dashboard.property-requests.index');
    });

    Route::middleware('permission:solicitudes,manage')->group(function () {
        Route::patch('solicitudes/{propertyRequest}', [PropertyRequestController::class, 'update'])
            ->name('dashboard.property-requests.update');
        Route::post('solicitudes/{propertyRequest}/seguimientos', [PropertyRequestFollowUpController::class, 'store'])
            ->name('dashboard.property-requests.follow-ups.store');
        Route::post('solicitudes/{propertyRequest}/correo', [PropertyRequestEmailController::class, 'store'])
            ->name('dashboard.property-requests.email.store');
        Route::delete('solicitudes/{propertyRequest}', [PropertyRequestController::class, 'destroy'])
            ->name('dashboard.property-requests.destroy');
    });

    // Prequalifications & Consolidated Customers Management
    Route::middleware('permission:precalificaciones,view')->group(function () {
        Route::get('precalificaciones', [PrequalificationController::class, 'index'])
            ->name('dashboard.prequalifications.index');
        Route::get('clientes', [CustomerController::class, 'index'])
            ->name('dashboard.customers.index');
    });

    Route::middleware('permission:precalificaciones,manage')->group(function () {
        Route::patch('precalificaciones/{prequalification}', [PrequalificationController::class, 'update'])
            ->name('dashboard.prequalifications.update');
        Route::post('precalificaciones/{prequalification}/responder', [PrequalificationResponseEmailController::class, 'store'])
            ->name('dashboard.prequalifications.respond');
        Route::delete('precalificaciones/{prequalification}', [PrequalificationController::class, 'destroy'])
            ->name('dashboard.prequalifications.destroy');
    });

    // Financial Calculator Management (Banks & Calculation History)
    Route::middleware('permission:calculadora,view')->group(function () {
        Route::get('calculadora', [BankController::class, 'index'])
            ->name('dashboard.calculator.index');
    });

    Route::middleware('permission:calculadora,manage')->group(function () {
        Route::post('bancos', [BankController::class, 'store'])
            ->name('dashboard.banks.store');
        Route::put('bancos/{bank}', [BankController::class, 'update'])
            ->name('dashboard.banks.update');
        Route::patch('bancos/{bank}/toggle-status', [BankController::class, 'toggleStatus'])
            ->name('dashboard.banks.toggle-status');
        Route::delete('bancos/{bank}', [BankController::class, 'destroy'])
            ->name('dashboard.banks.destroy');
        Route::delete('calculadora/historial/{financialCalculation}', [FinancialCalculatorController::class, 'destroy'])
            ->name('dashboard.calculator.history.destroy');
    });

    // Blog Management (Articles, Categories, Authors & Comments Moderation)
    Route::middleware('permission:articulos,view')->group(function () {
        Route::get('articulos', [ArticleController::class, 'index'])
            ->name('dashboard.articles.index');
        Route::get('articulos/archivados', [ArchivedArticleController::class, 'index'])
            ->name('dashboard.articles.archived');
        Route::get('articulos/categorias', [ArticleCategoryController::class, 'index'])
            ->name('dashboard.articles.categories.index');
    });

    Route::middleware('permission:articulos,manage')->group(function () {
        Route::post('articulos', [ArticleController::class, 'store'])
            ->name('dashboard.articles.store');
        Route::put('articulos/{article}', [ArticleController::class, 'update'])
            ->name('dashboard.articles.update');
        Route::patch('articulos/{article}/toggle-status', [ArticleController::class, 'toggleStatus'])
            ->name('dashboard.articles.toggle-status');
        Route::delete('articulos/{article}', [ArticleController::class, 'destroy'])
            ->name('dashboard.articles.destroy');
        Route::post('articulos/{article}/restaurar', [ArchivedArticleController::class, 'restore'])
            ->withTrashed()
            ->name('dashboard.articles.restore');
        Route::delete('articulos/{article}/forzar-eliminacion', [ArchivedArticleController::class, 'destroy'])
            ->withTrashed()
            ->name('dashboard.articles.force-destroy');

        Route::post('articulos/categorias', [ArticleCategoryController::class, 'store'])
            ->name('dashboard.articles.categories.store');
        Route::put('articulos/categorias/{articleCategory}', [ArticleCategoryController::class, 'update'])
            ->name('dashboard.articles.categories.update');
        Route::delete('articulos/categorias/{articleCategory}', [ArticleCategoryController::class, 'destroy'])
            ->name('dashboard.articles.categories.destroy');
    });

    Route::get('mi-perfil-autor', [AuthorController::class, 'myProfile'])
        ->name('dashboard.authors.my-profile');
    Route::put('mi-perfil-autor', [AuthorController::class, 'updateMyProfile'])
        ->name('dashboard.authors.my-profile.update');

    Route::middleware('permission:autores,view')->group(function () {
        Route::get('autores', [AuthorController::class, 'index'])
            ->name('dashboard.authors.index');
    });

    Route::middleware('permission:autores,manage')->group(function () {
        Route::post('autores', [AuthorController::class, 'store'])
            ->name('dashboard.authors.store');
        Route::put('autores/{authorProfile}', [AuthorController::class, 'update'])
            ->name('dashboard.authors.update');
        Route::patch('autores/{authorProfile}/toggle-status', [AuthorController::class, 'toggleStatus'])
            ->name('dashboard.authors.toggle-status');
    });

    Route::middleware('permission:comentarios,view')->group(function () {
        Route::get('comentarios', [ArticleCommentController::class, 'index'])
            ->name('dashboard.comments.index');
    });

    Route::middleware('permission:comentarios,manage')->group(function () {
        Route::patch('comentarios/{comment}/aprobar', [ArticleCommentController::class, 'approve'])
            ->name('dashboard.comments.approve');
        Route::patch('comentarios/{comment}/rechazar', [ArticleCommentController::class, 'reject'])
            ->name('dashboard.comments.reject');
        Route::post('comentarios/{comment}/responder', [ArticleCommentController::class, 'reply'])
            ->name('dashboard.comments.reply');
        Route::delete('comentarios/{comment}', [ArticleCommentController::class, 'destroy'])
            ->name('dashboard.comments.destroy');
    });

    // Sliders Management
    Route::middleware('permission:sliders,view')->group(function () {
        Route::get('sliders', [SliderController::class, 'index'])
            ->name('sliders.index');
    });

    Route::middleware('permission:sliders,manage')->group(function () {
        Route::post('sliders', [SliderController::class, 'store'])
            ->name('sliders.store');
        Route::put('sliders/{slider}', [SliderController::class, 'update'])
            ->name('sliders.update');
        Route::patch('sliders/{slider}/toggle-status', [SliderController::class, 'toggleStatus'])
            ->name('sliders.toggle-status');
        Route::delete('sliders/{slider}', [SliderController::class, 'destroy'])
            ->name('sliders.destroy');

        Route::post('sliders/{slider}/slides', [SlideController::class, 'store'])
            ->name('sliders.slides.store');
        Route::put('sliders/{slider}/slides/{slide}', [SlideController::class, 'update'])
            ->scopeBindings()
            ->name('sliders.slides.update');
        Route::patch('sliders/{slider}/slides/reorder', [SlideController::class, 'reorder'])
            ->name('sliders.slides.reorder');
        Route::patch('sliders/{slider}/slides/{slide}/toggle-status', [SlideController::class, 'toggleStatus'])
            ->scopeBindings()
            ->name('sliders.slides.toggle-status');
        Route::delete('sliders/{slider}/slides/{slide}', [SlideController::class, 'destroy'])
            ->scopeBindings()
            ->name('sliders.slides.destroy');
    });

    // Platform Configuration (Seeder-defined settings)
    Route::middleware('permission:configuracion,view')->group(function () {
        Route::get('configuracion', [SettingController::class, 'index'])
            ->name('configuration.index');
    });

    Route::middleware('permission:configuracion,manage')->group(function () {
        Route::put('configuracion/{setting}', [SettingController::class, 'update'])
            ->name('configuration.update');
    });

    // Users Management
    Route::middleware('permission:usuarios,view')->group(function () {
        Route::get('usuarios', [UserController::class, 'index'])
            ->name('users.index');
    });

    Route::middleware('permission:usuarios,manage')->group(function () {
        Route::post('usuarios', [UserController::class, 'store'])
            ->name('users.store');
        Route::put('usuarios/{user}', [UserController::class, 'update'])
            ->name('users.update');
        Route::patch('usuarios/{user}', [UserController::class, 'update']);
        Route::delete('usuarios/{user}', [UserController::class, 'destroy'])
            ->name('users.destroy');
    });

    // Roles & Permissions Management
    Route::middleware('permission:roles,view')->group(function () {
        Route::get('roles', [RoleController::class, 'index'])
            ->name('roles.index');
    });

    Route::middleware('permission:roles,manage')->group(function () {
        Route::post('roles', [RoleController::class, 'store'])
            ->name('roles.store');
        Route::put('roles/{role}', [RoleController::class, 'update'])
            ->name('roles.update');
        Route::patch('roles/{role}', [RoleController::class, 'update']);
        Route::delete('roles/{role}', [RoleController::class, 'destroy'])
            ->name('roles.destroy');
    });
});

// Public Properties & Projects Catalog, Search & Detail (SEO)
Route::get('search', [SearchController::class, 'index'])
    ->name('public.search');
Route::get('propiedades', [PropertyController::class, 'publicIndex'])
    ->name('public.properties.index');
Route::get('propiedades/{property:slug}', [PropertyController::class, 'show'])
    ->name('properties.show');
Route::get('locales', [PropertyController::class, 'publicLocalesIndex'])
    ->name('public.locales.index');
Route::get('locales/{property:slug}', [PropertyController::class, 'show'])
    ->name('locales.show');
Route::get('proyectos', [ProjectController::class, 'publicIndex'])
    ->name('public.projects.index');
Route::get('proyectos/{project:slug}', [ProjectController::class, 'show'])
    ->name('projects.show');
Route::post('solicitudes-propiedad', [PropertyRequestController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('property-requests.store');
Route::post('precalificaciones', [PrequalificationController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('prequalifications.store');
Route::get('calculadora', [FinancialCalculatorController::class, 'index'])
    ->name('calculator.index');
Route::post('calculadora/calcular', [FinancialCalculatorController::class, 'store'])
    ->middleware('throttle:30,1')
    ->name('calculator.store');

// Public Blog, Articles & Author Profiles
Route::get('blog', [BlogController::class, 'index'])
    ->name('blog.index');
Route::get('blog/autores/{authorProfile:slug}', [BlogController::class, 'showAuthor'])
    ->name('blog.authors.show');
Route::get('blog/{article:slug}', [BlogController::class, 'show'])
    ->name('blog.show');
Route::post('blog/{article:slug}/comentarios', [BlogController::class, 'storeComment'])
    ->middleware('throttle:5,1')
    ->name('blog.comments.store');

require __DIR__.'/settings.php';
