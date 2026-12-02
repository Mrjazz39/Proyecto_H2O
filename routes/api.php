<?php

use App\Http\Controllers\Api\V1\CategoriaController;
use App\Http\Controllers\AutenticacionController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\ReporteController;
use App\Http\Controllers\Api\V1\ArchivoReporteController;
use App\Http\Controllers\Api\V1\EstadoReporteController;
use App\Http\Controllers\Api\V1\AreaController;
use App\Http\Controllers\Api\V1\TableroController;

Route::get('/categorias', [CategoriaController::class, 'index']);

Route::get('/estados', [EstadoReporteController::class, 'index'])
    ->middleware(['auth:sanctum', 'permiso:reportes.consultar_todos']);

Route::get('/areas', [AreaController::class, 'index'])
    ->middleware(['auth:sanctum', 'permiso:reportes.consultar_todos']);

Route::get('/usuario', [AutenticacionController::class, 'usuarioActual'])
    ->middleware('auth:sanctum');

Route::post('/reportes', [ReporteController::class, 'store'])
    ->middleware(['auth:sanctum', 'permiso:reportes.crear']);

Route::get('/reportes', [ReporteController::class, 'index'])
    ->middleware(['auth:sanctum', 'permiso:reportes.consultar_propios']);

Route::get('/reportes/internos', [ReporteController::class, 'indexInterno'])
    ->middleware(['auth:sanctum', 'permiso:reportes.consultar_todos']);

Route::get('/reportes/{id}', [ReporteController::class, 'show'])
    ->middleware('auth:sanctum');

Route::get(
    '/reportes/{codigo_publico}/archivos/{archivo}',
    [ArchivoReporteController::class, 'mostrar']
)
    ->middleware('auth:sanctum')
    ->name('api.v1.reportes.archivos.mostrar');

Route::get('/tablero/resumen', [TableroController::class, 'resumen'])
    ->middleware(['auth:sanctum', 'permiso:tablero_interno.consultar']);