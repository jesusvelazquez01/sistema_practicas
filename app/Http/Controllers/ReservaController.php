<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\Sala;
use App\Models\Reserva;
use App\Models\Capacitador;
use App\Models\Equipo;
use App\Models\User;
use App\Enums\AccionReserva;
use App\Enums\EstadoReserva;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
class ReservaController extends Controller
{

    public function index()
    {
        $salas = Sala::all();
        return Inertia::render('Reservas/Index',[
            'salas' => $salas
        ]);
    }

    public function create()
    {
        $salaId = request()->query('sala');
        $sala = Sala::findOrFail($salaId);
        
        // Obtener las reservas existentes para esta sala
        $reservas = $sala->reservas()
            ->with('capacitadores') // Cargar la relación many-to-many con capacitadores
            ->with('equipos') // Cargar la relación many-to-many con equipos
            ->with('user')
            //ves aca no hace falta paginar porque son pocas salas las del ministerio
            ->get()
            ->map(function($reserva) {
                // Formatear la fecha y hora para FullCalendar
                // Usar formato sin zona horaria para que FullCalendar lo interprete como hora local
                // Importante: formatear la fecha como Y-m-d para eliminar la hora 00:00:00
                $fechaFormateada = \Carbon\Carbon::parse($reserva->fecha)->format('Y-m-d');
                $start = $fechaFormateada . 'T' . $reserva->hora_entrada;
                $end = $fechaFormateada . 'T' . $reserva->hora_salida;
                
                // Obtener nombres de capacitadores
                $capacitadoresNombres = $reserva->capacitadores
                    ->map(fn($cap) => "{$cap->apellido}, {$cap->nombre}")
                    ->join('; ');
                
                return [
                    'id' => $reserva->id,
                    'title' => $capacitadoresNombres ?: 'Sin capacitador asignado',
                    'start' => $start,
                    'end' => $end,
                    'sala_id' => $reserva->sala_id,
                    'capacitadores' => $reserva->capacitadores->map(fn($cap) => [
                        'id' => $cap->id,
                        'value' => $cap->id,
                        'nombre' => $cap->nombre,
                        'apellido' => $cap->apellido,
                        'email' => $cap->email,
                        'area_id' => $cap->area_id,
                        'label' => "{$cap->apellido}, {$cap->nombre}"
                    ])->toArray(),
                    'equipos' => $reserva->equipos->map(fn($eq) => [
                        'id' => $eq->id,
                        'value' => $eq->id,
                        'nombre' => $eq->nombre,
                        'marca' => $eq->marca,
                        'modelo' => $eq->modelo,
                        'estado' => $eq->estado,
                        'label' => $eq->nombre
                    ])->toArray(),
                    'user' => $reserva->user ? [
                        'id' => $reserva->user->id,
                        'name' => $reserva->user->name,
                        'email' => $reserva->user->email
                    ] : null,
                    'user_id' => $reserva->user_id,
                    'fecha' => $reserva->fecha,
                    'hora_entrada' => $reserva->hora_entrada,
                    'hora_salida' => $reserva->hora_salida,
                    'color' => '#3b82f6' // Color azul para las reservas
                    
                ];
            });
        
        // Obtener la lista de docentes para el formulario
        $capacitadores = Capacitador::select('id', 'nombre', 'apellido')
            ->get()
            ->map(fn($capacitador) => [
                'value' => $capacitador->id,
                'label' => "{$capacitador->apellido}, {$capacitador->nombre}"
            ]);
        $equipos = Equipo::select('id', 'nombre')->get()->map(fn($equipo) => [
            'value' => $equipo->id,
            'label' => $equipo->nombre
        ]);

        $users = User::select('id', 'name')->get()->map(fn($user) => [
            'value' => $user->id,
            'label' => $user->name
        ]);
        
        return Inertia::render('Reservas/Calendar', [
            'sala' => $sala,
            'events' => $reservas,
            'capacitadores' => $capacitadores,
            'equipos' => $equipos,
            'users' => $users
        ]);
    }
    public function store(Request $request)
    {
        $validated = $request->validate([
            'fecha' => 'required|date',
            'hora_entrada' => 'required|date_format:H:i',
            'hora_salida' => 'required|date_format:H:i|after:hora_entrada',
            'capacitador_ids' => 'required|array|min:1',
            'capacitador_ids.*' => 'exists:capacitadores,id',
            'equipo_ids' => 'nullable|array',
            'equipo_ids.*' => 'exists:equipos,id',
            'user_id' => 'nullable|exists:users,id',
            'sala_id' => 'required|exists:salas,id',
        ]);

        // Verificar disponibilidad de la sala
        $existeReserva = Reserva::where('sala_id', $validated['sala_id'])
            ->where('fecha', $validated['fecha'])
            ->where(function($query) use ($validated) {
                // Caso 1: La hora de entrada de la nueva reserva cae dentro de una reserva existente
                $query->where(function($q) use ($validated) {
                    $q->where('hora_entrada', '<', $validated['hora_entrada'])
                      ->where('hora_salida', '>', $validated['hora_entrada']);
                })
                // Caso 2: La hora de salida de la nueva reserva cae dentro de una reserva existente
                ->orWhere(function($q) use ($validated) {
                    $q->where('hora_entrada', '<', $validated['hora_salida'])
                      ->where('hora_salida', '>', $validated['hora_salida']);
                })
                // Caso 3: La nueva reserva envuelve completamente una reserva existente
                ->orWhere(function($q) use ($validated) {
                    $q->where('hora_entrada', '>=', $validated['hora_entrada'])
                      ->where('hora_salida', '<=', $validated['hora_salida']);
                });
            })
            ->exists();

        if ($existeReserva) {
            return back()
            ->withErrors([
                'hora_entrada' => 'La sala ya está reservada en el horario seleccionado.'
            ]);
        }

        // Extraer capacitador_ids y equipo_ids antes de crear la reserva
        $capacitadorIds = $validated['capacitador_ids'];
        $equipoIds = $validated['equipo_ids'] ?? [];
        unset($validated['capacitador_ids']);
        unset($validated['equipo_ids']);

        // Asignar automáticamente estado y acción
        $validated['estado'] = EstadoReserva::EN_PROCESO;
        $validated['accion'] = AccionReserva::CREAR;

        // Crear la reserva
        $reserva = Reserva::create($validated);

        // Asociar los capacitadores a la reserva
        $reserva->capacitadores()->attach($capacitadorIds);

        // Asociar los equipos a la reserva si existen
        if (!empty($equipoIds)) {
            $reserva->equipos()->attach($equipoIds);
        }

        // Recargar la reserva con las relaciones
        $reserva->load('capacitadores', 'equipos', 'user', 'sala');

        // Enviar datos a n8n
        $this->enviarWebhookN8n($reserva);

        // Redirigir de vuelta a la página de calendario con la sala
        return redirect()->route('reservas.create', ['sala' => $validated['sala_id']])
            ->with('success', 'Reserva creada exitosamente.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $reserva = Reserva::with('capacitadores', 'equipos', 'user', 'sala')->findOrFail($id);
        return Inertia::render('Reservas/Show', [
            'reserva' => $reserva
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'fecha' => 'required|date',
            'hora_entrada' => 'required|date_format:H:i',
            'hora_salida' => 'required|date_format:H:i|after:hora_entrada',
            'capacitador_ids' => 'required|array|min:1',
            'capacitador_ids.*' => 'exists:capacitadores,id',
            'equipo_ids' => 'nullable|array',
            'equipo_ids.*' => 'exists:equipos,id',
            'user_id' => 'nullable|exists:users,id',
            'sala_id' => 'required|exists:salas,id'
        ]);

        $reserva = Reserva::findOrFail($id);

        // Verificar disponibilidad de la sala (excluyendo la reserva actual)
        $existeReserva = Reserva::where('sala_id', $validated['sala_id'])
            ->where('id', '!=', $id)
            ->where('fecha', $validated['fecha'])
            ->where(function($query) use ($validated) {
                $query->where(function($q) use ($validated) {
                    $q->where('hora_entrada', '<', $validated['hora_entrada'])
                      ->where('hora_salida', '>', $validated['hora_entrada']);
                })
                ->orWhere(function($q) use ($validated) {
                    $q->where('hora_entrada', '<', $validated['hora_salida'])
                      ->where('hora_salida', '>', $validated['hora_salida']);
                })
                ->orWhere(function($q) use ($validated) {
                    $q->where('hora_entrada', '>=', $validated['hora_entrada'])
                      ->where('hora_salida', '<=', $validated['hora_salida']);
                });
            })
            ->exists();

        if ($existeReserva) {
            return back()
            ->withErrors([
                'hora_entrada' => 'La sala ya está reservada en el horario seleccionado.'
            ]);
        }

        // Extraer capacitador_ids y equipo_ids antes de actualizar la reserva
        $capacitadorIds = $validated['capacitador_ids'];
        $equipoIds = $validated['equipo_ids'] ?? [];
        unset($validated['capacitador_ids']);
        unset($validated['equipo_ids']);

        // Asignar automáticamente la acción de edición
        $validated['accion'] = AccionReserva::EDITAR;

        // Actualizar la reserva
        $reserva->update($validated);

        // Sincronizar los capacitadores
        $reserva->capacitadores()->sync($capacitadorIds);

        // Sincronizar los equipos
        $reserva->equipos()->sync($equipoIds);

        // Recargar la reserva con las relaciones
        $reserva->load('capacitadores', 'equipos', 'user', 'sala');

        // Enviar datos a n8n
        $this->enviarWebhookN8n($reserva);

        // Redirigir de vuelta a la página de calendario con la sala
        return redirect()->route('reservas.create', ['sala' => $validated['sala_id']])
            ->with('success', 'Reserva actualizada exitosamente.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $reserva = Reserva::findOrFail($id);
        $salaId = $reserva->sala_id;

        // Asignar estado cancelada y acción eliminar antes de eliminar
        $reserva->update([
            'estado' => EstadoReserva::CANCELADA,
            'accion' => AccionReserva::ELIMINAR,
        ]);

        // Recargar para enviar al webhook
        $reserva->load('capacitadores', 'equipos', 'user', 'sala');

        // Enviar datos a n8n
        $this->enviarWebhookN8n($reserva);

        // Ahora eliminar
        $reserva->delete();

        return redirect()->route('reservas.create', ['sala' => $salaId])
            ->with('success', 'Reserva eliminada exitosamente.');
    }
    /**
     * Envía datos de la reserva al webhook de n8n
     */
    private function enviarWebhookN8n($reserva)
    {
        try {
            Log::info('🔵 [WEBHOOK] Iniciando envío a n8n', [
                'reserva_id' => $reserva->id,
                'accion' => $reserva->accion?->value,
                'estado' => $reserva->estado?->value,
            ]);

            // Cargar relaciones si no están cargadas
            if (!$reserva->relationLoaded('capacitadores')) {
                $reserva->load('capacitadores', 'equipos', 'user', 'sala');
            }

            $sala = $reserva->sala;
            $usuario = $reserva->user ?? Auth::user();

            // Preparar datos de capacitadores
            $capacitadores = $reserva->capacitadores->map(function($cap) {
                return [
                    'id' => $cap->id,
                    'nombre' => $cap->nombre,
                    'apellido' => $cap->apellido,
                    'email' => $cap->email,
                    'area_id' => $cap->area_id,
                ];
            })->toArray();

            // Preparar datos de equipos
            $equipos = $reserva->equipos->map(function($eq) {
                return [
                    'id' => $eq->id,
                    'nombre' => $eq->nombre,
                    'marca' => $eq->marca,
                    'modelo' => $eq->modelo,
                    'estado' => $eq->estado,
                ];
            })->toArray();

            // Calcular duración
            $horaEntrada = \DateTime::createFromFormat('H:i', $reserva->hora_entrada);
            $horaSalida = \DateTime::createFromFormat('H:i', $reserva->hora_salida);
            $intervalo = $horaEntrada->diff($horaSalida);
            $duracion = $intervalo->format('%h:%i');

            // Preparar lista de asistentes
            $attendees = $reserva->capacitadores
                ->pluck('email')
                ->filter()
                ->toArray();

            if ($usuario && $usuario->email) {
                $attendees[] = $usuario->email;
            }

            // Crear timestamps ISO 8601 estricto con zona horaria para Google Calendar
            // Formato: YYYY-MM-DDTHH:mm:ss±HH:MM
            $fechaFormateada = \Carbon\Carbon::parse($reserva->fecha)->format('Y-m-d');
            $start = $fechaFormateada . 'T' . $reserva->hora_entrada . ':00-03:00';
            $end = $fechaFormateada . 'T' . $reserva->hora_salida . ':00-03:00';

            // Preparar descripción
            $description = "Sistema de Reservas\n";
            $description .= "Sala: " . ($sala->nombre ?? 'N/A') . "\n";
            $description .= "Fecha: " . $reserva->fecha . "\n";
            $description .= "Duración: " . $duracion . "\n";
            if (count($equipos) > 0) {
                $description .= "Equipos: " . implode(', ', array_column($equipos, 'nombre')) . "\n";
            }

            // Construir payload para Google Calendar
            $googleCalendarPayload = [
                'summary' => count($capacitadores) > 0 
                    ? implode(' - ', array_map(fn($c) => $c['nombre'], $capacitadores))
                    : 'Reserva sin capacitador asignado',
                'description' => $description,
                'start' => $start,
                'end' => $end,
                //'location' => $sala->nombre ?? 'Sala no especificada',
                'attendees' => $attendees,
                'sendUpdates' => 'all',
            ];

            // Construir payload completo
            $payload = [
                // Información de la reserva
                'reserva_id' => $reserva->id,
                'sala_id' => $reserva->sala_id,
                'sala_nombre' => $sala->nombre ?? null,
                'fecha' => $reserva->fecha,
                'hora_entrada' => $reserva->hora_entrada,
                'hora_salida' => $reserva->hora_salida,
                'duracion' => $duracion,
                
                // Estado y Acción como strings (valor del enum)
                'estado' => $reserva->estado?->value,
                'estado_label' => $reserva->estado?->label(),
                'estado_descripcion' => $reserva->estado?->descripcion(),
                'accion' => $reserva->accion?->value,
                'accion_label' => $reserva->accion?->label(),
                'accion_descripcion' => $reserva->accion?->descripcion(),
                
                // Información de capacitadores
                'capacitadores' => $capacitadores,
                'capacitadores_count' => count($capacitadores),
                
                // Información de equipos
                'equipos' => $equipos,
                'equipos_count' => count($equipos),
                
                // Información del usuario responsable
                'user_id' => $reserva->user_id,
                'usuario_nombre' => $usuario->name ?? null,
                'usuario_email' => $usuario->email ?? null,
                
                // Payload para Google Calendar
                'googleCalendar' => $googleCalendarPayload,
                
                // Metadatos
                'timestamp' => now()->toIso8601String(),
                'creado_en' => $reserva->created_at->toIso8601String() ?? null,
                'actualizado_en' => $reserva->updated_at->toIso8601String() ?? null,
            ];

            Log::info('🔵 [WEBHOOK] Payload construido', ['tamaño' => strlen(json_encode($payload))]);

           $webhookUrl = 'http://localhost:5678/webhook-test/bac00242-2a45-4d67-aa27-38e79938025f';
            //http://localhost:5678/webhook-test/bac00242-2a45-4d67-aa27-38e79938025f
            //https://n8n-n8n-jesusvelazquez.d5bsi5.easypanel.host/webhook-test/76390ed5-118d-4d0f-8249-210637efd866
            // Enviar a n8n
            $request = Http::timeout(10);
            
            if (env('CURL_SSL_VERIFY', true) === false) {
                $request = $request->withoutVerifying();
                Log::info('🔵 [WEBHOOK] Verificación SSL desactivada');
            }
            
            $response = $request->post($webhookUrl, $payload);
            
            Log::info('🟢 [WEBHOOK] Respuesta recibida', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
            
            if (!$response->successful()) {
                Log::warning('🟡 [WEBHOOK] Respuesta no exitosa', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
            }
        } catch (\Exception $e) {
            Log::error('🔴 [WEBHOOK] Error al enviar webhook a n8n', [
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }

    /**
     * Mostrar todas las reservas de una sala específica
     */
public function porSala(Sala $sala)
{
    // Cambiar get() por paginate()
    $reservas = $sala->reservas()
        ->with('capacitadores', 'equipos', 'user')
        ->orderBy('fecha', 'asc')
        ->orderBy('hora_entrada', 'asc')
        ->paginate(6) // 10 items por página
        //Cambie por throihg porqie en ->get te mapea directamente el obejto y te devuelve una lista
        //en cambio trough te da mas control sobre el mapeo, si le pones que vas a paginar 10 items por pagina
        //trough te mapea cada item de la pagina actual y asi
        ->through(function($reserva) {
            return [
                'id' => $reserva->id,
                'fecha' => $reserva->fecha,
                'hora_entrada' => $reserva->hora_entrada,
                'hora_salida' => $reserva->hora_salida,
                'sala_id' => $reserva->sala_id,
                'user_id' => $reserva->user_id,
                'capacitadores' => $reserva->capacitadores->map(fn($cap) => [
                    'id' => $cap->id,
                    'nombre' => $cap->nombre,
                    'apellido' => $cap->apellido,
                    'email' => $cap->email,
                ])->toArray(),
                'equipos' => $reserva->equipos->map(fn($eq) => [
                    'id' => $eq->id,
                    'nombre' => $eq->nombre,
                    'marca' => $eq->marca,
                    'modelo' => $eq->modelo,
                ])->toArray(),
                'user' => $reserva->user ? [
                    'id' => $reserva->user->id,
                    'name' => $reserva->user->name,
                    'email' => $reserva->user->email,
                ] : null,
                'created_at' => $reserva->created_at,
                'updated_at' => $reserva->updated_at,
            ];
        });

    return Inertia::render('Reservas/SalaReservas', [
        'sala' => $sala,
        'reservas' => $reservas,
    ]);
}
public function guardarEvento(Request $request)
{
    try {
          Reserva::where('id', $request->reserva_id)->update([
        'google_event_id' => $request->eventId
    ]);
    }catch(\Exception $e){
        Log::error('Error al guardar el event ID de Google Calendar: ' . $e->getMessage());
        return response()->json(['status' => 'error', 'message' => 'Error al guardar el event ID'], 500);
    }
}
}
