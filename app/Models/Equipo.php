<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Equipo extends Model
{
    use HasFactory;
    
    protected $fillable = ['nombre', 'marca', 'modelo','sistema_operativo','imagen_url', 'fecha_adquisicion','estado'];

    public function reservas(){
        return $this->belongsToMany(Reserva::class,'reserva_equipo', 'equipo_id', 'reserva_id')
                    ->withTimestamps();
    }
    public function prestaciones(){
        return $this->hasMany(Prestacion::class);
    }
}
