import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Clock, Users, Laptop, User, Mail, Calendar, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

interface ReservaDetallada {
    id: number;
    fecha: string;
    hora_entrada: string;
    hora_salida: string;
    sala_id: number;
    user_id?: number;
    capacitadores?: Array<{
        id: number;
        nombre: string;
        apellido: string;
        email: string;
        area_id: number;
    }>;
    equipos?: Array<{
        id: number;
        nombre: string;
        marca: string;
        modelo: string;
        estado: string;
    }>;
    sala?: {
        id: number;
        nombre: string;
        capacidad: number;
        disponibilidad: string;
    };
    user?: {
        id: number;
        name: string;
        email: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Reservas',
        href: '/reservas',
    },
    { title: 'Detalle de Sala', href: '' },
];

export default function Show() {
    const { reserva } = usePage().props as unknown as { reserva: ReservaDetallada };
    const [selectedEquipo, setSelectedEquipo] = useState<{
        id: number;
        nombre: string;
        marca: string;
        modelo: string;
        estado: string;
    } | null>(null);
    const [showEquipoDialog, setShowEquipoDialog] = useState(false);

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (time: string) => {
        const [hours, minutes] = time.split(':');
        return `${hours}:${minutes}`;
    };

    const calculateDuration = (entrada: string, salida: string) => {
        const [entHours, entMins] = entrada.split(':').map(Number);
        const [salHours, salMins] = salida.split(':').map(Number);
        
        const entTotal = entHours * 60 + entMins;
        const salTotal = salHours * 60 + salMins;
        const diff = salTotal - entTotal;
        
        const hours = Math.floor(diff / 60);
        const mins = diff % 60;
        
        return `${hours}h ${mins}m`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Reserva - ${reserva.sala?.nombre || 'Sala'}`} />
            
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header con botón de regreso */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-blue-600">
                            {reserva.sala?.nombre || 'Sala'}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Detalle de la sala y su reserva
                        </p>
                    </div>
                    <Link href="/reservas">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver
                        </Button>
                    </Link>
                </div>

                {/* Grid principal */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Columna izquierda - Información de la Sala */}
                    <div className="lg:col-span-1">
                        <Card className="border-l-4 border-l-blue-500">
                            <CardHeader>
                                <CardTitle className="text-lg text-blue-600">Información de la Sala</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Nombre</p>
                                    <p className="text-lg font-semibold">{reserva.sala?.nombre}</p>
                                </div>
                                
                                <Separator />
                                
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Capacidad</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Users className="h-4 w-4 text-blue-600" />
                                        <p className="font-semibold">{reserva.sala?.capacidad} personas</p>
                                    </div>
                                </div>

                                <Separator />

                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Estado de Disponibilidad</p>
                                    <div className="mt-2">
                                        <Badge 
                                            className={`capitalize ${
                                                reserva.sala?.disponibilidad === 'Activa'
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-amber-100 text-amber-800'
                                            }`}
                                        >
                                            {reserva.sala?.disponibilidad}
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Columna derecha - Detalles de la Reserva */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Información de Fecha y Hora */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Fecha y Hora</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-blue-600" />
                                            <div>
                                                <p className="text-sm font-medium text-muted-foreground">Fecha</p>
                                                <p className="font-semibold">{formatDate(reserva.fecha)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-green-600" />
                                            <div>
                                                <p className="text-sm font-medium text-muted-foreground">Entrada</p>
                                                <p className="font-semibold">{formatTime(reserva.hora_entrada)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-red-600" />
                                            <div>
                                                <p className="text-sm font-medium text-muted-foreground">Salida</p>
                                                <p className="font-semibold">{formatTime(reserva.hora_salida)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-span-2">
                                        <Badge variant="secondary" className="w-full justify-center py-2">
                                            Duración: {calculateDuration(reserva.hora_entrada, reserva.hora_salida)}
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Capacitadores */}
                        {reserva.capacitadores && reserva.capacitadores.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Users className="h-5 w-5 text-blue-600" />
                                        Capacitadores ({reserva.capacitadores.length})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {reserva.capacitadores?.map((capacitador) => (
                                        <div key={capacitador.id} className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-200">
                                                <User className="h-5 w-5 text-blue-700" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold">
                                                    {capacitador.apellido}, {capacitador.nombre}
                                                </p>
                                                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                                                    <Mail className="h-3.5 w-3.5" />
                                                    {capacitador.email}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                        {/* Equipos */}
                        {reserva.equipos && reserva.equipos.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Laptop className="h-5 w-5 text-blue-600" />
                                        Equipos Reservados ({reserva.equipos.length})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {reserva.equipos.map((equipo) => (
                                        <div
                                            key={equipo.id}
                                            className="flex items-center justify-between p-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 cursor-pointer transition-colors"
                                            onClick={() => {
                                                setSelectedEquipo(equipo);
                                                setShowEquipoDialog(true);
                                            }}
                                        >
                                            <div className="flex-1">
                                                <p className="font-semibold text-blue-900">{equipo.nombre}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {equipo.marca} - {equipo.modelo}
                                                </p>
                                            </div>
                                            <Badge
                                                className={`capitalize ${
                                                    equipo.estado === 'disponible'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : equipo.estado === 'prestado'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}
                                            >
                                                {equipo.estado}
                                            </Badge>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                        {/* Usuario Responsable */}
                        {reserva.user && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Usuario Responsable</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-200">
                                            <User className="h-5 w-5 text-purple-700" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">{reserva.user.name}</p>
                                            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                                                <Mail className="h-3.5 w-3.5" />
                                                {reserva.user.email}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {/* Dialog para detalles del equipo */}
                <Dialog open={showEquipoDialog} onOpenChange={setShowEquipoDialog}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Detalles del Equipo</DialogTitle>
                        </DialogHeader>
                        {selectedEquipo && (
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Nombre</p>
                                    <p className="text-lg font-semibold mt-1">{selectedEquipo.nombre}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Marca</p>
                                        <p className="font-semibold mt-1">{selectedEquipo.marca}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Modelo</p>
                                        <p className="font-semibold mt-1">{selectedEquipo.modelo}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Estado</p>
                                    <div className="mt-2">
                                        <Badge className={`capitalize ${
                                            selectedEquipo.estado === 'disponible'
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : selectedEquipo.estado === 'prestado'
                                                ? 'bg-amber-100 text-amber-800'
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {selectedEquipo.estado}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
