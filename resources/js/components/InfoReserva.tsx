import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Clock, Users, Package, User, Trash2, Edit2 } from 'lucide-react';

interface ReservaInfo {
    id: string | number;
    fecha: string;
    hora_entrada: string;
    hora_salida: string;
    sala_nombre: string;
    capacitadores: Record<string, unknown>[];
    equipos: Record<string, unknown>[];
    user?: Record<string, unknown> | null;
}

interface InfoReservaProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    reserva: ReservaInfo | null;
    onEdit?: () => void;
    onDelete?: () => void;
    isLoading?: boolean;
}

export function InfoReserva({
    isOpen,
    onOpenChange,
    reserva,
    onEdit,
    onDelete,
    isLoading = false,
}: InfoReservaProps) {
    if (!reserva) return null;

    const formatearFecha = (fecha: string) => {
        return new Date(fecha).toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const calcularDuracion = (entrada: string, salida: string) => {
        const [horaE, minE] = entrada.split(':').map(Number);
        const [horaS, minS] = salida.split(':').map(Number);
        
        let minutos = (horaS * 60 + minS) - (horaE * 60 + minE);
        const horas = Math.floor(minutos / 60);
        minutos = minutos % 60;
        
        if (horas > 0 && minutos > 0) {
            return `${horas}h ${minutos}m`;
        } else if (horas > 0) {
            return `${horas}h`;
        } else {
            return `${minutos}m`;
        }
    };

    // Funciones helper para acceder seguro a propiedades de objetos unknown
    const getStringProp = (obj: unknown, prop: string, defaultValue = ''): string => {
        if (obj && typeof obj === 'object' && prop in obj) {
            const value = (obj as Record<string, unknown>)[prop];
            return String(value || defaultValue);
        }
        return defaultValue;
    };

    if (!reserva) {
        return null;
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-orange-400">Detalles de la Reserva</DialogTitle>
                    <DialogDescription>
                        Información completa de la reserva seleccionada
                    </DialogDescription>
                </DialogHeader>

                <div className="h-auto max-h-[60vh] overflow-y-auto pr-4">
                    <div className="space-y-6">
                        {/* Sala */}
                        <div className="rounded-lg border p-4 bg-muted/50">
                            <h3 className="font-semibold text-lg mb-2">{reserva.sala_nombre}</h3>
                            <p className="text-sm text-muted-foreground">Sala</p>
                        </div>

                        {/* Fecha y Hora */}
                        <div className="space-y-3">
                            <h4 className="font-semibold flex items-center gap-2">
                                <Clock className="h-4 w-4 text-orange-400" />
                                Fecha y Hora
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-6">
                                <div>
                                    <p className="text-xs text-muted-foreground">Fecha</p>
                                    <p className="font-medium capitalize">
                                        {formatearFecha(reserva.fecha)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Duración</p>
                                    <p className="font-medium">
                                        {calcularDuracion(reserva.hora_entrada, reserva.hora_salida)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Hora de Entrada</p>
                                    <p className="font-medium">{reserva.hora_entrada}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Hora de Salida</p>
                                    <p className="font-medium">{reserva.hora_salida}</p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Capacitadores */}
                        <div className="space-y-3">
                            <h4 className="font-semibold flex items-center gap-2">
                                <Users className="h-4 w-4 text-orange-400" />
                                Capacitadores ({reserva.capacitadores.length})
                            </h4>
                            <div className="pl-6 space-y-2">
                                {reserva.capacitadores.length > 0 ? (
                                    reserva.capacitadores.map((cap, idx) => (
                                    <div key={String(getStringProp(cap, 'id') || getStringProp(cap, 'value') || idx)} className="flex items-center justify-between p-2 rounded bg-muted/50">
                                            <div>
                                                <p className="font-medium">
                                                    {getStringProp(cap, 'apellido') && getStringProp(cap, 'nombre') 
                                                        ? `${getStringProp(cap, 'apellido')}, ${getStringProp(cap, 'nombre')}` 
                                                        : getStringProp(cap, 'label', 'Sin nombre')}
                                                </p>
                                                <p className="text-xs text-muted-foreground">{getStringProp(cap, 'email')}</p>
                                            </div>
                                            {getStringProp(cap, 'area_id') ? (
                                                <Badge variant="outline">{getStringProp(cap, 'area_id')}</Badge>
                                            ) : null}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        Sin capacitadores asignados
                                    </p>
                                )}
                            </div>
                        </div>

                        <Separator />

                        {/* Equipos */}
                        {reserva.equipos && reserva.equipos.length > 0 && (
                            <>
                                <div className="space-y-3">
                                    <h4 className="font-semibold flex items-center gap-2">
                                        <Package className="h-4 w-4 text-orange-400" />
                                        Equipos ({reserva.equipos.length})
                                    </h4>
                                    <div className="pl-6 space-y-2">
                                        {reserva.equipos.map((equipo, idx) => (
                                            <div key={String(getStringProp(equipo, 'id') || getStringProp(equipo, 'value') || idx)} className="flex items-center justify-between p-2 rounded bg-muted/50">
                                                <div>
                                                    <p className="font-medium">{getStringProp(equipo, 'nombre') || getStringProp(equipo, 'label')}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {(getStringProp(equipo, 'marca') && getStringProp(equipo, 'modelo')) 
                                                            ? `${getStringProp(equipo, 'marca')} - ${getStringProp(equipo, 'modelo')}` 
                                                            : ''}
                                                    </p>
                                                </div>
                                                {getStringProp(equipo, 'estado') ? (
                                                    <Badge variant="secondary" className="text-xs">
                                                        {getStringProp(equipo, 'estado')}
                                                    </Badge>
                                                ) : null}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <Separator />
                            </>
                        )}

                        {/* Usuario */}
                        {reserva.user && (
                            <div className="space-y-3">
                                <h4 className="font-semibold flex items-center gap-2">
                                    <User className="h-4 w-4 text-orange-400" />
                                    Usuario
                                </h4>
                                <div className="pl-6 p-2 rounded bg-muted/50">
                                    <p className="font-medium">{getStringProp(reserva.user, 'name')}</p>
                                    <p className="text-xs text-muted-foreground">{getStringProp(reserva.user, 'email')}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter className="flex justify-between sm:justify-between gap-2">
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onDelete}
                        disabled={isLoading}
                        className="gap-2"
                    >
                        <Trash2 className="h-4 w-4" />
                        Eliminar
                    </Button>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                        >
                            Cerrar
                        </Button>
                        {onEdit && (
                            <Button
                                type="button"
                                onClick={onEdit}
                                disabled={isLoading}
                                className="gap-2"
                            >
                                <Edit2 className="h-4 w-4" />
                                Editar
                            </Button>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
