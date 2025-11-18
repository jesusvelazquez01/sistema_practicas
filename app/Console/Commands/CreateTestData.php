<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reserva;
use App\Models\Sala;
use App\Models\Capacitador;
use App\Models\User;
use App\Enums\AccionReserva;
use App\Enums\EstadoReserva;
use Carbon\Carbon;

class CreateTestData extends Command
{
    protected $signature = 'create:test-data';
    protected $description = 'Crear datos de prueba variados para el calendario';

    public function handle()
    {
        $this->info('🔵 Creando datos de prueba para el calendario...');

        $sala = Sala::first();
        $capacitador = Capacitador::first();
        $user = User::first();

        if (!$sala || !$capacitador || !$user) {
            $this->error('Faltan datos básicos en la BD');
            return 1;
        }

        // Crear varias reservas en diferentes días y horarios
        $reservas = [
            [
                'fecha' => Carbon::today()->format('Y-m-d'),
                'hora_entrada' => '09:00',
                'hora_salida' => '10:00',
            ],
            [
                'fecha' => Carbon::today()->format('Y-m-d'),
                'hora_entrada' => '14:00',
                'hora_salida' => '16:00',
            ],
            [
                'fecha' => Carbon::tomorrow()->format('Y-m-d'),
                'hora_entrada' => '10:00',
                'hora_salida' => '12:00',
            ],
            [
                'fecha' => Carbon::tomorrow()->addDay()->format('Y-m-d'),
                'hora_entrada' => '15:00',
                'hora_salida' => '17:00',
            ],
        ];

        foreach ($reservas as $index => $datos) {
            $reserva = Reserva::create([
                'sala_id' => $sala->id,
                'user_id' => $user->id,
                'fecha' => $datos['fecha'],
                'hora_entrada' => $datos['hora_entrada'],
                'hora_salida' => $datos['hora_salida'],
                'estado' => EstadoReserva::EN_PROCESO,
                'accion' => AccionReserva::CREAR,
            ]);

            $reserva->capacitadores()->attach($capacitador->id);
            $num = $index + 1;
            $this->info("✅ Reserva {$num} creada: {$datos['fecha']} {$datos['hora_entrada']}-{$datos['hora_salida']}");
        }

        $total = count($reservas);
        $this->info("🎉 Se crearon {$total} reservas de prueba");
        $this->info("🌐 Accede al calendario en: /reservas/create?sala={$sala->id}");
    }
}