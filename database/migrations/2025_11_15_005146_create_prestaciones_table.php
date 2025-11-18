<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('prestaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('capacitador_id')->constrained('capacitadores')->cascadeOnDelete();
            $table->foreignId('equipo_id')->constrained('equipos')->cascadeOnDelete();
            $table->dateTime('fecha_inicio');
            $table->dateTime('fecha_fin')->nullable();
            $table->enum('estado', ['prestado', 'devuelto'])->default('prestado');
            $table->string('token')->unique();
            // Detalles del estado del equipo al momento del préstamo y devolución
            $table->enum('estado_bateria', ['bueno', 'regular', 'malo'])->nullable();
            $table->enum('estado_pantalla', ['bueno', 'regular', 'malo'])->nullable();
            $table->enum('estado_teclado', ['bueno', 'regular', 'malo'])->nullable();
            $table->text('observaciones_prestamo')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('prestaciones');
    }
};
