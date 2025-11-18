import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Calendar, MapPin } from 'lucide-react';
import { Sala } from '@/types';


const breadcrumbs = [
    {
        title: 'Reservas',
        href: '/reservas',
    },
];

const getEstadoConfig = (disponibilidad: string) => {
    switch(disponibilidad?.toLowerCase()) {
        case 'Disponible':
            return {
                color: 'bg-green-500/10 text-green-700 border-green-200',
                dot: 'bg-green-500',
                label: 'Disponible'
            };
        case 'Ocupada':
            return {
                color: 'bg-yellow-500/10 text-yellow-700 border-yellow-200',
                dot: 'bg-yellow-500',
                label: 'Ocupada'
            };
        case 'En Mantenimiento':
            return {
                color: 'bg-red-500/10 text-red-700 border-red-200',
                dot: 'bg-red-500',
                label: 'En Mantenimiento'
            };
        default:
            return {
                color: 'bg-gray-500/10 text-gray-700 border-gray-200',
                dot: 'bg-gray-500',
                label: 'Sin información'
            };
    }
};

export default function Index() {
    const { salas } = usePage().props as unknown as { salas: Sala[] };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reservas - Salas de Reuniones" />
            
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-orange-400">
                            Reservas de Salas
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Selecciona una sala para realizar tu reserva
                        </p>
                    </div>
                </div>

                {/* Salas Grid */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {salas.map((sala: Sala) => {
                        const estadoConfig = getEstadoConfig(sala.disponibilidad);

                        return (
                            <Card 
                                key={sala.id} 
                                className="overflow-hidden transition-all hover:shadow-xl hover:border-orange-200"
                            >
                                {/* Imagen */}
                                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                                    {sala.imagen_url ? (
                                        <img
                                            src={sala.imagen_url}
                                            alt={sala.nombre}
                                            className="h-full w-full object-cover transition-transform hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center">
                                            <MapPin className="h-16 w-16 text-slate-400" />
                                        </div>
                                    )}
                                    
                                    {/* Badge de estado superpuesto */}
                                    <div className="absolute top-2 right-2">
                                        <Badge className={`${estadoConfig.color} border`}>
                                            <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${estadoConfig.dot}`}></span>
                                            {estadoConfig.label}
                                        </Badge>
                                    </div>
                                </div>

                                {/* Contenido */}
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-lg">{sala.nombre}</CardTitle>
                                    <CardDescription className="flex items-center gap-1 mt-2">
                                        <Users className="h-4 w-4 text-orange-400" />
                                        Capacidad: {sala.capacidad || 'Sin especificar'} personas
                                    </CardDescription>
                                </CardHeader>

                                {/* Footer con botones */}
                                <CardFooter className="pt-0 gap-2">
                                    <Link 
                                        href={`/reservas/create?sala=${sala.id}`}
                                        className="flex-1"
                                    >
                                        <Button 
                                            className="w-full gap-2 "
                                        >
                                            <Calendar className="h-4 w-4" />
                                            Reservar
                                        </Button>
                                    </Link>
                                    <Link 
                                        href={`/salas/${sala.id}/reservas`}
                                        className="flex-1"
                                    >
                                        <Button 
                                            variant="outline"
                                            className="w-full gap-2"
                                        >
                                            <Calendar className="h-4 w-4" />
                                            Ver Reservas
                                        </Button>
                                    </Link>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}