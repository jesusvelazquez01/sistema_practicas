import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, Area, PageProps } from '@/types';
import areas from '@/routes/areas';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { DataTable } from '@/components/ui/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Pencil, Trash2, Plus, Search, AlertCircle, Eye } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Input } from '@/components/ui/input';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Areas',
        href: '/areas',
    },
];

export default function Index() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [recordIdToDelete, setRecordIdToDelete] = useState<number | null>(null);
    const [selectedArea, setSelectedArea] = useState<Area | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const { area } = usePage<PageProps>().props;

    const columns: ColumnDef<Area>[] = [
        {
            accessorKey: 'nombre',
            header: 'Nombre',
            cell: ({ row }) => (
                <div className="font-medium">{row.getValue('nombre')}</div>
            ),
        },
        {
            id: 'actions',
            header: 'Acciones',
            cell: ({ row }) => {
                const area = row.original;
                return (
                    <div className='flex gap-1.5'>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link href={areas.edit(area.id).url}>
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
                                    <p>Ver área</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link href={areas.edit(area.id).url}>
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
                                    <p>Editar área</p>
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
                                            setRecordIdToDelete(area.id);
                                            setSelectedArea(area);
                                            setIsDialogOpen(true);
                                        }}
                                    >
                                        <Trash2 className='h-3.5 w-3.5'/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Eliminar área</p>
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
                only: ['area'],
            });
        }
    }, []);

    const handleDelete = () => {
        if (recordIdToDelete) {
            router.delete(areas.destroy(recordIdToDelete).url, {
                onSuccess: () => {
                    setIsDialogOpen(false);
                    setRecordIdToDelete(null);
                    setSelectedArea(null);
                },
                onError: () => {
                    console.error('Error al eliminar el área');
                }
            });
        }
    };

    // Filtrado simple en el cliente
    const filteredData = area.data.filter(a => 
        a.nombre.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Áreas" />
            
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-orange-400">Áreas</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Gestiona las áreas de capacitación disponibles
                        </p>
                    </div>
                    <Link href={areas.create.url()}>
                        <Button className="shadow-sm">
                            <Plus className='mr-2 h-4 w-4' /> 
                            Agregar Área
                        </Button>
                    </Link>
                </div>

                {/* Stats Card */}
                <Card className="border-l-4 border-l-orange-500">
                    <CardHeader className="pb-3">
                        <CardDescription>Total de Áreas</CardDescription>
                        <CardTitle className="text-3xl">
                            {area.total}
                        </CardTitle>
                    </CardHeader>
                </Card>

                {/* Table Section */}
                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className='text-orange-400'>Lista de Áreas</CardTitle>
                                <CardDescription className="mt-1">
                                    {area.total} {area.total === 1 ? 'área registrada' : 'áreas registradas'}
                                </CardDescription>
                            </div>
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Buscar áreas..."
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
                                from: area.from,
                                to: area.to,
                                total: area.total,
                                links: area.links,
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
                                <AlertDialogTitle>¿Eliminar área?</AlertDialogTitle>
                            </div>
                            <AlertDialogDescription className="pt-3">
                                Estás a punto de eliminar el área <span className="font-semibold text-foreground">"{ selectedArea?.nombre}"</span>. 
                                Esta acción no se puede deshacer y se eliminará permanentemente de la base de datos.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => {
                                setIsDialogOpen(false);
                                setRecordIdToDelete(null);
                                setSelectedArea(null);
                            }}>
                                Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                Eliminar área
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </AppLayout>
    );
}