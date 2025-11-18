<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Capacitador extends Model
{
     use HasFactory;
    protected $table = 'capacitadores';
    protected $fillable =[
        'nombre',
        'apellido',
        'email',
        'area_id',
    ];
    //Relacion mucho a mucho con reserva
    public function reservas(){
        return $this->belongsToMany(Reserva::class, 'capacitador_reserva', 'capacitador_id', 'reserva_id')
                    ->withTimestamps();
    }
    //Relacion inversa con area
    public function area()
    {
        return $this->belongsTo(Area::class);
    }
}