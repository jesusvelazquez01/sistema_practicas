<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str; // Para generar tokens

class Prestacion extends Model
{
    protected $table = 'prestaciones';
    
    protected $fillable = [
        'capacitador_id',
        'equipo_id',
        'fecha_inicio',
        'fecha_fin',
        'estado',
        'token',
        
        // Detalles del estado del equipo al momento del préstamo y devolución
        'estado_bateria',
        'estado_pantalla',
        'estado_teclado',
        'observaciones_prestamo'
    ];

    // Relaciones
    public function capacitador()
    {
        return $this->belongsTo(Capacitador::class);
    }

    public function equipo()
    {
        return $this->belongsTo(Equipo::class);
    }

    // Generar token único al crear
    protected static function booted()
    {
        static::creating(function ($prestacion) {
            $prestacion->token = Str::random(32); // Token para QR
            $prestacion->estado = 'prestado';
        });
    }
}