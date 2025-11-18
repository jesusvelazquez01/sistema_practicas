import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Prestacion, PageProps, type BreadcrumbItem, Capacitador, Equipo } from '@/types';
import { ChevronLeft, Pencil, Calendar, User, Package, AlertCircle } from 'lucide-react';
import prestaciones from '@/routes/prestaciones';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Prestaciones',
        href: '/prestaciones',
    },
    {
        title: 'Ver Prestación',
        href: '',
    },
];

interface PrestacionWithRelations extends Prestacion {
    capacitador?: Capacitador;
    equipo?: Equipo;
}

export default function Show() {
    const { prestacion } = usePage<PageProps>().props;
    const data = prestacion as unknown as PrestacionWithRelations;

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    const getEstadoColor = (estado: string) => {
        if (estado.toLowerCase() === 'prestado') {
            return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-800';
        }
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800';
    };

    const getEstadoEquipoColor = (estado: string) => {
        const estadoMap: { [key: string]: string } = {
            'bueno': 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400',
            'regular': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400',
            'malo': 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400',
        };
        return estadoMap[estado.toLowerCase()] || 'bg-slate-50 text-slate-700 border-slate-200';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Prestación - ${data?.capacitador?.apellido || 'Sin capacitador'}`} />

            <div className="py-6">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-6 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <Link href="/prestaciones">
                                <Button variant="outline" size="icon">
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                                    Detalles de la Prestación
                                </h1>
                                <p className="mt-2 text-sm text-gray-600">
                                    Información completa del préstamo de equipo
                                </p>
                            </div>
                        </div>
                        <Link href={prestaciones.edit(data.id).url}>
                            <Button className="gap-2 bg-orange-500 hover:bg-orange-600">
                                <Pencil className="h-4 w-4" />
                                Editar
                            </Button>
                        </Link>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Información General */}
                        <Card>
                            <CardHeader className="border-b">
                                <CardTitle className="text-lg">Información General</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="space-y-4">
                                    {/* Estado */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Estado</label>
                                        <div className="mt-1">
                                            <Badge
                                                variant="outline"
                                                className={`${getEstadoColor(data.estado)} capitalize`}
                                            >
                                                {data.estado}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Fecha Inicio */}
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-gray-400" />
                                            <label className="text-sm font-medium text-gray-500">Fecha de Inicio</label>
                                        </div>
                                        <p className="mt-1 text-base font-medium text-gray-900">
                                            {formatDate(data.fecha_inicio)}
                                        </p>
                                    </div>

                                    {/* Fecha Fin */}
                                    {data.fecha_fin && (
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-gray-400" />
                                                <label className="text-sm font-medium text-gray-500">Fecha de Devolución</label>
                                            </div>
                                            <p className="mt-1 text-base font-medium text-gray-900">
                                                {formatDate(data.fecha_fin)}
                                            </p>
                                        </div>
                                    )}

                                    {/* Token */}
                                    {data.token && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Token</label>
                                            <p className="mt-1 font-mono text-xs text-gray-600 break-all bg-gray-50 p-2 rounded">
                                                {data.token}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Información del Capacitador */}
                        <Card>
                            <CardHeader className="border-b">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Capacitador
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                {data.capacitador ? (
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Nombre</label>
                                            <p className="mt-1 text-base font-medium text-gray-900">
                                                {data.capacitador.apellido}, {data.capacitador.nombre}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Email</label>
                                            <p className="mt-1 text-sm text-gray-600">
                                                {data.capacitador.email}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">ID de Capacitador</label>
                                            <p className="mt-1 text-sm text-gray-600">
                                                #{data.capacitador.id}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-600">No hay capacitador asignado</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Información del Equipo */}
                        <Card>
                            <CardHeader className="border-b">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Package className="h-5 w-5" />
                                    Equipo
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                {data.equipo ? (
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Nombre</label>
                                            <p className="mt-1 text-base font-medium text-gray-900">
                                                {data.equipo.nombre}
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Marca</label>
                                                <p className="mt-1 text-sm text-gray-600">{data.equipo.marca}</p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Modelo</label>
                                                <p className="mt-1 text-sm text-gray-600">{data.equipo.modelo || '—'}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">SO</label>
                                            <p className="mt-1 text-sm text-gray-600">{data.equipo.sistema_operativo || '—'}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-600">No hay equipo asignado</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Estado del Equipo al Prestar */}
                        {data.estado_bateria || data.estado_pantalla || data.estado_teclado ? (
                            <Card>
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <AlertCircle className="h-5 w-5" />
                                        Estado del Equipo al Prestar
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-3">
                                        {data.estado_bateria && (
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-gray-600">Batería</span>
                                                <Badge
                                                    variant="outline"
                                                    className={`${getEstadoEquipoColor(data.estado_bateria)} capitalize`}
                                                >
                                                    {data.estado_bateria}
                                                </Badge>
                                            </div>
                                        )}
                                        {data.estado_pantalla && (
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-gray-600">Pantalla</span>
                                                <Badge
                                                    variant="outline"
                                                    className={`${getEstadoEquipoColor(data.estado_pantalla)} capitalize`}
                                                >
                                                    {data.estado_pantalla}
                                                </Badge>
                                            </div>
                                        )}
                                        {data.estado_teclado && (
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-gray-600">Teclado</span>
                                                <Badge
                                                    variant="outline"
                                                    className={`${getEstadoEquipoColor(data.estado_teclado)} capitalize`}
                                                >
                                                    {data.estado_teclado}
                                                </Badge>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ) : null}

                        {/* Observaciones */}
                        {data.observaciones_prestamo && (
                            <Card className="md:col-span-2">
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Observaciones</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <p className="whitespace-pre-wrap text-sm text-gray-700">
                                        {data.observaciones_prestamo}
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
