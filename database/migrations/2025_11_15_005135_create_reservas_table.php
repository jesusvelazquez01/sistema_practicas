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
        Schema::create('reservas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('fecha');
            $table->time('hora_entrada');
            $table->time('hora_salida');
            $table->enum('estado', ['en_proceso', 'confirmada', 'cancelada', 'completada', 'no_asistio'])->default('en_proceso');
            $table->enum('accion',['crear','editar','eliminar','cancelar','confirmar'])->default('crear');
            $table->foreignId('sala_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservas');
    }
};
