import { Head, Link, usePage, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';
import { PageProps, type BreadcrumbItem } from '@/types';
import { ChevronLeft, Save } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Prestaciones',
        href: '/prestaciones',
    },
    {
        title: 'Nueva Prestación',
        href: '#',
    },
];

interface Capacitador {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    value: number;
    label: string;
}

interface EquipoData {
    id: number;
    nombre: string;
    marca: string;
    modelo: string;
    sistema_operativo: string;
    estado: string;
    value: number;
    label: string;
}

interface CreateProps extends PageProps {
    capacitadores: Capacitador[];
    equipos: EquipoData[];
}

export default function Create() {
    const { capacitadores = [], equipos = [] } = usePage<CreateProps>().props;
    const [selectedEquipo, setSelectedEquipo] = useState<EquipoData | null>(null);

    const { data, setData, post, processing, errors } = useForm({
        capacitador_id: '',
        equipo_id: '',
        fecha_inicio: '',
        fecha_fin: '',
        estado_bateria: '',
        estado_pantalla: '',
        estado_teclado: '',
        observaciones_prestamo: '',
    });

    const handleSelectEquipo = (equipoId: string) => {
        setData('equipo_id', equipoId);
        const equipo = equipos.find(e => e.value === parseInt(equipoId));
        setSelectedEquipo(equipo || null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/prestaciones');
    };

    const estadoOptions = [
        { value: 'bueno', label: 'Bueno' },
        { value: 'regular', label: 'Regular' },
        { value: 'malo', label: 'Malo' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nueva Prestación" />

            <div className="py-6">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-6 flex items-center space-x-4">
                        <Link href="/prestaciones">
                            <Button variant="outline" size="icon">
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                                Nueva Prestación
                            </h1>
                            <p className="mt-2 text-sm text-gray-600">
                                Registra un nuevo préstamo de equipo a un capacitador
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-6 md:grid-cols-2">
                            {/* Capacitador */}
                            <Card>
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Capacitador</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="capacitador_id">Seleccionar Capacitador *</Label>
                                        <Select
                                            value={data.capacitador_id}
                                            onValueChange={(value) => setData('capacitador_id', value)}
                                        >
                                            <SelectTrigger id="capacitador_id">
                                                <SelectValue placeholder="Selecciona un capacitador..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {capacitadores.map((cap) => (
                                                    <SelectItem key={cap.id} value={cap.id.toString()}>
                                                        {cap.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.capacitador_id && (
                                            <p className="text-sm text-red-600">{errors.capacitador_id}</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Equipo */}
                            <Card>
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Equipo</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="equipo_id">Seleccionar Equipo *</Label>
                                        <Select
                                            value={data.equipo_id}
                                            onValueChange={handleSelectEquipo}
                                        >
                                            <SelectTrigger id="equipo_id">
                                                <SelectValue placeholder="Selecciona un equipo..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {equipos.map((equipo) => (
                                                    <SelectItem key={equipo.id} value={equipo.id.toString()}>
                                                        {equipo.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.equipo_id && (
                                            <p className="text-sm text-red-600">{errors.equipo_id}</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Detalles del Equipo */}
                            {selectedEquipo && (
                                <Card className="md:col-span-2">
                                    <CardHeader className="border-b">
                                        <CardTitle className="text-lg">Detalles del Equipo Seleccionado</CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                                            <div>
                                                <Label className="text-xs font-medium text-gray-500">Nombre</Label>
                                                <p className="mt-1 text-sm font-medium">{selectedEquipo.nombre}</p>
                                            </div>
                                            <div>
                                                <Label className="text-xs font-medium text-gray-500">Marca</Label>
                                                <p className="mt-1 text-sm font-medium">{selectedEquipo.marca}</p>
                                            </div>
                                            <div>
                                                <Label className="text-xs font-medium text-gray-500">Modelo</Label>
                                                <p className="mt-1 text-sm font-medium">{selectedEquipo.modelo || '—'}</p>
                                            </div>
                                            <div>
                                                <Label className="text-xs font-medium text-gray-500">Estado</Label>
                                                <p className="mt-1 text-sm font-medium capitalize">{selectedEquipo.estado}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Fecha Inicio */}
                            <Card>
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Fecha de Inicio</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="fecha_inicio">Fecha y Hora de Inicio *</Label>
                                        <Input
                                            id="fecha_inicio"
                                            type="datetime-local"
                                            value={data.fecha_inicio}
                                            onChange={(e) => setData('fecha_inicio', e.target.value)}
                                        />
                                        {errors.fecha_inicio && (
                                            <p className="text-sm text-red-600">{errors.fecha_inicio}</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Fecha Fin */}
                            <Card>
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Fecha de Fin</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="fecha_fin">Fecha y Hora de Fin *</Label>
                                        <Input
                                            id="fecha_fin"
                                            type="datetime-local"
                                            value={data.fecha_fin}
                                            onChange={(e) => setData('fecha_fin', e.target.value)}
                                        />
                                        {errors.fecha_fin && (
                                            <p className="text-sm text-red-600">{errors.fecha_fin}</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Estado Batería */}
                            <Card>
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Estado de la Batería</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="estado_bateria">Estado</Label>
                                        <Select
                                            value={data.estado_bateria}
                                            onValueChange={(value) => setData('estado_bateria', value)}
                                        >
                                            <SelectTrigger id="estado_bateria">
                                                <SelectValue placeholder="Selecciona el estado..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {estadoOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Estado Pantalla */}
                            <Card>
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Estado de la Pantalla</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="estado_pantalla">Estado</Label>
                                        <Select
                                            value={data.estado_pantalla}
                                            onValueChange={(value) => setData('estado_pantalla', value)}
                                        >
                                            <SelectTrigger id="estado_pantalla">
                                                <SelectValue placeholder="Selecciona el estado..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {estadoOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Estado Teclado */}
                            <Card>
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Estado del Teclado</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="estado_teclado">Estado</Label>
                                        <Select
                                            value={data.estado_teclado}
                                            onValueChange={(value) => setData('estado_teclado', value)}
                                        >
                                            <SelectTrigger id="estado_teclado">
                                                <SelectValue placeholder="Selecciona el estado..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {estadoOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Observaciones */}
                            <Card className="md:col-span-2">
                                <CardHeader className="border-b">
                                    <CardTitle className="text-lg">Observaciones</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="observaciones_prestamo">Notas adicionales</Label>
                                        <Textarea
                                            id="observaciones_prestamo"
                                            placeholder="Agrega cualquier observación importante sobre el préstamo..."
                                            value={data.observaciones_prestamo}
                                            onChange={(e) => setData('observaciones_prestamo', e.target.value)}
                                            rows={4}
                                        />
                                        {errors.observaciones_prestamo && (
                                            <p className="text-sm text-red-600">{errors.observaciones_prestamo}</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Botones de acción */}
                        <div className="mt-6 flex gap-3">
                            <Link href="/prestaciones">
                                <Button variant="outline">
                                    Cancelar
                                </Button>
                            </Link>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="gap-2 bg-orange-500 hover:bg-orange-600"
                            >
                                <Save className="h-4 w-4" />
                                {processing ? 'Guardando...' : 'Guardar Prestación'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
