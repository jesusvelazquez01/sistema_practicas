import AppLayout from '@/layouts/app-layout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ChevronDownIcon, FileText, Loader2, Save, Upload, X } from 'lucide-react';
import equipos from '@/routes/equipos';
import { type BreadcrumbItem, Equipo } from '@/types';
import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Equipos', href: '/equipos' },
    { title: 'Editar', href: '' },
];

interface Props {
    equipo: Equipo;
}

export default function Edit({ equipo }: Props) {
    // useForm con datos iniciales
    //Cuando usamos put no nos deja enviar archivos, por eso cambiamos a post 
    //segun la documentacion de inertiajs
    const { data, setData, post, processing, errors, reset } = useForm({
        nombre: equipo.nombre,
        marca: equipo.marca,
        modelo: equipo.modelo,
        sistema_operativo: equipo.sistema_operativo,
        imagen_url: null as File | null,
        fecha_adquisicion: equipo.fecha_adquisicion,
        estado: equipo.estado,
        _method: 'PUT',
    });

    // Estados para preview y drag & drop
    const [previewUrl, setPreviewUrl] = useState<string | null>(equipo.imagen_url || null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [date, setDate] = useState<Date | undefined>(
        data.fecha_adquisicion ? new Date(data.fecha_adquisicion) : undefined
    );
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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(equipos.update(equipo.id).url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                // Success
            },
            onError: (errors) => {
                console.error('Errores de validación:', errors);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Editar Equipo: ${equipo.nombre}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-orange-400">
                            Editar Equipo
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Actualiza la información del equipo: {equipo.nombre}
                        </p>
                    </div>
                    <Link href={equipos.index().url}>
                        <Button variant="outline" className="gap-2">
                            <ArrowLeft className="h-4 w-4" /> Volver
                        </Button>
                    </Link>
                </div>

                {/* Form Card */}
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-400">
                            <Save className="h-5 w-5" />
                            Actualizar Datos del Equipo
                        </CardTitle>
                        <CardDescription className="mt-1">
                            Modifica los campos necesarios y guarda los cambios
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Grid de campos principales */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                {/* Nombre */}
                                <div>
                                    <Label htmlFor="nombre" className="font-semibold">
                                        Nombre
                                    </Label>
                                    <Input
                                        id="nombre"
                                        placeholder="Ej: Notebook"
                                        value={data.nombre}
                                        onChange={(e) => setData('nombre', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.nombre && (
                                        <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>
                                    )}
                                </div>

                                {/* Marca */}
                                <div>
                                    <Label htmlFor="marca" className="font-semibold">
                                        Marca
                                    </Label>
                                    <Input
                                        id="marca"
                                        placeholder="Ej: Samsung"
                                        value={data.marca}
                                        onChange={(e) => setData('marca', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.marca && (
                                        <p className="text-red-500 text-sm mt-1">{errors.marca}</p>
                                    )}
                                </div>

                                {/* Modelo */}
                                <div>
                                    <Label htmlFor="modelo" className="font-semibold">
                                        Modelo
                                    </Label>
                                    <Input
                                        id="modelo"
                                        placeholder="Ej: Galaxy Book"
                                        value={data.modelo}
                                        onChange={(e) => setData('modelo', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.modelo && (
                                        <p className="text-red-500 text-sm mt-1">{errors.modelo}</p>
                                    )}
                                </div>

                                {/* Sistema Operativo */}
                                <div>
                                    <Label htmlFor="sistema_operativo" className="font-semibold">
                                        Sistema Operativo
                                    </Label>
                                    <Input
                                        id="sistema_operativo"
                                        placeholder="Ej: Windows 10"
                                        value={data.sistema_operativo}
                                        onChange={(e) => setData('sistema_operativo', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.sistema_operativo && (
                                        <p className="text-red-500 text-sm mt-1">{errors.sistema_operativo}</p>
                                    )}
                                </div>

                                {/* Estado */}
                                <div>
                                    <Label htmlFor="estado" className="font-semibold">
                                        Estado
                                    </Label>
                                    <Input
                                        id="estado"
                                        placeholder="Ej: Disponible"
                                        value={data.estado}
                                        onChange={(e) => setData('estado', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.estado && (
                                        <p className="text-red-500 text-sm mt-1">{errors.estado}</p>
                                    )}
                                </div>

                                {/* Fecha de Adquisición */}
                                <div>
                                    <Label htmlFor="fecha_adquisicion" className="font-semibold">
                                        Fecha de Adquisición
                                    </Label>
                                    <Popover open={open} onOpenChange={setOpen}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                id="date"
                                                className="w-full mt-2 justify-between font-normal"
                                            >
                                                {data.fecha_adquisicion
                                                    ? new Date(data.fecha_adquisicion).toLocaleDateString('es-ES', {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric',
                                                    })
                                                    : 'Seleccionar fecha'}
                                                <ChevronDownIcon className="h-4 w-4" />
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
                                    {errors.fecha_adquisicion && (
                                        <p className="text-red-500 text-sm mt-1">{errors.fecha_adquisicion}</p>
                                    )}
                                </div>
                            </div>

                            {/* Foto */}
                            <div className="flex flex-col gap-2 pt-4 border-t">
                                <Label className="font-semibold">Foto del Equipo (Opcional)</Label>

                                {!data.imagen_url && !previewUrl ? (
                                    <Label
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDragOver(true);
                                        }}
                                        onDragLeave={() => setIsDragOver(false)}
                                        onDrop={handleDrop}
                                        className={`flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed transition ${
                                            isDragOver
                                                ? 'border-orange-400 bg-orange-50'
                                                : 'border-gray-300 bg-gray-50'
                                        } hover:bg-gray-100`}
                                    >
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) =>
                                                e.target.files?.[0] && handleFileSelect(e.target.files[0])
                                            }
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
                                            <img
                                                src={previewUrl}
                                                alt="Preview"
                                                className="h-24 w-24 rounded object-cover"
                                            />
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-6 w-6 text-gray-500" />
                                                <span className="text-sm">
                                                    {data.imagen_url?.name || 'Imagen actual del equipo'}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {errors.imagen_url && (
                                    <p className="text-sm text-red-500">{errors.imagen_url}</p>
                                )}
                            </div>

                            {/* Botones de Acción */}
                            <div className="flex justify-end gap-3 pt-6 border-t">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => reset()}
                                    disabled={processing}
                                    className="gap-2"
                                >
                                    Revertir Cambios
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="gap-2"
                                    
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Guardando...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" />
                                            Guardar Cambios
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
