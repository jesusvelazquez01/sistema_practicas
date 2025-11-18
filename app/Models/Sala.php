<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
class Sala extends Model
{
    use HasFactory;
    protected $fillable =[
        'nombre',
        'disponibilidad',
        'capacidad',
        'imagen_url',
    ];

    public function getImagenUrlAttribute($value)
    {
        return $value ? (str_starts_with($value, '/storage/') ? $value : '/storage/' . $value) : null;
    }

    public function reservas(){
        return $this->hasMany(Reserva::class);
    }
}
