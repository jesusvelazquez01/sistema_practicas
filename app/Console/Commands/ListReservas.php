<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reserva;

class ListReservas extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'list:reservas';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Listar todas las reservas en la base de datos';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $reservas = Reserva::with('capacitadores', 'sala', 'user')->get();
        
        if ($reservas->isEmpty()) {
            $this->error('No hay reservas en la base de datos');
            return;
        }

        $this->info("Total de reservas: {$reservas->count()}");
        
        $data = $reservas->map(function($reserva) {
            return [
                'ID' => $reserva->id,
                'Sala' => $reserva->sala->nombre . " (ID: {$reserva->sala_id})",
                'Fecha' => $reserva->fecha,
                'Horario' => "{$reserva->hora_entrada} - {$reserva->hora_salida}",
                'Usuario' => $reserva->user->name,
                'Capacitadores' => $reserva->capacitadores->pluck('nombre')->join(', '),
                'Estado' => $reserva->estado->label(),
                'Acción' => $reserva->accion->label(),
            ];
        })->toArray();

        $this->table(
            ['ID', 'Sala', 'Fecha', 'Horario', 'Usuario', 'Capacitadores', 'Estado', 'Acción'],
            $data
        );
    }
}
