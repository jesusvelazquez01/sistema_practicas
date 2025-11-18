import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Prestacion, PageProps, type BreadcrumbItem, Capacitador, Equipo } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus, Trash2, Search, AlertCircle, Eye } from 'lucide-react';
import { useCallback, useState } from 'react';
import prestaciones from '@/routes/prestaciones';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Prestaciones',
        href: '/prestaciones',
    },
];

interface PrestacionWithRelations extends Prestacion {
    capacitador?: Capacitador;
    equipo?: Equipo;
}

export default function Index() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [recordIdToDelete, setRecordIdToDelete] = useState<number | null>(null);
    const [selectedPrestacion, setSelectedPrestacion] = useState<PrestacionWithRelations | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const { prestaciones: prestacionesData } = usePage<PageProps>().props;

    const columns: ColumnDef<PrestacionWithRelations>[] = [
        {
            accessorKey: 'capacitador',
            header: 'Capacitador',
            cell: ({ row }) => {
                const capacitador = row.original.capacitador;
                return capacitador ? (
                    <div className="font-medium text-sm">
                        {capacitador.apellido}, {capacitador.nombre}
                    </div>
                ) : (
                    <span className="text-muted-foreground">—</span>
                );
            },
        },
        {
            accessorKey: 'equipo',
            header: 'Equipo',
            cell: ({ row }) => {
                const equipo = row.original.equipo;
                return equipo ? (
                    <div className="font-medium text-sm">
                        {equipo.nombre}
                    </div>
                ) : (
                    <span className="text-muted-foreground">—</span>
                );
            },
        },
        {
            accessorKey: 'fecha_inicio',
            header: 'Fecha Inicio',
            cell: ({ row }) => {
                const fecha = row.getValue('fecha_inicio') as string;
                if (!fecha) return <span className="text-muted-foreground">—</span>;
                
                const date = new Date(fecha);
                return (
                    <span className="text-sm">
                        {date.toLocaleDateString('es-ES', { 
                            day: '2-digit', 
                            month: 'short',
                            year: 'numeric' 
                        })}
                    </span>
                );
            },
        },
        {
            accessorKey: 'fecha_fin',
            header: 'Fecha Fin',
            cell: ({ row }) => {
                const fecha = row.getValue('fecha_fin') as string;
                if (!fecha) return <span className="text-muted-foreground">—</span>;
                
                const date = new Date(fecha);
                return (
                    <span className="text-sm">
                        {date.toLocaleDateString('es-ES', { 
                            day: '2-digit', 
                            month: 'short',
                            year: 'numeric' 
                        })}
                    </span>
                );
            },
        },
        {
            accessorKey: 'estado',
            header: 'Estado',
            cell: ({ row }) => {
                const estado = row.getValue('estado') as string;
                
                const estadoConfig = {
                    prestado: {
                        className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-800',
                    },
                    devuelto: {
                        className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800',
                    },
                };

                const config = estadoConfig[estado.toLowerCase() as keyof typeof estadoConfig] || estadoConfig.prestado;

                return (
                    <Badge 
                        variant="outline" 
                        className={`${config.className} capitalize`}
                    >
                        {estado}
                    </Badge>
                );
            },
        },
        {
            id: 'actions',
            header: 'Acciones',
            cell: ({ row }) => {
                const prestacion = row.original;
                return (
                    <div className='flex gap-1.5'>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link href={prestaciones.show(prestacion.id).url}>
                                        <Button 
                                            size="sm" 
                                            variant="ghost"
                                            className="h-8 w-8 p-0 hover:bg-accent"
                                        >
                                            <Eye className='h-3.5 w-3.5'/>
                                        </Button>
                                    </Link>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Ver prestación</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link href={prestaciones.edit(prestacion.id).url}>
                                        <Button 
                                            size="sm" 
                                            variant="ghost"
                                            className="h-8 w-8 p-0 hover:bg-accent"
                                        >
                                            <Pencil className='h-3.5 w-3.5'/>
                                        </Button>
                                    </Link>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Editar prestación</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button 
                                        size="sm" 
                                        variant="ghost"
                                        className="h-8 w-8 p-0 hover:bg-destructive/10"
                                        onClick={() => {
                                            setRecordIdToDelete(prestacion.id);
                                            setSelectedPrestacion(prestacion);
                                            setIsDialogOpen(true);
                                        }}
                                    >
                                        <Trash2 className='h-3.5 w-3.5 text-destructive'/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Eliminar prestación</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                );
            },
        },
    ];

    const handleConfirmDelete = useCallback(() => {
        if (recordIdToDelete !== null) {
            router.delete(prestaciones.destroy(recordIdToDelete).url, {
                onSuccess: () => {
                    setIsDialogOpen(false);
                    setRecordIdToDelete(null);
                    setSelectedPrestacion(null);
                },
                preserveScroll: true,
            });
        }
    }, [recordIdToDelete]);

    const filteredData = prestacionesData?.data?.filter((prestacion: PrestacionWithRelations) => {
        if (!searchQuery) return true;
        const searchLower = searchQuery.toLowerCase();
        
        return (
            prestacion.capacitador?.nombre?.toLowerCase().includes(searchLower) ||
            prestacion.capacitador?.apellido?.toLowerCase().includes(searchLower) ||
            prestacion.equipo?.nombre?.toLowerCase().includes(searchLower)
        );
    }) || [];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Prestaciones" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                                Prestaciones
                            </h1>
                            <p className="mt-2 text-sm text-gray-600">
                                Gestiona los préstamos de equipos a los capacitadores
                            </p>
                        </div>
                        <Link href="/prestaciones/create">
                            <Button className="gap-2 bg-orange-500 hover:bg-orange-600">
                                <Plus className="h-4 w-4" />
                                Nueva Prestación
                            </Button>
                        </Link>
                    </div>

                    <Card>
                        <CardHeader className="border-b">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Listado de Prestaciones</CardTitle>
                                    <CardDescription>
                                        Total: {prestacionesData?.total || 0} prestaciones
                                    </CardDescription>
                                </div>
                                <div className="w-64">
                                    <div className="relative">
                                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            type="search"
                                            placeholder="Buscar por capacitador o equipo..."
                                            className="pl-8"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            {filteredData && filteredData.length > 0 ? (
                                <DataTable 
                                    columns={columns} 
                                    data={filteredData}
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center py-10">
                                    <AlertCircle className="h-12 w-12 text-muted-foreground mb-3" />
                                    <p className="text-muted-foreground">
                                        {searchQuery ? 'No se encontraron prestaciones' : 'No hay prestaciones registradas'}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Eliminar prestación</AlertDialogTitle>
                        <AlertDialogDescription>
                            ¿Estás seguro de que quieres eliminar la prestación de {selectedPrestacion?.capacitador?.apellido}, {selectedPrestacion?.capacitador?.nombre}? Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Eliminar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
