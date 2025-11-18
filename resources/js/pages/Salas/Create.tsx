
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import {  type BreadcrumbItem} from '@/types';
import {disponibilidad} from '@/constants/estados';
import { Head, router, useForm} from '@inertiajs/react';
import { CheckCircle2, FileText, Loader2, Plus, Upload, X } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useState } from 'react';
import salas from '@/routes/salas';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import React from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Salas',
        href: '/salas',
    },
    {
        title: 'Crear',
        href: '',
    },
];

export default function Create() {
  //Bien en react comun sin inertia cada vez que mandamos un dato se esta creando un evento en nuestro componente
  //cada vez que hacemos esto se usa UseState por ejemplo
  //tenemos el un formulario de salas con nombre y disponilibidad 
  //entonces tendriamos que hacer una funcion UseState para nombre y para disponilibidad 
  //con Inertia hay una funcion que se llama UserForm() que es la que se encarga de los eventos del componente en lo que se refiere a 
  //formularios

  const {data,setData, post, processing, errors } = useForm({
    nombre: '',
    disponibilidad: '',
    capacidad: '',
    imagen_url: null as File | null,
  });

    // Estados para preview y drag & drop
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
    const [isDragOver, setIsDragOver] = React.useState(false);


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
        post(salas.store().url, {
          forceFormData: true
        }); 
    };

    const handleCancel = () => {
      //Aca este if dice, si hay algun nombre o disponibilidad cargado en el evento del handleCancel, mostra el cartel
      //por eso es que dice setMostrarCartelCancelar(true)
        if (data.nombre || data.disponibilidad) {
            setMostrarCartelCancelar(true);
        } else {
          //Si no hay nada directamente cuando le doy clic al boton cancelar voy directamente a salas.index
            router.visit(salas.index().url);
        }
    };
    const confirmCancel = () => {
            router.visit(salas.index().url);
        };
    return (
        //AppLayout se encarga de basicamente de decirle que todo el contenido va a estar dentro del marco del header 
        <AppLayout breadcrumbs={breadcrumbs}>
            {/* Header es el titulo de la pagina  */}
            <Head title="Crear Sala" />
             <div className="min-h-screen bg-gradient-to-br p-3">
            <div className="max-w-7xl mx-auto space-y-6">
        {/* Header principal */}
        <div className="text-align-left">
          <h1 className="text-2xl font-bold bg-gradient-to-r bg-blue-400 bg-clip-text text-transparent flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-400" />
            Alta de Sala
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Registra la información de las salas disponibles
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="shadow-lg border-2 border-orange-100 dark:border-blue-900">
            <CardHeader className="bg-gradient-to-r">
              <CardTitle className="flex items-center gap-2 text-blue-400">
                <CheckCircle2 className="h-5 w-5 text-blue-400" />
                Información de la Sala
              </CardTitle>
              <CardDescription>
                Completa los campos para poder dar de alta una nueva sala.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              {/* Nombre */}
              <div className="space-y-2">
                <Label htmlFor="nombre" className="text-base font-semibold">
                  Nombre de la Sala
                </Label>
                <Input
                  id="nombre"
                  placeholder="Ej: Gabinete Informatico"
                  value={data.nombre}
                  onChange={(e) => setData('nombre', e.target.value)}
                  disabled={processing}
                  className="focus-visible:ring-orange-50"
                />
                {errors.nombre && (
                  <p className="text-sm text-red-500">{errors.nombre}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="disponibilidad">Disponibilidad</Label>
                <Select
                  value={data.disponibilidad}
                  onValueChange={(value) => setData('disponibilidad', value)}
                  disabled={processing}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona un área..." />
                  </SelectTrigger>
                  <SelectContent>
                    {disponibilidad.map((disponibilidad) => (
                      <SelectItem key={disponibilidad.value} value={disponibilidad.value}>
                        {disponibilidad.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="capacidad" className="text-base font-semibold">
                  Capacidad
                </Label>
                <Input
                  id="capacidad"
                  placeholder="Ej: 30"
                  value={data.capacidad}
                  onChange={(e) => setData('capacidad', e.target.value)}
                  disabled={processing}
                  className="focus-visible:ring-orange-50"
                />
                {errors.capacidad && (
                  <p className="text-sm text-red-500">{errors.capacidad}</p>
                )}
              </div>

                {/* Foto */}
              <div className="flex flex-col gap-1">
                                <Label>Foto de la sala (Opcional)</Label>
                                
                                {!data.imagen_url ? (
                                    <label
                                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                                        onDragLeave={() => setIsDragOver(false)}
                                        onDrop={handleDrop}
                                        className={`flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed transition ${
                                            isDragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50'
                                        } hover:bg-gray-100`}
                                    >
                                        <input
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
                                    </label>
                                ) : (
                                    <div className="relative rounded-md border border-gray-300 bg-white p-4">
                                        <button
                                            type="button"
                                            onClick={handleRemoveFile}
                                            className="absolute top-2 right-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                                        >
                                            <X size={16} />
                                        </button>
                                        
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
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
        </AppLayout>
    );
}