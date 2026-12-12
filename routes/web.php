<?php

use App\Http\Controllers\ArchivedProjectController;
use App\Http\Controllers\ArchivedPropertyController;
use App\Http\Controllers\BankController;
use App\Http\Controllers\FinancialCalculatorController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\PropertyRequestController;
use App\Http\Controllers\PropertyRequestEmailController;
use App\Http\Controllers\PropertyRequestFollowUpController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\SlideController;
use App\Http\Controllers\SliderController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::prefix('dashboard')->middleware(['auth'])->group(function () {
    Route::inertia('/', 'dashboard/index')->name('dashboard');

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
Route::get('proyectos', [ProjectController::class, 'publicIndex'])
    ->name('public.projects.index');
Route::get('proyectos/{project:slug}', [ProjectController::class, 'show'])
    ->name('projects.show');
Route::post('solicitudes-propiedad', [PropertyRequestController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('property-requests.store');
Route::get('calculadora', [FinancialCalculatorController::class, 'index'])
    ->name('calculator.index');
Route::post('calculadora/calcular', [FinancialCalculatorController::class, 'store'])
    ->middleware('throttle:30,1')
    ->name('calculator.store');

require __DIR__.'/settings.php';
