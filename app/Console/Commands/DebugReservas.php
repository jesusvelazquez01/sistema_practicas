<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reserva;
use App\Models\Sala;

class DebugReservas extends Command
{
    protected $signature = 'debug:reservas {sala_id=1}';
    protected $description = 'Debuggear el formato de las reservas para el calendario';

    public function handle()
    {
        $salaId = $this->argument('sala_id');
        $sala = Sala::find($salaId);
        
        if (!$sala) {
            $this->error("Sala con ID {$salaId} no encontrada");
            return 1;
        }

        $this->info("🔍 Debuggeando reservas para sala: {$sala->nombre} (ID: {$sala->id})");
        
        $reservas = $sala->reservas()
            ->with('capacitadores', 'equipos', 'user')
            ->get();

        $this->info("Total de reservas encontradas: {$reservas->count()}");
        
        if ($reservas->isEmpty()) {
            $this->warn("⚠️ No hay reservas para esta sala");
            return 0;
        }

        $this->newLine();
        
        foreach ($reservas as $reserva) {
            $fechaFormateada = \Carbon\Carbon::parse($reserva->fecha)->format('Y-m-d');
            $start = $fechaFormateada . 'T' . $reserva->hora_entrada;
            $end = $fechaFormateada . 'T' . $reserva->hora_salida;
            
            $capacitadoresNombres = $reserva->capacitadores
                ->map(fn($cap) => "{$cap->apellido}, {$cap->nombre}")
                ->join('; ');
            
            $this->line("📅 Reserva ID: {$reserva->id}");
            $this->line("   - Título: {$capacitadoresNombres}");
            $this->line("   - Fecha: {$reserva->fecha}");
            $this->line("   - Hora entrada: {$reserva->hora_entrada}");
            $this->line("   - Hora salida: {$reserva->hora_salida}");
            $this->line("   - Start (FullCalendar): {$start}");
            $this->line("   - End (FullCalendar): {$end}");
            $this->line("   - Estado: {$reserva->estado->label()}");
            $this->line("   - Acción: {$reserva->accion->label()}");
            $this->newLine();
        }

        $this->info("✅ Formato de eventos para FullCalendar:");
        
        $events = $reservas->map(function($reserva) {
            $fechaFormateada = \Carbon\Carbon::parse($reserva->fecha)->format('Y-m-d');
            $start = $fechaFormateada . 'T' . $reserva->hora_entrada;
            $end = $fechaFormateada . 'T' . $reserva->hora_salida;
            
            $capacitadoresNombres = $reserva->capacitadores
                ->map(fn($cap) => "{$cap->apellido}, {$cap->nombre}")
                ->join('; ');
            
            return [
                'id' => $reserva->id,
                'title' => $capacitadoresNombres ?: 'Sin capacitador',
                'start' => $start,
                'end' => $end,
            ];
        });

        $this->table(
            ['ID', 'Title', 'Start', 'End'],
            $events->map(fn($e) => [$e['id'], $e['title'], $e['start'], $e['end']])->toArray()
        );
    }
}
