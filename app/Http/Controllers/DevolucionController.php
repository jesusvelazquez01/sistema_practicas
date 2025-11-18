<?php

namespace App\Http\Controllers;

use App\Models\Prestacion;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DevolucionController extends Controller
{
    /**
     * Muestra el formulario de devolución al prestatario.
     */
    public function mostrarFormulario($token)
    {
        // Buscamos el préstamo por el token Y que aún esté "prestado"
        $prestamo = Prestacion::where('token', $token)
                            ->where('estado', 'prestado')
                            ->firstOrFail(); // firstOrFail() da 404 si no lo encuentra

        // Mostramos una vista (Blade) con el formulario
        // Pasamos el token a la vista para incluirlo en un campo oculto
        return Inertia::render('Devolucion/Create', [
            'token' => $prestamo->token,
            'equipo' => $prestamo->equipo // Para mostrar "Estás devolviendo: Laptop Dell XPS 15"
        ]);
    }

    /**
     * Procesa los datos que envía el prestatario.
     */
    public function procesarFormulario(Request $request)
    {
        // Validación de los datos
        $request->validate([
            'token'           => 'required|string',
            'estado_bateria'  => 'required|string|max:100',
            'estado_pantalla' => 'required|string|max:100',
            'estado_teclado'  => 'required|string|max:100',
            'observaciones_devolucion' => 'nullable|string',
        ]);

        // Buscamos el préstamo por el token
        $prestamo = Prestacion::where('token', $request->token)
                            ->where('estado', 'prestado')
                            ->firstOrFail(); // Seguridad: doble chequeo

        // ¡Actualizamos el préstamo!
        $prestamo->update([
            'fecha_fin'       => now(),
            'estado'          => 'devuelto', // Se marca como devuelto
            'estado_bateria'  => $request->estado_bateria,
            'estado_pantalla' => $request->estado_pantalla,
            'estado_teclado'  => $request->estado_teclado,
            'observaciones_devolucion' => $request->observaciones_devolucion,
            
            // MUY IMPORTANTE: Invalidamos el token para que no se use de nuevo
            'token'           => null 
        ]);
        
        //(Opcional) Actualizar el estado del equipo a 'disponible'
        $prestamo->equipo->update(['estado' => 'disponible']);

        // Redirigimos a una página de agradecimiento
        return redirect('Devolucion/gracias')->with('success', '¡Devolución registrada con éxito! Gracias.');
    }
}