<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ReservaController;
use App\Http\Middleware\N8NAuth;

// ENDPOINT PARA QUE N8N ENVÍE EL EVENT ID
Route::post('api/reservas/guardar-evento', [ReservaController::class, 'obtenerEventId'])
    ->middleware(N8NAuth::class)
    ->name('reservas.event-id');
