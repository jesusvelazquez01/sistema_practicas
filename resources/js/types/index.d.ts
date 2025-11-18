import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
    badge?: number | null; 
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}
//Crear Interfaces del Proyecto
export interface Capacitador {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    area_id: number;
}


export interface Area {
    id: number;
    nombre: string;
    created_at: string;
    updated_at: string;
}
export type Disponibilidad = 'Activa' | 'Ocupada' | 'En Mantenimiento';
export interface Sala {
    id: number;
    nombre: string;
    capacidad: number;
    imagen_url?: string;
    disponibilidad: Disponibilidad;
    created_at: string;
    updated_at: string;
}
export interface Equipo{
    id: number;
    nombre: string;
    marca: string;
    modelo: string;
    sistema_operativo: string;
    fecha_adquisicion: string;
    imagen_url?: string;
    estado: string;
}
//Para poder usar el datable esto es un copia y pego nomas no hay que tocar nada en esta interfaz
export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
  
}
//Para pasar las props a las o los datatables aca vamos a ir agregando las interfaces que nos falten
//faltaria docentes, elementos mmm carreras y nose cuales mas
export interface ReservaPorSala {
    id: number;
    nombre: string;
    total_reservas: number;
}

export interface DocenteConReservas {
    id: number;
    nombre: string;
    apellido: string;
    total_reservas: number;
}
export type AccionReserva = 'Crear' | 'Editar' | 'Cancelar';
export type EstadoReserva = 'En proceso' | 'Completada' | 'Cancelada';
export interface Reserva {
    id: number;
    fecha: string;
    hora_entrada: string;
    hora_salida: string;
    sala_id: number;
    capacitador?: Capacitador;
    equipo?: Equipo;
    user?: User;
    //Acciones y estado de la reserva
    accion: AccionReserva;
    estado: EstadoReserva;
    created_at: string;
    updated_at: string;
}
//Estas interfaces son de los select componentes
export interface CapacitadorOption {
    value: number;
    label: string;
}
//Estas interfaces son de los select componentes, de equipos
export interface EquipoOption {
    value: number;
    label: string;
}
//Interface para usuarios en selects aunque no se utlizara aun
export interface UserOption {
    value: number;
    label: string;
}
export type EstadoPrestamo= 'Prestado' | 'Devuelto';
export type EstadoBateria= 'Bueno' | 'Regular' | 'Malo';
export type EstadoPantalla= 'Bueno'| 'Regular' | 'Malo';
export type EstadoTeclado = 'Bueno'| 'Regular' | 'Malo'; 
//Interface para tomar prestamo
export interface Prestacion{
    id: number;
    capacitador_id: number;
    equipo_id: number;
    fecha_inicio: string;
    
    estado: EstadoPrestamo;
    token: string;
    //Atributos de devolucion
    fecha_fin: string;
    estado_bateria: EstadoBateria;
    estado_pantalla: EstadoPantalla;
    estado_teclado: EstadoTeclado;
    observaciones_prestamo: string;
    created_at: string;
    updated_at: string;
}
//Estasdisticas de props en dashboard
export interface StatsProps {
    total_salas: number;
    total_reservas: number;
    total_elementos: number;
    reservas_por_sala: ReservaPorSala[];
    docentes_con_reservas: DocenteConReservas[];
}

export interface PageProps {
    [key: string]: any; // Firma de índice para compatibilidad con Inertia
    
    // Propiedades específicas
    stats: StatsProps;
    sala: PaginatedData<Sala>;
    area: PaginatedData<Area>;
    salas: number;
    reservas: number;
    equipos: PaginatedData<Equipo>;
    //los mensajes flash
    flash: {
        success: string | null;
        error: string | null;
        warning: string | null;
        info: string | null;
    }
}