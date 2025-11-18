//Chicos en este archivos de ts van nuestras constantes basicamente si tenemos un select nuestros datos del select van aca
import { Disponibilidad } from "@/types";
import { EstadoBateria } from "@/types";
import { EstadoPantalla } from "@/types";
import { EstadoTeclado } from "@/types";
import { EstadoPrestamo } from "@/types";
import { AccionReserva } from "@/types";
import { EstadoReserva } from "@/types";
//Estas con constantes que pueden adapatar mis compopnentes botones o lo que sea , de aca boy a mapear para mis select 
export const disponibilidad:{value: Disponibilidad; label: string}[] = [
     {
        value: "Activa",
        label: "Activa"
    },
    {
        value: "Ocupada",
        label: "Ocupada"
    },
    {
        value: "En Mantenimiento",
        label: "En Mantenimiento"
    }
];
export const  estadosBateria:{value: EstadoBateria; label: string}[] = [
    {
        value: "Bueno",
        label: "Bueno"
    },
    {
        value: "Regular",
        label: "Regular"
    },
    {
        value: "Malo",
        label: "Malo"
    }
];
export const  estadosPantalla:{value: EstadoPantalla; label: string}[] = [
    {
        value: "Bueno",
        label: "Bueno"
    },
    {
        value: "Regular",
        label: "Regular"
    },
    {
        value: "Malo",
        label: "Malo"
    }
];
export const  estadosTeclado:{value: EstadoTeclado; label: string}[] = [
    {
        value: "Bueno",
        label: "Bueno"
    },
    {
        value: "Regular",
        label: "Regular"
    },
    {
        value: "Malo",
        label: "Malo"
    }
];
export const  estadosPrestamo:{value: EstadoPrestamo; label: string}[] = [
    {
        value: "Prestado",
        label: "Prestado"
    },
    {
        value: "Devuelto",
        label: "Devuelto"
    }
];
export const accionesReserva:{value: AccionReserva; label: string}[] = [
    {
        value: 'Crear',
        label: 'Crear'
    },
    {
        value: 'Editar',
        label: 'Editar'
    },
    {
        value: 'Cancelar',
        label: 'Cancelar'
    }
]
export const estadosReserva:{value: EstadoReserva; label: string}[] = [
    {
        value: 'En proceso',
        label: 'En proceso'
    },
    {
        value: 'Completada',
        label: 'Completada'
    },
    {
        value: 'Cancelada',
        label: 'Cancelada'
    }
]