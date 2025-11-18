import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Save, X } from 'lucide-react';
import { CapacitadoresSelector } from '@/components/CapacitadoresSelector';
import { EquiposSelector } from '@/components/EquiposSelector';
import { useState, useEffect } from 'react';
import type { CapacitadorOption, EquipoOption, UserOption } from '@/types';

interface FormData {
    sala_id: string;
    capacitador_ids: number[];
    equipo_ids: number[];
    user_id: string;
    fecha: string;
    hora_entrada: string;
    hora_salida: string;
}

interface ReservaData {
    id: string | number;
    fecha: string;
    hora_entrada: string;
    hora_salida: string;
    capacitadores: Array<{ value: number; label: string }>;
    equipos: Array<{ value: number; label: string }>;
    user?: { value: number; label: string } | { id: number; name: string; email: string } | null;
}

interface ModalEditReservaProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (id: string | number, data: FormData) => void;
    capacitadores: CapacitadorOption[];
    equipos: EquipoOption[];
    users: UserOption[];
    reservaData: ReservaData | null;
    salaId: number;
    isLoading?: boolean;
}

export function ModalEditReserva({
    isOpen,
    onOpenChange,
    onSubmit,
    capacitadores,
    equipos,
    users,
    reservaData,
    salaId,
    isLoading = false,
}: ModalEditReservaProps) {
    const [withEquipo, setWithEquipo] = useState(false);
    const [formData, setFormData] = useState<FormData>({
        sala_id: salaId.toString(),
        capacitador_ids: [],
        equipo_ids: [],
        user_id: '',
        fecha: '',
        hora_entrada: '',
        hora_salida: '',
    });

    // Cargar datos de la reserva cuando se abre el modal
    useEffect(() => {
        if (reservaData && isOpen) {
            const capacitadorIds = reservaData.capacitadores?.map(c => c.value) || [];
            const equipoIds = reservaData.equipos?.map(e => e.value) || [];
            
            // Manejar ambos formatos de user
            let userId = '';
            if (reservaData.user) {
                if ('id' in reservaData.user) {
                    userId = String(reservaData.user.id);
                } else if ('value' in reservaData.user) {
                    userId = String(reservaData.user.value);
                }
            }
            
            setFormData({
                sala_id: salaId.toString(),
                capacitador_ids: capacitadorIds,
                equipo_ids: equipoIds,
                user_id: userId,
                fecha: reservaData.fecha,
                hora_entrada: reservaData.hora_entrada,
                hora_salida: reservaData.hora_salida,
            });
            
            setWithEquipo(equipoIds.length > 0);
        }
    }, [reservaData, isOpen, salaId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (formData.capacitador_ids.length === 0) {
            alert('Por favor seleccione al menos un capacitador');
            return;
        }

        if (!reservaData) return;

        onSubmit(reservaData.id, formData);
    };

    const handleClose = () => {
        onOpenChange(false);
    };

    if (!reservaData) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-orange-500">Editar Reserva</DialogTitle>
                    <DialogDescription>
                        Modifica los datos de la reserva seleccionada
                    </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Capacitadores Selector */}
                    <CapacitadoresSelector
                        disponibles={capacitadores}
                        seleccionados={formData.capacitador_ids}
                        onSelectionChange={(ids) =>
                            setFormData(prev => ({ ...prev, capacitador_ids: ids }))
                        }
                    />
                    
                    {/* Switch para equipos */}
                    <div className="flex items-center justify-between p-4 border rounded-lg bg-slate-50">
                        <div className="flex flex-col gap-1">
                            <Label className="font-medium">¿Reservar con equipo?</Label>
                            <p className="text-xs text-muted-foreground">
                                Selecciona si necesitas equipos para esta reserva
                            </p>
                        </div>
                        <Switch
                            checked={withEquipo}
                            onCheckedChange={(checked) => {
                                setWithEquipo(checked);
                                if (!checked) {
                                    setFormData(prev => ({ ...prev, equipo_ids: [] }));
                                }
                            }}
                        />
                    </div>

                    {/* Equipos Selector */}
                    {withEquipo && (
                        <EquiposSelector
                            disponibles={equipos}
                            seleccionados={formData.equipo_ids}
                            onSelectionChange={(ids) =>
                                setFormData(prev => ({ ...prev, equipo_ids: ids }))
                            }
                        />
                    )}
                    
                    {/* Usuario Select */}
                    <div>
                        <Label htmlFor="user_id">Usuario</Label>
                        <Select
                            value={formData.user_id || "none"}
                            onValueChange={(value) => 
                                setFormData(prev => ({ ...prev, user_id: value === "none" ? "" : value }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccione un usuario (opcional)" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">Sin usuario</SelectItem>
                                {users.map((user) => (
                                    <SelectItem key={user.value} value={String(user.value)}>
                                        {user.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    
                    {/* Fecha */}
                    <div>
                        <Label htmlFor="fecha">Fecha *</Label>
                        <Input
                            type="date"
                            name="fecha"
                            value={formData.fecha}
                            onChange={(e) => setFormData(prev => ({ ...prev, fecha: e.target.value }))}
                            required
                        />
                    </div>
                    
                    {/* Horas */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="hora_entrada">Hora de entrada *</Label>
                            <Input
                                type="time"
                                name="hora_entrada"
                                value={formData.hora_entrada}
                                onChange={(e) => setFormData(prev => ({ ...prev, hora_entrada: e.target.value }))}
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="hora_salida">Hora de salida *</Label>
                            <Input
                                type="time"
                                name="hora_salida"
                                value={formData.hora_salida}
                                onChange={(e) => setFormData(prev => ({ ...prev, hora_salida: e.target.value }))}
                                required
                            />
                        </div>
                    </div>
                    
                    {/* Botones */}
                    <div className="flex justify-end space-x-2 pt-4 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isLoading}
                        >
                            <X className="mr-2 h-4 w-4" />
                            Cancelar
                        </Button>
                        <Button 
                            type="submit" 
                            className=""
                            disabled={isLoading}
                        >
                            <Save className="mr-2 h-4 w-4" />
                            {isLoading ? 'Guardando...' : 'Guardar Cambios'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
