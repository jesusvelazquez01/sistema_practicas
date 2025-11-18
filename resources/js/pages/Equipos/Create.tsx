import AppLayout from '@/layouts/app-layout';
import { Head, useForm, Link,router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ChevronDownIcon, FileText, Loader2, Plus, Upload, X } from 'lucide-react';
import equipos from '@/routes/equipos';
import { type BreadcrumbItem } from '@/types';
import React, { useState } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Equipos', href: '/equipos' },
    { title: 'Crear', href: '' },
];

export default function Create() {
    const { data, setData, post, processing, errors, reset } = useForm({
        nombre: '',
        marca: '',
        modelo: '',   
        sistema_operativo: '',
        imagen_url: null as File | null,  
        fecha_adquisicion: '',  
        estado: '',
    });
     // Estados para preview y drag & drop
        const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
        const [isDragOver, setIsDragOver] = React.useState(false);
    // Estados para el selector de fecha
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [open, setOpen] = useState(false);
const generatePreview = (file: File) => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = () => setPreviewUrl(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            setPreviewUrl(null);
        }
    };

    // Manejar selección de archivo
    const handleFileSelect = (file: File) => {
        setData('imagen_url', file);
        generatePreview(file);
    };

    // Manejar drag & drop
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFileSelect(file);
    };

    // Remover archivo
    const handleRemoveFile = () => {
        setData('imagen_url', null);
        setPreviewUrl(null);
    };

      //Este es para poder mostrar el cartel si hay algun dato cargado, se activa para mostrar
 const [mostrarCartelCancelar,setMostrarCartelCancelar]= useState(false); 
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(equipos.store().url, {
          forceFormData: true
        }); 
    };
 const handleCancel = () => {
      //Aca este if dice, si hay algun nombre o disponibilidad cargado en el evento del handleCancel, mostra el cartel
      //por eso es que dice setMostrarCartelCancelar(true)
        if (data.nombre || data.marca || data.modelo || data.sistema_operativo || data.imagen_url || data.fecha_adquisicion || data.estado) {
            setMostrarCartelCancelar(true);
        } else {
          //Si no hay nada directamente cuando le doy clic al boton cancelar voy directamente a salas.index
            router.visit(equipos.index().url);
        }
    };
    const confirmCancel = () => {
            router.visit(equipos.index().url);
        };


    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Registrar Elemento" />

            <div className="min-h-screen bg-gradient-to-br p-3">
                <div className="max-w-3xl mx-auto space-y-6">
                    {/* Encabezado */}
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold bg-blue-400 bg-clip-text text-transparent">
                            Registrar Nuevo Elemento
                        </h1>
                        <Link href={equipos.index.url()}>
                            <Button variant="outline" className="gap-2">
                                <ArrowLeft className="h-4 w-4" /> Volver
                            </Button>
                        </Link>
                    </div>

                    {/* Tarjeta principal */}
                    <Card className="shadow-lg border-2 dark:border-blue-900">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-blue-400">
                                <Plus className="h-5 w-5" />
                                Nuevo Elemento
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="p-6">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Nombre */}
                                <div>
                                    <Label htmlFor="nombre">Nombre</Label>
                                    <Input
                                        id="nombre"
                                        placeholder="Ej: Notebook"
                                        value={data.nombre}
                                        onChange={(e) => setData('nombre', e.target.value)}
                                    />
                                    {errors.nombre && (
                                        <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>
                                    )}
                                </div>

                                {/* Marca */}
                                <div>
                                    <Label htmlFor="marca">Marca</Label>
                                    <Input
                                        id="marca"
                                        placeholder="Ej: Samsung"
                                        value={data.marca}
                                        onChange={(e) => setData('marca', e.target.value)}
                                    />
                                    {errors.marca && (
                                        <p className="text-red-500 text-sm mt-1">{errors.marca}</p>
                                    )}
                                </div>

                                {/* Modelo */}
                                <div>
                                    <Label htmlFor="modelo">Modelo</Label>
                                    <Input
                                        id="modelo"
                                        placeholder="Ej: Galaxy Book"
                                        value={data.modelo}
                                        onChange={(e) => setData('modelo', e.target.value)}
                                    />
                                    {errors.modelo && (
                                        <p className="text-red-500 text-sm mt-1">{errors.modelo}</p>
                                    )}
                                </div>

                                {/* Sistema Operativo */}
                                  <div>
                                            <Label htmlFor="sistema_operativo">Sistema Operativo</Label>
                                            <Input
                                                id="sistema_operativo"
                                                placeholder="Ej: Windows 10"
                                                value={data.sistema_operativo}
                                                onChange={(e) => setData('sistema_operativo', e.target.value)}
                                            />
                                            {errors.sistema_operativo && (
                                                <p className="text-red-500 text-sm mt-1">{errors.sistema_operativo}</p>
                                            )}
                                        </div>
                                            
                                        {/* Fecha de Adquisición */}
                                <div>
                                    <div className="flex flex-col gap-3">
                                    <Label htmlFor="fecha_adquisicion" className="px-1">
                                        Fecha de Adquisición
                                    </Label>
                                    <Popover open={open} onOpenChange={setOpen}>
                                        <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            id="date"
                                            className="w-48 justify-between font-normal"
                                        >
                                            {data.fecha_adquisicion ? new Date(data.fecha_adquisicion).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : "Seleccionar fecha"}
                                            <ChevronDownIcon />
                                        </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={date}
                                            captionLayout="dropdown"
                                            onSelect={(selectedDate) => {
                                                setDate(selectedDate);
                                                setOpen(false);
                                                if (selectedDate) {
                                                    setData('fecha_adquisicion', selectedDate.toISOString().slice(0, 10));
                                                } else {
                                                    setData('fecha_adquisicion', '');
                                                }
                                            }}
                                        />
                                        </PopoverContent>
                                    </Popover>
                                     </div>
                                </div>






                                {/* Estado */}
                                <div>
                                    <Label htmlFor="estado">Estado</Label>
                                    <Input
                                        id="estado"
                                        placeholder="Ej: Disponible/En reparación..."
                                        value={data.estado}
                                        onChange={(e) => setData('estado', e.target.value)}
                                    />
                                    {errors.estado && (
                                        <p className="text-red-500 text-sm mt-1">{errors.estado}</p>
                                    )}
                                </div>

                                   {/* Foto */}
                        <div className="flex flex-col gap-1">
                                <Label>Foto del equipo (Opcional)</Label>
                                
                                {!data.imagen_url ? (
                                    <Label
                                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                                        onDragLeave={() => setIsDragOver(false)}
                                        onDrop={handleDrop}
                                        className={`flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed transition ${
                                            isDragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50'
                                        } hover:bg-gray-100`}
                                    >
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                                            className="hidden"
                                        />
                                        <Upload className="h-8 w-8 text-gray-400" />
                                        <p className="text-sm text-gray-600">
                                            Arrastrá un archivo o <span className="font-semibold">hacé click</span>
                                        </p>
                                        <p className="text-xs text-gray-500">imágenes</p>
                                    </Label>
                                ) : (
                                    <div className="relative rounded-md border border-gray-300 bg-white p-4">
                                        <Button
                                            type="button"
                                            onClick={handleRemoveFile}
                                            className="absolute top-2 right-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                                        >
                                            <X size={16} />
                                        </Button>
                                        
                                        {previewUrl ? (
                                            <img src={previewUrl} alt="Preview" className="h-24 w-24 rounded object-cover" />
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-6 w-6 text-gray-500" />
                                                <span className="text-sm">{data.imagen_url.name}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                                
                                {errors.imagen_url && <p className="text-sm text-red-500">{errors.imagen_url}</p>}
              </div>  
                                {/* Botones */}
                                <div className="flex justify-end gap-2 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => reset()}
                                    >
                                        Limpiar
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="bg-blue-400 text-white"
                                        disabled={processing}
                                    >
                                        Guardar Elemento
                                    </Button>
                                </div>
                                {/* Botones de Acción */}
              <div className="flex flex-wrap gap-3 justify-end pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  className="gap-2 bg-white"
                >
                  Cancelar
                </Button>
                <AlertDialog open={mostrarCartelCancelar} onOpenChange={setMostrarCartelCancelar}>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Descartar cambios?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tienes datos sin guardar. ¿Estás seguro de salir sin guardar los cambios?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Seguir editando</AlertDialogCancel>
                      <AlertDialogAction onClick={confirmCancel}>
                        Descartar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button
                  type="submit"
                  disabled={processing}
                  className="gap-2"
                >
                  {processing ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Guardando...
                    </div>
                  ) : (
                    'Guardar'
                  )}
                </Button>
              </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
