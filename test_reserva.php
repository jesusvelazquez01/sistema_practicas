<?php
require_once 'vendor/autoload.php';

use Illuminate\Foundation\Application;
use App\Models\Reserva;
use App\Models\Sala;
use App\Models\Capacitador;
use App\Models\User;
use App\Enums\AccionReserva;
use App\Enums\EstadoReserva;

// Configurar la aplicación Laravel
$app = new Application(
    $_ENV['APP_BASE_PATH'] ?? dirname(__DIR__)
);

$app->singleton(
    Illuminate\Contracts\Http\Kernel::class,
    App\Http\Kernel::class
);

$app->singleton(
    Illuminate\Contracts\Console\Kernel::class,
    App\Console\Kernel::class
);

$app->singleton(
    Illuminate\Contracts\Debug\ExceptionHandler::class,
    App\Exceptions\Handler::class
);

$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$response = $kernel->handle(
    $request = Illuminate\Http\Request::capture()
);

echo "🔵 Probando creación de reserva...\n";

try {
    // Obtener una sala existente
    $sala = Sala::first();
    if (!$sala) {
        echo "❌ No hay salas en la base de datos\n";
        exit(1);
    }
    echo "✅ Sala encontrada: {$sala->nombre}\n";

    // Obtener un capacitador existente
    $capacitador = Capacitador::first();
    if (!$capacitador) {
        echo "❌ No hay capacitadores en la base de datos\n";
        exit(1);
    }
    echo "✅ Capacitador encontrado: {$capacitador->nombre} {$capacitador->apellido}\n";

    // Obtener un usuario existente
    $user = User::first();
    if (!$user) {
        echo "❌ No hay usuarios en la base de datos\n";
        exit(1);
    }
    echo "✅ Usuario encontrado: {$user->name}\n";

    // Crear una reserva de prueba
    $reserva = Reserva::create([
        'sala_id' => $sala->id,
        'user_id' => $user->id,
        'fecha' => now()->addDay()->format('Y-m-d'),
        'hora_entrada' => '10:00',
        'hora_salida' => '11:00',
        'estado' => EstadoReserva::EN_PROCESO,
        'accion' => AccionReserva::CREAR,
    ]);

    echo "✅ Reserva creada con ID: {$reserva->id}\n";

    // Asociar el capacitador
    $reserva->capacitadores()->attach($capacitador->id);
    echo "✅ Capacitador asociado a la reserva\n";

    // Cargar las relaciones
    $reserva->load('capacitadores', 'equipos', 'user', 'sala');

    // Probar el webhook
    $reflection = new ReflectionClass('App\Http\Controllers\ReservaController');
    $method = $reflection->getMethod('enviarWebhookN8n');
    $method->setAccessible(true);
    
    $controller = new App\Http\Controllers\ReservaController();
    $method->invoke($controller, $reserva);
    
    echo "✅ Webhook enviado correctamente\n";

    // Verificar si el enum funciona correctamente
    echo "📊 Estado: {$reserva->estado->value} ({$reserva->estado->label()})\n";
    echo "📊 Acción: {$reserva->accion->value} ({$reserva->accion->label()})\n";

} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    echo "📍 Archivo: " . $e->getFile() . ":" . $e->getLine() . "\n";
    echo "🔍 Trace: " . $e->getTraceAsString() . "\n";
}