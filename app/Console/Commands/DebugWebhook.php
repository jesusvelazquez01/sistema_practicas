<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reserva;

class DebugWebhook extends Command
{
    protected $signature = 'debug:webhook {reserva_id}';
    protected $description = 'Mostrar el formato del payload que se envía al webhook';

    public function handle()
    {
        $reservaId = $this->argument('reserva_id');
        $reserva = Reserva::with('capacitadores', 'equipos', 'user', 'sala')->find($reservaId);
        
        if (!$reserva) {
            $this->error("Reserva con ID {$reservaId} no encontrada");
            return 1;
        }

        $this->info("🔍 Formato del webhook para reserva ID: {$reserva->id}");
        $this->newLine();

        // Simular el formato que se envía al webhook
        $fechaFormateada = \Carbon\Carbon::parse($reserva->fecha)->format('Y-m-d');
        $start = $fechaFormateada . 'T' . $reserva->hora_entrada . ':00-03:00';
        $end = $fechaFormateada . 'T' . $reserva->hora_salida . ':00-03:00';

        $this->table(
            ['Campo', 'Valor'],
            [
                ['Fecha BD', $reserva->fecha],
                ['Fecha Formateada', $fechaFormateada],
                ['Hora Entrada', $reserva->hora_entrada],
                ['Hora Salida', $reserva->hora_salida],
                ['Start (ISO-8601)', $start],
                ['End (ISO-8601)', $end],
            ]
        );

        $this->newLine();
        $this->info("✅ Formato para Google Calendar:");
        $this->line("  start: {$start}");
        $this->line("  end: {$end}");
        
        $this->newLine();
        $this->info("📝 Ejemplo completo del payload googleCalendar:");
        
        $googleCalendarPayload = [
            'summary' => $reserva->capacitadores->first() 
                ? $reserva->capacitadores->first()->nombre 
                : 'Reserva',
            'description' => "Sistema de Reservas\nSala: {$reserva->sala->nombre}",
            'start' => $start,
            'end' => $end,
            'location' => $reserva->sala->nombre,
        ];

        $this->line(json_encode($googleCalendarPayload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    }
}
