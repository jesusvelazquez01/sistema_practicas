<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Reserva;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TestWebhookN8n extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'webhook:test {reserva_id? : ID de la reserva a probar}';

    /**
     * The description of the console command.
     *
     * @var string
     */
    protected $description = 'Prueba el envío del webhook a n8n para una reserva específica';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $reservaId = $this->argument('reserva_id') ?? 1;

        $this->info('🔵 Buscando reserva con ID: ' . $reservaId);

        $reserva = Reserva::with('capacitadores', 'equipos', 'user', 'sala')->find($reservaId);

        if (!$reserva) {
            $this->error(' Reserva no encontrada');
            return 1;
        }

        $this->info(' Reserva encontrada: #' . $reserva->id);
        $this->info('   Sala: ' . ($reserva->sala->nombre ?? 'N/A'));
        $this->info('   Fecha: ' . $reserva->fecha);
        $this->info('   Hora: ' . $reserva->hora_entrada . ' - ' . $reserva->hora_salida);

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

        // Preparar asistentes
        $attendees = $reserva->capacitadores
            ->pluck('email')
            ->filter()
            ->toArray();

        if ($reserva->user && $reserva->user->email) {
            $attendees[] = $reserva->user->email;
        }

        // Timestamps ISO 8601
        $start = $reserva->fecha . 'T' . $reserva->hora_entrada . ':00-03:00';
        $end = $reserva->fecha . 'T' . $reserva->hora_salida . ':00-03:00';

        // Descripción
        $description = "Sistema de Reservas\n";
        $description .= "Sala: " . ($reserva->sala->nombre ?? 'N/A') . "\n";
        $description .= "Fecha: " . $reserva->fecha . "\n";
        $description .= "Duración: " . $duracion . "\n";
        if (count($equipos) > 0) {
            $description .= "Equipos: " . implode(', ', array_column($equipos, 'nombre')) . "\n";
        }

        // Payload de Google Calendar
        $googleCalendarPayload = [
            'summary' => count($capacitadores) > 0 
                ? implode(' - ', array_map(fn($c) => $c['nombre'], $capacitadores))
                : 'Reserva sin capacitador asignado',
            'description' => $description,
            'start' => $start,
            'end' => $end,
            'location' => $reserva->sala->nombre ?? 'Sala no especificada',
            'attendees' => $attendees,
            'sendUpdates' => 'all',
        ];

        // Construir payload completo
        $payload = [
            'reserva_id' => $reserva->id,
            'sala_id' => $reserva->sala_id,
            'sala_nombre' => $reserva->sala->nombre ?? null,
            'fecha' => $reserva->fecha,
            'hora_entrada' => $reserva->hora_entrada,
            'hora_salida' => $reserva->hora_salida,
            'duracion' => $duracion,
            'capacitadores' => $capacitadores,
            'capacitadores_count' => count($capacitadores),
            'equipos' => $equipos,
            'equipos_count' => count($equipos),
            'user_id' => $reserva->user_id,
            'usuario_nombre' => $reserva->user->name ?? null,
            'usuario_email' => $reserva->user->email ?? null,
            'googleCalendar' => $googleCalendarPayload,
            'accion' => 'test',
            'timestamp' => now()->toIso8601String(),
        ];

        $this->info('📦 Payload generado (' . strlen(json_encode($payload)) . ' bytes)');
        $this->line('');
        $this->line(json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        $this->line('');

        if (!$this->confirm('¿Deseas enviar este webhook a n8n?')) {
            $this->info('❌ Cancelado');
            return 0;
        }

        $this->info('🔵 Enviando webhook...');

        try {
            $webhookUrl = 'https://n8n-n8n-jesusvelazquez.d5bsi5.easypanel.host/webhook-test/76390ed5-118d-4d0f-8249-210637efd866';
            
            $this->info('🔵 Configurando request HTTP...');
            $request = Http::timeout(10);
            
            // Si CURL_SSL_VERIFY es false, no verificar certificado SSL
            if (env('CURL_SSL_VERIFY', true) === false) {
                $request = $request->withoutVerifying();
                $this->info('🔵 Verificación SSL desactivada');
            }
            
            $response = $request->post($webhookUrl, $payload);

            if ($response->successful()) {
                $this->info('🟢 ¡Webhook enviado exitosamente!');
                $this->info('   Status: ' . $response->status());
                $this->line('   Respuesta:');
                $this->line($response->body());
                return 0;
            } else {
                $this->error('🟡 Respuesta no exitosa');
                $this->error('   Status: ' . $response->status());
                $this->line('   Respuesta:');
                $this->line($response->body());
                return 1;
            }
        } catch (\Exception $e) {
            $this->error('🔴 Error al enviar webhook:');
            $this->error('   ' . $e->getMessage());
            $this->line('   Archivo: ' . $e->getFile());
            $this->line('   Línea: ' . $e->getLine());
            return 1;
        }
    }
}
