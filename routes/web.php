<?php

use App\Http\Controllers\ArchivedProjectController;
use App\Http\Controllers\ArchivedPropertyController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\SlideController;
use App\Http\Controllers\SliderController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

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
    Route::resource('usuarios', UserController::class)
        ->names('users')
        ->parameters(['usuarios' => 'user'])
        ->except(['create', 'show', 'edit']);

    // Roles & Permissions Management
    Route::resource('roles', RoleController::class)
        ->names('roles')
        ->except(['create', 'show', 'edit']);
});

// Public Property Detail (SEO)
Route::get('propiedades/{property:slug}', [PropertyController::class, 'show'])
    ->name('properties.show');

require __DIR__.'/settings.php';
