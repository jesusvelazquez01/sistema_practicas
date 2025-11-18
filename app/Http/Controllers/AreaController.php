<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Area;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;

class AreaController extends Controller
{
    public function index()
    {
            $areas = Area::paginate(10);
            return Inertia::render('Areas/Index',[
                'area' => $areas
            ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Areas/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try{
            $validated = $request->validate([
                'nombre' => 'required|string|max:255',
            ],[
                'nombre.required' => 'El nombre es obligatorio',
            ]);
        $area = Area::create($validated);
           return redirect()
           ->route('areas.index')
           ->with('success', 'Área creada exitosamente');
        }catch(ValidationException $e){
            return redirect()
        ->back()
        ->withErrors($e->errors())
        ->withInput()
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
    public function edit(string $id)
    {
        $area = Area::findOrFail($id);
        return Inertia::render('Areas/Edit', [
            'area' => $area
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $area = Area::findOrFail($id);
        
        try {
            $validated = $request->validate([
                'nombre' => 'required|string|max:255',
            ], [
                'nombre.required' => 'El nombre es obligatorio',
            ]);
            
            $area->update($validated);
            
            return redirect()
                ->route('areas.index')
                ->with('success', 'Área actualizada exitosamente');
                
        } catch (ValidationException $e) {
            return redirect()
                ->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('warning', 'Corrige los errores del formulario.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('warning', 'No se pudo actualizar la carrera: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Area $area)
    {
        $area->delete();
        return redirect()->route('areas.index')
        ->with('success', 'Área eliminada exitosamente');
    }
}
