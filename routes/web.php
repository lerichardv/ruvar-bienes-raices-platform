<?php

use App\Http\Controllers\ArchivedPropertyController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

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

require __DIR__.'/settings.php';
