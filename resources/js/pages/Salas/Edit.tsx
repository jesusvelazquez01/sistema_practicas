
import AppLayout from '@/layouts/app-layout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ChevronDownIcon, FileText, Loader2, Save, Upload, X } from 'lucide-react';
import salas from '@/routes/salas';
import { type BreadcrumbItem, Sala, Disponibilidad } from '@/types';
import React, { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { disponibilidad } from '@/constants/estados';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Salas', href: '/salas' },
    { title: 'Editar', href: '' },
];

interface Props {
    sala: Sala;
}

export default function Edit({ sala }: Props) {
    // useForm con datos iniciales
    //Cuando usamos put no nos deja enviar archivos, por eso cambiamos a post 
    //segun la documentacion de inertiajs
    const { data, setData, post, processing, errors, reset } = useForm({
        nombre: sala.nombre,
        disponibilidad: sala.disponibilidad,
        capacidad: sala.capacidad,
        imagen_url: null as File | null,
        _method: 'PUT',
    });

    // Estados para preview y drag & drop
    const [previewUrl, setPreviewUrl] = useState<string | null>(sala.imagen_url || null);
    const [isDragOver, setIsDragOver] = useState(false);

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
        post(salas.update(sala.id).url, {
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
            <Head title={`Editar Sala: ${sala.nombre}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-orange-400">
                            Editar Sala
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Actualiza la información de la sala: {sala.nombre}
                        </p>
                    </div>
                    <Link href={salas.index().url}>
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
                            Actualizar Datos de la Sala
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
                                        Nombre de la Sala
                                    </Label>
                                    <Input
                                        id="nombre"
                                        placeholder="Ej: Gabinete Informático"
                                        value={data.nombre}
                                        onChange={(e) => setData('nombre', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.nombre && (
                                        <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>
                                    )}
                                </div>

                                {/* Disponibilidad */}
                                <div>
                                    <Label htmlFor="disponibilidad" className="font-semibold">
                                        Disponibilidad
                                    </Label>
                                    <Select
                                        value={data.disponibilidad}
                                        onValueChange={(value: Disponibilidad) => setData('disponibilidad', value)}
                                    >
                                        <SelectTrigger className="mt-2">
                                            <SelectValue placeholder="Selecciona disponibilidad..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {disponibilidad.map((dispo) => (
                                                <SelectItem key={dispo.value} value={dispo.value}>
                                                    {dispo.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.disponibilidad && (
                                        <p className="text-red-500 text-sm mt-1">{errors.disponibilidad}</p>
                                    )}
                                </div>

                                {/* Capacidad */}
                                <div>
                                    <Label htmlFor="capacidad" className="font-semibold">
                                        Capacidad
                                    </Label>
                                    <Input
                                        id="capacidad"
                                        placeholder="Ej: 30"
                                        type="number"
                                        value={data.capacidad}
                                        onChange={(e) => setData('capacidad', parseInt(e.target.value) || 0)}
                                        className="mt-2"
                                    />
                                    {errors.capacidad && (
                                        <p className="text-red-500 text-sm mt-1">{errors.capacidad}</p>
                                    )}
                                </div>
                            </div>

                            {/* Foto */}
                            <div className="flex flex-col gap-2 pt-4 border-t">
                                <Label className="font-semibold">Foto de la Sala (Opcional)</Label>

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
                                                ? 'border-blue-400 bg-blue-50'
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
                                                    {data.imagen_url?.name || 'Imagen actual de la sala'}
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