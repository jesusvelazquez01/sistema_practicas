import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, Sala, PageProps } from '@/types';
import salas from '@/routes/salas';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, DoorOpen, Pencil, Trash2, Plus, List } from 'lucide-react';
import { useState } from 'react';
import { 
    AlertDialog, 
    AlertDialogAction, 
    AlertDialogCancel, 
    AlertDialogContent, 
    AlertDialogDescription, 
    AlertDialogFooter, 
    AlertDialogHeader, 
    AlertDialogTitle 
} from '@/components/ui/alert-dialog';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Salas',
        href: '/salas',
    },
];

export default function Index() {
    // Estado para abrir y cerrar el cartel de diálogo, está en false por defecto
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    // Estado para confirmar la eliminación de la sala
    const [recordIdToDelete, setRecordIdToDelete] = useState<number | null>(null);
    // Estado para mostrar información de la sala seleccionada
    const [selectedSala, setSelectedSala] = useState<Sala | null>(null);
    
    // Tipado correcto y extracción de datos paginados
    const { sala } = usePage<PageProps>().props;

    // Handler para cambios de página
    const handlePageChange = (url: string | null) => {
        if (url) {
            router.get(url, {}, { 
                preserveState: true, 
                preserveScroll: true 
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Salas" />
            
            <div className="min-h-screen  p-3">
                <div className="max-w-7xl mx-auto space-y-6">
                    
                    {/* Header principal */}
                    <div className="text-align-left">
                        <h1 className="text-2xl font-bold bg-gradient-to-r bg-orange-400 bg-clip-text text-transparent flex items-center gap-2">
                            <List className="h-5 w-5 text-orange-400" />
                            Gestión de Salas
                        </h1>
                        <p className="text-slate-600 ">
                            Administra y visualiza todas las salas disponibles
                        </p>
                    </div>

                    {/* Card con botón de crear */}
                    {/* Card principal con la tabla */}
                    <Card className="shadow-lg border-2 dark:border-blue-300">
                        <CardHeader className="bg-gradient-to-r flex flex-row items-center justify-between">
                            <div className="flex items-center gap-2">
                                <DoorOpen className="h-5 w-5 text-orange-400" />
                                <CardTitle className="text-orange-400">
                                    Lista de Salas
                                </CardTitle>
                            </div>
                            <Link href={salas.create.url()}>
                                <Button className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    Crear Sala
                                </Button>
                            </Link>
                        </CardHeader>

                        <CardContent className="pt-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {sala.data.map((salaItem) => (
                                    <Card key={salaItem.id} className="shadow-md hover:shadow-lg transition-shadow">
                                        <CardHeader className="pb-3">
                                            <div className="flex items-center gap-2">
                                                <DoorOpen className="h-5 w-5 text-orange-400" />
                                                <CardTitle className="text-lg">{salaItem.nombre}</CardTitle>
                                            </div>
                                            {salaItem.imagen_url && (
                                                <img 
                                                    src={salaItem.imagen_url} 
                                                    alt={salaItem.nombre} 
                                                    className="w-full h-32 object-cover rounded-md mt-2"
                                                />
                                            )}
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <Check className="h-4 w-4 text-green-500" />
                                                    <span className="text-sm font-medium">Disponibilidad:</span>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${
                                                        salaItem.disponibilidad === 'Activa' ? 'bg-green-100 text-green-800' :
                                                        salaItem.disponibilidad === 'Ocupada' ? 'bg-red-100 text-red-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                        {salaItem.disponibilidad}
                                                    </span>
                                                </div>
                                                {salaItem.capacidad && (
                                                    <div className="flex items-center gap-2">
                                                        <List className="h-4 w-4 text-blue-500" />
                                                        <span className="text-sm font-medium">Capacidad:</span>
                                                        <span>{salaItem.capacidad} personas</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex gap-2 mt-4">
                                                <Link href={salas.edit(salaItem.id).url}>
                                                    <Button size="sm" variant="outline" className="flex-1">
                                                        <Pencil className="h-4 w-4 mr-1" />
                                                        Editar
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => {
                                                        setRecordIdToDelete(salaItem.id);
                                                        setSelectedSala(salaItem);
                                                        setIsDialogOpen(true);
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4 mr-1" />
                                                    Eliminar
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                            
                            {/* Paginación simple */}
                            {sala.last_page > 1 && (
                                <div className="flex justify-center gap-2 mt-6">
                                    {sala.links.map((link, index) => (
                                        <Button
                                            key={index}
                                            variant={link.active ? "default" : "outline"}
                                            size="sm"
                                            disabled={!link.url}
                                            onClick={() => link.url && handlePageChange(link.url)}
                                        >
                                            {link.label.replace('&laquo;', '«').replace('&raquo;', '»')}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Dialog de confirmación de eliminación */}
                    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>¿Estás seguro que deseas eliminar?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    {selectedSala && (
                                        <>
                                            La sala <strong>{selectedSala.nombre}</strong> será eliminada totalmente del sistema.
                                            Esta acción no se puede deshacer.
                                        </>
                                    )}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={() => {
                                        if (recordIdToDelete) {
                                            router.delete(salas.destroy(recordIdToDelete).url, {
                                                onSuccess: () => {
                                                    setIsDialogOpen(false);
                                                    setRecordIdToDelete(null);
                                                    setSelectedSala(null);
                                                },
                                            });
                                        }
                                    }}
                                >
                                    Eliminar
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                    
                </div>
            </div>
        </AppLayout>
    );
}