<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reserva;
use App\Models\Sala;
use App\Models\Capacitador;
use App\Models\User;
use App\Enums\AccionReserva;
use App\Enums\EstadoReserva;
use App\Http\Controllers\ReservaController;
use ReflectionClass;

class TestReservaWebhook extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'test:reserva-webhook';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Probar la creación de reservas y el envío del webhook';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('🔵 Iniciando prueba de reserva y webhook...');

        try {
            // Verificar que existan los datos necesarios
            $sala = Sala::first();
            if (!$sala) {
                $this->error('❌ No hay salas en la base de datos');
                return 1;
            }
            $this->info("✅ Sala encontrada: {$sala->nombre}");

            $capacitador = Capacitador::first();
            if (!$capacitador) {
                $this->error('❌ No hay capacitadores en la base de datos');
                return 1;
            }
            $this->info("✅ Capacitador encontrado: {$capacitador->nombre} {$capacitador->apellido}");

            $user = User::first();
            if (!$user) {
                $this->error('❌ No hay usuarios en la base de datos');
                return 1;
            }
            $this->info("✅ Usuario encontrado: {$user->name}");

            // Crear una reserva de prueba
            $fechaPrueba = now()->addDay()->format('Y-m-d');
            $this->info("📅 Creando reserva para: {$fechaPrueba}");

            $reserva = Reserva::create([
                'sala_id' => $sala->id,
                'user_id' => $user->id,
                'fecha' => $fechaPrueba,
                'hora_entrada' => '10:00',
                'hora_salida' => '11:00',
                'estado' => EstadoReserva::EN_PROCESO,
                'accion' => AccionReserva::CREAR,
            ]);

            $this->info("✅ Reserva creada con ID: {$reserva->id}");

            // Asociar el capacitador
            $reserva->capacitadores()->attach($capacitador->id);
            $this->info("✅ Capacitador asociado a la reserva");

            // Cargar las relaciones
            $reserva->load('capacitadores', 'equipos', 'user', 'sala');

            // Probar el webhook usando reflexión para acceder al método privado
            $reflection = new ReflectionClass(ReservaController::class);
            $method = $reflection->getMethod('enviarWebhookN8n');
            $method->setAccessible(true);
            
            $controller = new ReservaController();
            $method->invoke($controller, $reserva);
            
            $this->info("✅ Webhook enviado correctamente");

            // Verificar si el enum funciona correctamente
            $this->info("📊 Estado: {$reserva->estado->value} ({$reserva->estado->label()})");
            $this->info("📊 Acción: {$reserva->accion->value} ({$reserva->accion->label()})");

            // Mostrar información de la reserva
            $this->table(
                ['Campo', 'Valor'],
                [
                    ['ID', $reserva->id],
                    ['Fecha', $reserva->fecha],
                    ['Hora Entrada', $reserva->hora_entrada],
                    ['Hora Salida', $reserva->hora_salida],
                    ['Sala', $reserva->sala->nombre],
                    ['Usuario', $reserva->user->name],
                    ['Capacitador', "{$capacitador->nombre} {$capacitador->apellido}"],
                    ['Estado', "{$reserva->estado->value} ({$reserva->estado->label()})"],
                    ['Acción', "{$reserva->accion->value} ({$reserva->accion->label()})"],
                ]
            );

            $this->info("🎉 Prueba completada exitosamente!");
            return 0;

        } catch (\Exception $e) {
            $this->error("❌ Error: " . $e->getMessage());
            $this->error("📍 Archivo: " . $e->getFile() . ":" . $e->getLine());
            $this->line("🔍 Trace:");
            $this->line($e->getTraceAsString());
            return 1;
        }
    }
}
