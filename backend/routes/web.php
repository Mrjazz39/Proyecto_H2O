<?php

use App\Http\Controllers\AutenticacionController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::post('/register', [AutenticacionController::class, 'registrar'])
    ->middleware('throttle:5,1');

Route::post('/login', [AutenticacionController::class, 'iniciarSesion'])
    ->middleware('throttle:5,1');

Route::post('/logout', [AutenticacionController::class, 'cerrarSesion'])
    ->middleware('auth:sanctum');