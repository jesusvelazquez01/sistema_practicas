import AppLayout from '@/layouts/app-layout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Check, ChevronsUpDown, Loader2, Plus, Save } from 'lucide-react';
import { type BreadcrumbItem, PageProps } from '@/types';
import capacitadores from '@/routes/capacitadores';
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Capacitadores', href: '/capacitadores' },
    { title: 'Crear', href: '' },
];
export default function Create() {
    const { area} = usePage<PageProps>().props;
    const [areaOpen, setAreaOpen] = useState(false);
    const areaList = Array.isArray(area) ? area : area?.data || [];
    const { data, setData, post, processing, errors, reset } = useForm({
        nombre: '',
        apellido: '',
        email: '',
        area_id: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(capacitadores.store.url(), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Registrar Capacitador" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-orange-400">
                            Registrar Nuevo Capacitador
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Completa los datos del nuevo capacitador
                        </p>
                    </div>
                    <Link href={capacitadores.index.url()}>
                        <Button variant="outline" className="gap-2">
                            <ArrowLeft className="h-4 w-4" /> Volver
                        </Button>
                    </Link>
                </div>

                {/* Form Card */}
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-400">
                            <Plus className="h-5 w-5" />
                            Nuevo Capacitador
                        </CardTitle>
                        <CardDescription className="mt-1">
                            Ingresa los datos del capacitador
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
                                        placeholder="Ej: Juan"
                                        value={data.nombre}
                                        onChange={(e) => setData('nombre', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.nombre && (
                                        <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>
                                    )}
                                </div>

                                {/* Apellido */}
                                <div>
                                    <Label htmlFor="apellido" className="font-semibold">
                                        Apellido
                                    </Label>
                                    <Input
                                        id="apellido"
                                        placeholder="Ej: Pérez"
                                        value={data.apellido}
                                        onChange={(e) => setData('apellido', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.apellido && (
                                        <p className="text-red-500 text-sm mt-1">{errors.apellido}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <Label htmlFor="email" className="font-semibold">
                                        Email
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="Ej: juan.perez@example.com"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="mt-2"
                                    />
                                    {errors.email && (
                                        <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                                    )}
                                </div>

                                {/* Area */}
                                <div>
                                    <Label htmlFor="area_id" className="font-semibold">
                                        Área
                                    </Label>
                                    <Popover open={areaOpen} onOpenChange={setAreaOpen}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={areaOpen}
                                                className="mt-2 w-full justify-between font-normal"
                                            >
                                                {data.area_id
                                                    ? areaList.find((c) => c.id === Number(data.area_id))?.nombre
                                                    : 'Seleccioná un área...'}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0">
                                            <Command>
                                                <CommandInput placeholder="Buscar área..." />
                                                <CommandList>
                                                    <CommandEmpty>No se encontró área.</CommandEmpty>
                                                    <CommandGroup>
                                                        {areaList.map((area) => (
                                                            <CommandItem
                                                                key={area.id}
                                                                value={area.nombre}
                                                                onSelect={() => {
                                                                    setData('area_id', String(area.id));
                                                                    setAreaOpen(false);
                                                                }}
                                                            >
                                                                <Check
                                                                    className={cn(
                                                                        'mr-2 h-4 w-4',
                                                                        data.area_id === String(area.id) ? 'opacity-100' : 'opacity-0',
                                                                    )}
                                                                />
                                                                {area.nombre}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                    {errors.area_id && (
                                        <p className="text-red-500 text-sm mt-1">{errors.area_id}</p>
                                    )}
                                </div>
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
                                    Limpiar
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
                                            Guardar Capacitador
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
