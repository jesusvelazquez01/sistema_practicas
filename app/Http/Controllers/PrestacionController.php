<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Prestacion;
use App\Models\Capacitador;
use App\Models\Equipo;
use Inertia\Inertia;
use Illuminate\Support\Str;

class PrestacionController extends Controller
{
    //Metodo para generar el QR

    //Metodo para redimir al prestamo via token
public function generarTokenParaDevolucion(Prestacion $prestacion)
{
    // Asegurarnos de que no generemos tokens para préstamos ya devueltos
    if ($prestacion->estado === 'devuelto') {
        return Inertia::render('warning', [
            'mensaje' => 'Este préstamo ya ha sido devuelto. No se puede generar un nuevo token.'
        ]);
    }

    // Genera un token seguro y lo guarda
    $token = Str::random(32); // Un token largo y difícil de adivinar
    $prestacion->update(['token' => $token]);

    // Devuelves la URL o el token al admin para que la comparta
    $urlDevolucion = route('devolucion.form', ['token' => $token]);

    return response()->json([
        'mensaje' => 'Token generado. Comparte esta URL con el prestatario:',
        'url'     => $urlDevolucion
    ]);
}







    // Metodos CRUD
    public function index()
    {
        $prestaciones = Prestacion::with(['capacitador', 'equipo'])
            ->orderByDesc('created_at')
            ->paginate(15);
        
        return Inertia::render('Prestaciones/Index', [
            'prestaciones' => $prestaciones
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
        $capacitadores = Capacitador::select('id', 'nombre', 'apellido')
            ->get()
            ->map(fn($cap) => [
                'value' => $cap->id,
                'label' => "{$cap->apellido}, {$cap->nombre}",
                'id' => $cap->id,
                'nombre' => $cap->nombre,
                'apellido' => $cap->apellido,
                'email' => $cap->email,
            ]);

        $equipos = Equipo::select('id', 'nombre', 'marca', 'modelo', 'sistema_operativo', 'estado')
            ->get()
            ->map(fn($equipo) => [
                'value' => $equipo->id,
                'label' => $equipo->nombre,
                'id' => $equipo->id,
                'nombre' => $equipo->nombre,
                'marca' => $equipo->marca,
                'modelo' => $equipo->modelo,
                'sistema_operativo' => $equipo->sistema_operativo,
                'estado' => $equipo->estado,
            ]);

        return Inertia::render('Prestaciones/Create', [
            'capacitadores' => $capacitadores,
            'equipos' => $equipos,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'capacitador_id' => 'required|exists:capacitadores,id',
            'equipo_id' => 'required|exists:equipos,id',
            'fecha_inicio' => 'required|date',
            'fecha_fin' => 'required|date|after_or_equal:fecha_inicio',
            'estado_bateria' => 'nullable|in:bueno,regular,malo',
            'estado_pantalla' => 'nullable|in:bueno,regular,malo',
            'estado_teclado' => 'nullable|in:bueno,regular,malo',
            'observaciones_prestamo' => 'nullable|string|max:1000',
        ], [
            'capacitador_id.required' => 'El capacitador es obligatorio.',
            'capacitador_id.exists' => 'El capacitador seleccionado no existe.',
            'equipo_id.required' => 'El equipo es obligatorio.',
            'equipo_id.exists' => 'El equipo seleccionado no existe.',
            'fecha_inicio.required' => 'La fecha de inicio es obligatoria.',
            'fecha_inicio.date' => 'La fecha de inicio no es una fecha válida.',
            'fecha_fin.required' => 'La fecha de fin es obligatoria.',
            'fecha_fin.date' => 'La fecha de fin no es una fecha válida.',
            'fecha_fin.after_or_equal' => 'La fecha de fin debe ser igual o posterior a la fecha de inicio.',
        ]);

        try {
            Prestacion::create($validated);
            
            return redirect()
                ->route('prestaciones.index')
                ->with('success', 'Prestación creada exitosamente.');
        } catch (\Exception $e) {
            return back()
                ->withErrors(['error' => 'Error al crear la prestación: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Prestacion $prestacion)
    {
        $prestacion->load(['capacitador', 'equipo']);
        
        return Inertia::render('Prestaciones/Show', [
            'prestacion' => $prestacion
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Prestacion $prestacion)
    {
        $prestacion->load(['capacitador', 'equipo']);
        
        return Inertia::render('Prestaciones/Edit', [
            'prestacion' => $prestacion
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Prestacion $prestacion)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Prestacion $prestacion)
    {
        $prestacion->delete();
        
        return redirect()->route('prestaciones.index')
            ->with('success', 'Prestación eliminada exitosamente.');
    }
}
