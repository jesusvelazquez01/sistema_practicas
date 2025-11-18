<?php

namespace App\Enums;

enum AccionReserva: string
{
    case CREAR = 'crear';
    case EDITAR = 'editar';
    case ELIMINAR = 'eliminar';
    case CANCELAR = 'cancelar';
    case CONFIRMAR = 'confirmar';

    /**
     * Obtener etiqueta legible
     */
    public function label(): string
    {
        return match($this) {
            self::CREAR => 'Crear',
            self::EDITAR => 'Editar',
            self::ELIMINAR => 'Eliminar',
            self::CANCELAR => 'Cancelar',
            self::CONFIRMAR => 'Confirmar',
        };
    }

    /**
     * Obtener descripción
     */
    public function descripcion(): string
    {
        return match($this) {
            self::CREAR => 'Reserva creada',
            self::EDITAR => 'Reserva modificada',
            self::ELIMINAR => 'Reserva eliminada',
            self::CANCELAR => 'Reserva cancelada',
            self::CONFIRMAR => 'Reserva confirmada',
        };
    }
}
