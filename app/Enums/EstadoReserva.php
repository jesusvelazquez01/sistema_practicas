<?php

namespace App\Enums;

enum EstadoReserva: string
{
    case EN_PROCESO = 'en_proceso';
    case CONFIRMADA = 'confirmada';
    case CANCELADA = 'cancelada';
    case COMPLETADA = 'completada';
    case NO_ASISTIO = 'no_asistio';

    /**
     * Obtener etiqueta legible
     */
    public function label(): string
    {
        return match($this) {
            self::EN_PROCESO => 'En Proceso',
            self::CONFIRMADA => 'Confirmada',
            self::CANCELADA => 'Cancelada',
            self::COMPLETADA => 'Completada',
            self::NO_ASISTIO => 'No Asistió',
        };
    }

    /**
     * Obtener color para UI
     */
    public function color(): string
    {
        return match($this) {
            self::EN_PROCESO => 'bg-blue-100 text-blue-800',
            self::CONFIRMADA => 'bg-green-100 text-green-800',
            self::CANCELADA => 'bg-red-100 text-red-800',
            self::COMPLETADA => 'bg-emerald-100 text-emerald-800',
            self::NO_ASISTIO => 'bg-gray-100 text-gray-800',
        };
    }

    /**
     * Obtener descripción
     */
    public function descripcion(): string
    {
        return match($this) {
            self::EN_PROCESO => 'Reserva creada y en espera de confirmación',
            self::CONFIRMADA => 'Reserva confirmada por el usuario',
            self::CANCELADA => 'Reserva cancelada',
            self::COMPLETADA => 'Reserva completada exitosamente',
            self::NO_ASISTIO => 'El usuario no asistió a la reserva',
        };
    }
}
