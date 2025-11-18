import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Clock, Users, Laptop, User, Mail, Calendar, ArrowLeft, MapPin, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Paginate } from '@/components/ui/paginate';

interface Reserva {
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
    }>;
    equipos?: Array<{
        id: number;
        nombre: string;
        marca: string;
        modelo: string;
    }>;
    user?: {
        id: number;
        name: string;
        email: string;
    };
}

interface PaginatedReservas {
    data: Reserva[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Sala {
    id: number;
    nombre: string;
    capacidad: number;
    disponibilidad: string;
    imagen_url?: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Reservas',
        href: '/reservas',
    },
    { title: 'Reservas de Sala', href: '' },
];

export default function SalaReservas() {
    const { sala, reservas } = usePage().props as unknown as { sala: Sala; reservas: PaginatedReservas };
    const [selectedReserva, setSelectedReserva] = useState<Reserva | null>(null);
    const [showReservaDialog, setShowReservaDialog] = useState(false);

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('es-ES', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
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

    const handleReservaClick = (reserva: Reserva) => {
        setSelectedReserva(reserva);
        setShowReservaDialog(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Reservas - ${sala.nombre}`} />
            
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <MapPin className="h-6 w-6 text-orange-400" />
                            <h1 className="text-3xl font-semibold tracking-tight text-orange-400">
                                {sala.nombre}
                            </h1>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Todas las reservas de esta sala
                        </p>
                    </div>
                    <Link href="/reservas">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver
                        </Button>
                    </Link>
                </div>

                {/* Información de la sala */}
                <Card className="border-l-4 border-l-orange-400">
                    <CardHeader>
                        <CardTitle className="text-lg">Información de la Sala</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Capacidad</p>
                            <div className="flex items-center gap-2 mt-1">
                                <Users className="h-4 w-4 text-orange-400" />
                                <p className="font-semibold">{sala.capacidad} personas</p>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Estado</p>
                            <div className="mt-2">
                                <Badge className={`capitalize ${
                                    sala.disponibilidad === 'Activa'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : sala.disponibilidad === 'Ocupada'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-red-100 text-yellow-300'
                                }`}>
                                    {sala.disponibilidad}
                                </Badge>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Total Reservas</p>
                            <p className="font-semibold mt-1">{reservas.total}</p>
                        </div>
                        <div>
                            <Link href={`/reservas/create?sala=${sala.id}`}>
                                <Button size="sm" className="w-full">
                                    <Calendar className="h-3.5 w-3.5 mr-2" />
                                    Nueva Reserva
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                {/* Lista de Reservas */}
                <div>
                    <div className="mb-4">
                        <h2 className="text-xl font-semibold">Reservas Programadas</h2>
                        <p className="text-sm text-muted-foreground">Haz clic en una reserva para ver más detalles</p>
                    </div>

                    {reservas.data.length > 0 ? (
                        <>
                            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                                {reservas.data.map((reserva) => (
                                    <Card
                                        key={reserva.id}
                                        className="cursor-pointer transition-all hover:shadow-lg hover:border-orange-300"
                                        onClick={() => handleReservaClick(reserva)}
                                    >
                                        <CardHeader className="pb-3">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <CardTitle className="text-base">
                                                        {reserva.capacitadores?.[0]
                                                            ? `${reserva.capacitadores[0].apellido}, ${reserva.capacitadores[0].nombre}`
                                                            : 'Sin capacitador asignado'
                                                        }
                                                    </CardTitle>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {formatDate(reserva.fecha)}
                                                    </p>
                                                </div>
                                                {reserva.capacitadores && reserva.capacitadores.length > 1 && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        +{reserva.capacitadores.length - 1}
                                                    </Badge>
                                                )}
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {/* Horario */}
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4 text-orange-400" />
                                                <div className="text-sm">
                                                    <span className="font-medium">{formatTime(reserva.hora_entrada)}</span>
                                                    <span className="text-muted-foreground mx-1">→</span>
                                                    <span className="font-medium">{formatTime(reserva.hora_salida)}</span>
                                                    <span className="text-xs text-muted-foreground ml-2">
                                                        ({calculateDuration(reserva.hora_entrada, reserva.hora_salida)})
                                                    </span>
                                                </div>
                                            </div>

                                            <Separator />

                                            {/* Capacitadores */}
                                            {reserva.capacitadores && reserva.capacitadores.length > 0 && (
                                                <div>
                                                    <div className="flex items-center gap-2 text-sm font-medium mb-2">
                                                        <Users className="h-4 w-4 text-orange-300" />
                                                        {reserva.capacitadores.length} Capacitador{reserva.capacitadores.length !== 1 ? 'es' : ''}
                                                    </div>
                                                    <div className="space-y-1">
                                                        {reserva.capacitadores.map((cap) => (
                                                            <p key={cap.id} className="text-xs text-muted-foreground">
                                                                {cap.nombre} {cap.apellido}
                                                            </p>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Equipos */}
                                            {reserva.equipos && reserva.equipos.length > 0 && (
                                                <div>
                                                    <div className="flex items-center gap-2 text-sm font-medium mb-2">
                                                        <Laptop className="h-4 w-4 text-orange-300" />
                                                        {reserva.equipos.length} Equipo{reserva.equipos.length !== 1 ? 's' : ''}
                                                    </div>
                                                    <div className="space-y-1">
                                                        {reserva.equipos.map((eq) => (
                                                            <p key={eq.id} className="text-xs text-muted-foreground">
                                                                {eq.nombre}
                                                            </p>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            {/* Componente de Paginación */}
                            <div className="mt-6">
                                <Paginate
                                    currentPage={reservas.current_page}
                                    lastPage={reservas.last_page}
                                    from={reservas.from}
                                    to={reservas.to}
                                    total={reservas.total}
                                    basePath={`/salas/${sala.id}/reservas`}
                                    preserveScroll={true}
                                    preserveState={true}
                                />
                            </div>
                        </>
                    ) : (
                        <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                No hay reservas programadas para esta sala. 
                                <Link href={`/reservas/create?sala=${sala.id}`} className="font-semibold ml-1 underline">
                                    Crear una nueva reserva
                                </Link>
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                {/* Dialog para detalles de la reserva */}
                <Dialog open={showReservaDialog} onOpenChange={setShowReservaDialog}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Detalles de la Reserva</DialogTitle>
                        </DialogHeader>
                        {selectedReserva && (
                            <div className="space-y-4">
                                {/* Fecha y Hora */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Fecha</p>
                                        <p className="font-semibold mt-1">{formatDate(selectedReserva.fecha)}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Duración</p>
                                        <p className="font-semibold mt-1">
                                            {calculateDuration(selectedReserva.hora_entrada, selectedReserva.hora_salida)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Hora de Entrada</p>
                                        <p className="font-semibold mt-1">{formatTime(selectedReserva.hora_entrada)}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Hora de Salida</p>
                                        <p className="font-semibold mt-1">{formatTime(selectedReserva.hora_salida)}</p>
                                    </div>
                                </div>

                                <Separator />

                                {/* Capacitadores */}
                                {selectedReserva.capacitadores && selectedReserva.capacitadores.length > 0 && (
                                    <div>
                                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                                            <Users className="h-4 w-4" />
                                            Capacitadores ({selectedReserva.capacitadores.length})
                                        </h3>
                                        <div className="space-y-2">
                                            {selectedReserva.capacitadores.map((cap) => (
                                                <div key={cap.id} className="flex items-start gap-3 p-2 rounded bg-orange-50">
                                                    <User className="h-4 w-4 text-orange-400 mt-0.5" />
                                                    <div>
                                                        <p className="font-medium text-sm">
                                                            {cap.apellido}, {cap.nombre}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                                            <Mail className="h-3 w-3" />
                                                            {cap.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Equipos */}
                                {selectedReserva.equipos && selectedReserva.equipos.length > 0 && (
                                    <div>
                                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                                            <Laptop className="h-4 w-4" />
                                            Equipos ({selectedReserva.equipos.length})
                                        </h3>
                                        <div className="space-y-2">
                                            {selectedReserva.equipos.map((eq) => (
                                                <div key={eq.id} className="p-2 rounded border border-orange-200 bg-orange-50 text-sm">
                                                    <p className="font-medium">{eq.nombre}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {eq.marca} {eq.modelo && `- ${eq.modelo}`}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Usuario Responsable */}
                                {selectedReserva.user && (
                                    <div>
                                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                                            <User className="h-4 w-4" />
                                            Usuario Responsable
                                        </h3>
                                        <div className="p-3 rounded bg-blue-50 border border-orange-200">
                                            <p className="font-medium text-sm">{selectedReserva.user.name}</p>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                                                <Mail className="h-3 w-3" />
                                                {selectedReserva.user.email}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
