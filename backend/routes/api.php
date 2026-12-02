<?php

use App\Http\Controllers\Api\V1\AreaController;
use App\Http\Controllers\Api\V1\ArchivoReporteController;
use App\Http\Controllers\Api\V1\CategoriaController;
use App\Http\Controllers\Api\V1\EstadoReporteController;
use App\Http\Controllers\Api\V1\ReporteController;
use App\Http\Controllers\Api\V1\TableroController;
use App\Http\Controllers\AutenticacionController;
use Illuminate\Support\Facades\Route;

Route::get('/categorias', [CategoriaController::class, 'index']);

Route::post('/auth/registro', [AutenticacionController::class, 'registrar']);
Route::post('/auth/login', [AutenticacionController::class, 'iniciarSesion']);

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/auth/salir', [AutenticacionController::class, 'cerrarSesion']);
    Route::get('/usuario', [AutenticacionController::class, 'usuarioActual']);

    Route::get('/estados', [EstadoReporteController::class, 'index'])
        ->middleware('permiso:reportes.consultar_todos');
    Route::get('/areas', [AreaController::class, 'index'])
        ->middleware('permiso:reportes.consultar_todos');

    Route::post('/reportes', [ReporteController::class, 'store'])
        ->middleware('permiso:reportes.crear');
    Route::get('/reportes', [ReporteController::class, 'index'])
        ->middleware('permiso:reportes.consultar_propios');
    Route::get('/reportes/internos', [ReporteController::class, 'indexInterno'])
        ->middleware('permiso:reportes.consultar_todos');
    Route::get('/reportes/{id}', [ReporteController::class, 'show']);

    Route::get('/reportes/{codigo_publico}/archivos/{archivo}', [ArchivoReporteController::class, 'mostrar'])
        ->name('api.v1.reportes.archivos.mostrar');

    Route::get('/tablero/resumen', [TableroController::class, 'resumen'])
        ->middleware('permiso:tablero_interno.consultar');
});

Route::get('/publico/tablero/resumen', [TableroController::class, 'resumenPublico']);
Route::get('/publico/tablero/areas', [TableroController::class, 'areasPublicas']);
