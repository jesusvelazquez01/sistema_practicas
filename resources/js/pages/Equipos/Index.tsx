import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Equipo, PageProps, type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus, Trash2, Search, Package, AlertCircle, Eye } from 'lucide-react';
import { useCallback, useState } from 'react';
import equipos from '@/routes/equipos';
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
        title: 'Equipos',
        href: '/equipos',
    },
];

export default function Index() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [recordIdToDelete, setRecordIdToDelete] = useState<number | null>(null);
    const [selectedEquipo, setSelectedEquipo] = useState<Equipo | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const { equipos: equiposData } = usePage<PageProps>().props;

    const columns: ColumnDef<Equipo>[] = [
        {
            accessorKey: 'imagen_url',
            header: '',
            cell: ({ row }) => {
                const url = row.original.imagen_url;
                return (
                    <div className="flex items-center justify-center">
                        {url ? (
                            <img 
                                src={url} 
                                alt={row.original.nombre}
                                className="h-12 w-12 rounded-md border object-cover shadow-sm transition-transform hover:scale-105"
                            />
                        ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-md border bg-muted">
                                <Package className="h-5 w-5 text-muted-foreground" />
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: 'nombre',
            header: 'Nombre',
            cell: ({ row }) => (
                <div className="font-medium">{row.getValue('nombre')}</div>
            ),
        },
        {
            accessorKey: 'marca',
            header: 'Marca',
            cell: ({ row }) => (
                <span className="text-muted-foreground">{row.getValue('marca')}</span>
            ),
        },
        {
            accessorKey: 'modelo',
            header: 'Modelo',
            cell: ({ row }) => {
                const modelo = row.getValue('modelo') as string;
                return (
                    <span className="text-sm text-muted-foreground">
                        {modelo || '—'}
                    </span>
                );
            },
        },
        {
            accessorKey: 'sistema_operativo',
            header: 'Sistema Operativo',
            cell: ({ row }) => {
                const so = row.getValue('sistema_operativo') as string;
                return so ? (
                    <Badge variant="outline" className="font-normal">
                        {so}
                    </Badge>
                ) : (
                    <span className="text-muted-foreground">—</span>
                );
            },
        },
        {
            accessorKey: 'fecha_adquisicion',
            header: 'Fecha de Adquisición',
            cell: ({ row }) => {
                const fecha = row.getValue('fecha_adquisicion') as string;
                if (!fecha) return <span className="text-muted-foreground">—</span>;
                
                const date = new Date(fecha);
                return (
                    <div className="flex flex-col">
                        <span className="text-sm font-medium">
                            {date.toLocaleDateString('es-ES', { 
                                day: '2-digit', 
                                month: 'short',
                                year: 'numeric' 
                            })}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'estado',
            header: 'Estado',
            cell: ({ row }) => {
                const estado = row.getValue('estado') as string;
                
                const estadoConfig = {
                    disponible: {
                        variant: 'default' as const,
                        className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800',
                    },
                    prestado: {
                        variant: 'secondary' as const,
                        className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-800',
                    },
                    mantenimiento: {
                        variant: 'destructive' as const,
                        className: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400 dark:border-rose-800',
                    },
                };

                const config = estadoConfig[estado as keyof typeof estadoConfig] || estadoConfig.disponible;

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
                const equipo = row.original;
                return (
                    <div className='flex gap-1.5'>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link href={equipos.edit(equipo.id).url}>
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
                                    <p>Ver equipo</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link href={equipos.edit(equipo.id).url}>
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
                                    <p>Editar equipo</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() => {
                                            setRecordIdToDelete(equipo.id);
                                            setSelectedEquipo(equipo);
                                            setIsDialogOpen(true);
                                        }}
                                    >
                                        <Trash2 className='h-3.5 w-3.5'/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Eliminar equipo</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                );
            },
        },
    ];

    const handlePageChange = useCallback((url: string | null) => {
        if (url) {
            router.get(url, undefined, {
                preserveState: true,
                preserveScroll: true,
                only: ['equipos'],
            });
        }
    }, []);

    const handleDelete = () => {
        if (recordIdToDelete) {
            router.delete(equipos.destroy(recordIdToDelete).url, {
                onSuccess: () => {
                    setIsDialogOpen(false);
                    setRecordIdToDelete(null);
                    setSelectedEquipo(null);
                },
                onError: () => {
                    console.error('Error al eliminar el equipo');
                }
            });
        }
    };

    // Filtrado simple en el cliente
    const filteredData = equiposData.data.filter(equipo => 
        equipo.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        equipo.marca.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (equipo.modelo?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (equipo.sistema_operativo?.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Equipos" />
            
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-orange-400">Equipos</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Gestiona el inventario de equipos tecnológicos
                        </p>
                    </div>
                    <Link href={equipos.create.url()}>
                        <Button className="shadow-sm">
                            <Plus className='mr-2 h-4 w-4' /> 
                            Agregar Equipo
                        </Button>
                    </Link>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-l-4 border-l-emerald-500">
                        <CardHeader className="pb-3">
                            <CardDescription>Disponibles</CardDescription>
                            <CardTitle className="text-3xl">
                                {equiposData.data.filter(e => e.estado === 'disponible').length}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    
                    <Card className="border-l-4 border-l-amber-500">
                        <CardHeader className="pb-3">
                            <CardDescription>Prestados</CardDescription>
                            <CardTitle className="text-3xl">
                                {equiposData.data.filter(e => e.estado === 'prestado').length}
                            </CardTitle>
                        </CardHeader>
                    </Card>

                    <Card className="border-l-4 border-l-rose-500">
                        <CardHeader className="pb-3">
                            <CardDescription>Mantenimiento</CardDescription>
                            <CardTitle className="text-3xl">
                                {equiposData.data.filter(e => e.estado === 'mantenimiento').length}
                            </CardTitle>
                        </CardHeader>
                    </Card>

                    <Card className="border-l-4 border-l-blue-500">
                        <CardHeader className="pb-3">
                            <CardDescription>Total</CardDescription>
                            <CardTitle className="text-3xl">
                                {equiposData.total}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                {/* Table Section */}
                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className='text-orange-400'>Lista de Equipos</CardTitle>
                                <CardDescription className="mt-1">
                                    {equiposData.total} {equiposData.total === 1 ? 'equipo registrado' : 'equipos registrados'}
                                </CardDescription>
                            </div>
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Buscar equipos..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={filteredData}
                            pagination={{
                                from: equiposData.from,
                                to: equiposData.to,
                                total: equiposData.total,
                                links: equiposData.links,
                                OnPageChange: handlePageChange,
                            }}
                        />
                    </CardContent>
                </Card>

                {/* Delete Alert Dialog */}
                <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <div className="flex items-center gap-2">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                                    <AlertCircle className="h-5 w-5 text-destructive" />
                                </div>
                                <AlertDialogTitle>¿Eliminar equipo?</AlertDialogTitle>
                            </div>
                            <AlertDialogDescription className="pt-3">
                                Estás a punto de eliminar el equipo <span className="font-semibold text-foreground">"{selectedEquipo?.nombre}"</span>. 
                                Esta acción no se puede deshacer y se eliminará permanentemente de la base de datos.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => {
                                setIsDialogOpen(false);
                                setRecordIdToDelete(null);
                                setSelectedEquipo(null);
                            }}>
                                Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                Eliminar equipo
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </AppLayout>
    );
}
