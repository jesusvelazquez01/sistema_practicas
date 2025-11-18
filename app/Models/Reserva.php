<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Enums\AccionReserva;
use App\Enums\EstadoReserva;

class Reserva extends Model
{
    protected $fillable = [
        'user_id',
        'fecha',
        'hora_entrada',
        'hora_salida',
        'sala_id',
        'estado',
        'accion',
    ];

    /**
     * Casts de atributos - Convertir automáticamente a Enum
     */
    protected $casts = [
        'accion' => AccionReserva::class,
        'estado' => EstadoReserva::class,
        'fecha' => 'date',
    ];
    
    public function equipos(){
        return $this->belongsToMany(Equipo::class,'reserva_equipo', 'reserva_id', 'equipo_id')
                    ->withTimestamps();
    }
    
    public function sala(){
        return $this->belongsTo(Sala::class);
    }
    
    // Relación muchos a muchos con capacitador
    public function capacitadores(){
        return $this->belongsToMany(Capacitador::class, 'capacitador_reserva', 'reserva_id', 'capacitador_id')
                    ->withTimestamps();
    }

    
    public function user(){
        return $this->belongsTo(User::class);
    }
}
