<?php

namespace App\Http\Controllers;

use App\Models\Equipo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;

class EquipoController extends Controller
{
    public function index()
    {
        $equipos = Equipo::paginate(10);

        return inertia('Equipos/Index', [
            'equipos' => $equipos
        ]);
    }

    public function create()
    {
        return Inertia::render('Equipos/Create');
    }

    public function store(Request $request)
    {
        try{
            $request->validate([
            'nombre' => 'required|string|max:255',
            'marca' => 'required|string|max:255',
            'modelo' => 'nullable|string|max:255',
            'sistema_operativo' => 'nullable|string|max:255',
            'imagen_url' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'fecha_adquisicion' => 'nullable|date',
            'estado' => 'required|string|max:255',
        ],[
            'nombre.required' => 'El nombre es obligatorio.',
            'marca.required' => 'La marca es obligatoria.',
            'modelo.required' => 'El modelo es obligatorio.',
            'sistema_operativo.required' => 'El sistema operativo es obligatorio.',
            'imagen_url.image' => 'El archivo debe ser una imagen.',
            'imagen_url.mimes' => 'El archivo debe ser una imagen de tipo: jpeg, png, jpg, gif, svg.',
            'imagen_url.max' => 'El tamaño máximo de la imagen es 2MB.',
            'fecha_adquisicion.date' => 'La fecha de adquisición debe ser una fecha válida.',
            'estado.required' => 'El estado es obligatorio.',
        ]);

        $documentoUrl = null;
            if ($request->hasFile('imagen_url')) {
                $documentoUrl = '/storage/' . $request->file('imagen_url')->store('equipos', 'public');
            }

        Equipo::create([
            'nombre' => $request->nombre,
            'marca' => $request->marca,
            'modelo' => $request->modelo,
            'sistema_operativo' => $request->sistema_operativo,
            'imagen_url' => $documentoUrl,
            'fecha_adquisicion' => $request->fecha_adquisicion,
            'estado' => $request->estado,
        ]);

        return redirect()
        ->route('equipos.index')
        ->with('success', 'Elemento creado correctamente.');
        }catch(ValidationException $e){
            return redirect()
            ->back()
            ->withErrors($e->errors())
            ->withInput()
            ->with('warning','Corriga los errores del formulario.');
        }
      
    }

    public function edit(Equipo $equipo)
    {
        return Inertia::render('Equipos/Edit', [
            'equipo' => $equipo
        ]);
    }

    public function update(Request $request, Equipo $equipo)
    {
        // Debug: ver qué datos llegan
        Log::info('Datos recibidos en update:', $request->all());
        Log::info('Archivos recibidos:', $request->allFiles());
        
        try {
            $request->validate([
                'nombre' => 'required|string|max:255',
                'marca' => 'required|string|max:255',
                'modelo' => 'nullable|string|max:255',
                'sistema_operativo' => 'nullable|string|max:255',
                'imagen_url' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
                'fecha_adquisicion' => 'nullable|date',
                'estado' => 'required|string|max:255',
            ], [
                'nombre.required' => 'El nombre es obligatorio.',
                'marca.required' => 'La marca es obligatoria.',
                'imagen_url.image' => 'El archivo debe ser una imagen.',
                'imagen_url.mimes' => 'El archivo debe ser una imagen de tipo: jpeg, png, jpg, gif, svg.',
                'imagen_url.max' => 'El tamaño máximo de la imagen es 2MB.',
                'fecha_adquisicion.date' => 'La fecha de adquisición debe ser una fecha válida.',
                'estado.required' => 'El estado es obligatorio.',
            ]);

            $updateData = [
                'nombre' => $request->nombre,
                'marca' => $request->marca,
                'modelo' => $request->modelo,
                'sistema_operativo' => $request->sistema_operativo,
                'fecha_adquisicion' => $request->fecha_adquisicion,
                'estado' => $request->estado,
            ];

            // Si hay una nueva imagen, guardarla
            if ($request->hasFile('imagen_url')) {
                $updateData['imagen_url'] = '/storage/' . $request->file('imagen_url')->store('equipos', 'public');
            }

            $equipo->update($updateData);

            return redirect()->route('equipos.index')->with('success', 'Equipo actualizado correctamente.');
        } catch (ValidationException $e) {
            return redirect()
                ->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('warning', 'Corriga los errores del formulario.');
        }
    }

    public function destroy(Equipo $equipo)
    {
        $equipo->delete();

        return redirect()->route('equipos.index')->with('success', 'Equipo eliminado correctamente.');
    }
}
