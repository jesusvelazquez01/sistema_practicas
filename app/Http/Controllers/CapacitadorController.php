<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Capacitador;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;

class CapacitadorController extends Controller
{
    public function index()
    {
            $capacitadores = Capacitador::with(['Area'])->paginate(10);
            return Inertia::render('Capacitadores/Index',[
                'capacitadores' => $capacitadores
            ]);
    }

    /**
     * Show the form for creating a new resource.
     */

    public function create()
    {
        $areas = \App\Models\Area::all();
        return Inertia::render('Capacitadores/Create', [
            'area' => $areas
        ]);
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try{
            $validated = $request->validate([
                'nombre' => 'required|string|max:255',
                'apellido' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:capacitadores',
                'area_id' => 'required|exists:areas,id',
            ],[
                'nombre.required' => 'El nombre es obligatorio.',
                'apellido.required' => 'El apellido es obligatorio.',
                'email.required' => 'El email es obligatorio.',
                'email.email' => 'El formato del email no es válido.',
                'email.unique' => 'Este email ya está registrado.',
                'area_id.required' => 'El área es obligatoria.',
            ]);

            Capacitador::create($validated);

            return redirect()->route('capacitadores.index')
                ->with('success', 'Capacitador creado correctamente.');

        }catch(ValidationException $e){
            return back()->withErrors($e->errors())->withInput()
                ->with('warning','Corriga los errores del formulario.');
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Capacitador $capacitador)
    {
        return Inertia::render('Capacitadores/Edit',[
            'capacitador' => $capacitador
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Capacitador $capacitador)
    {
        try {
            $validated = $request->validate([
                'nombre' => 'required|string|max:255',
                'apellido' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:capacitadores,email,' . $capacitador->id,
                'area_id' => 'required|exists:areas,id',
            ], [
                'nombre.required' => 'El nombre es obligatorio.',
                'apellido.required' => 'El apellido es obligatorio.',
                'email.required' => 'El email es obligatorio.',
                'email.email' => 'El formato del email no es válido.',
                'email.unique' => 'Este email ya está en uso por otro capacitador.',
                'area_id.required' => 'El área es obligatoria.',
            ]);

            $capacitador->update($validated);

            return redirect()->route('capacitadores.index')->with('success', 'Capacitador actualizado correctamente.');
        } catch (ValidationException $e) {
            return back()->withErrors($e->errors())->withInput()
                ->with('warning', 'Corriga los errores del formulario.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Capacitador $capacitador)
    {
         $capacitador->delete();

        return redirect()->route('capacitadores.index')->with('success', 'Capacitador eliminado correctamente.');
    }
}
