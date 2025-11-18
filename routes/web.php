<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\SalaController;
use App\Http\Controllers\EquipoController;
use App\Http\Controllers\ReservaController;
use App\Http\Controllers\CapacitadorController;
use App\Http\Controllers\AreaController;
use App\Http\Controllers\PrestacionController;
use App\Http\Controllers\DevolucionController;
use App\Http\Middleware\N8NAuth;

Route::get('/', function () {
    return Inertia::render('auth/login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard',[
        ]);
    })->name('dashboard');
});
//Aca vamos a listar todas las rutas de nuestra app o sistema
//por ejemplo el codigo Route::resource me da los 5 metodos basicos de un crud
Route::middleware(['auth','verified'])->group(function () {
    Route::resource('salas', SalaController::class);
    Route::resource('equipos', EquipoController::class);
    Route::resource('reservas', ReservaController::class);
    // Ruta para ver todas las reservas de una sala
    Route::get('/salas/{sala}/reservas', [ReservaController::class, 'porSala'])->name('salas.reservas');
    //Ruta para traer el eventId de una reserva
    Route::resource('capacitadores',CapacitadorController::class);
    Route::resource('areas',AreaController::class);
    Route::resource('prestaciones', PrestacionController::class);
});
//middleware de n8n
 //Route::post('/reservas/guardar-evento', [ReservaController::class, 'obtenerEventId'])->middleware(N8NAuth::class)->name('reservas.event-id');
//Devoluciones
Route::get('devolucion/{token}', [DevolucionController::class, 'mostrarFormulario'])->name('devolucion.form');
Route::post('devolucion', [DevolucionController::class, 'procesarFormulario'])->name('devolucion.procesar');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';