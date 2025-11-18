import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus } from 'lucide-react';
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

interface ModalCreateReservaProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: FormData) => void;
    capacitadores: CapacitadorOption[];
    equipos: EquipoOption[];
    users: UserOption[];
    initialData?: Partial<FormData>;
    salaId: number;
}

export function ModalCreateReserva({
    isOpen,
    onOpenChange,
    onSubmit,
    capacitadores,
    equipos,
    users,
    initialData,
    salaId,
}: ModalCreateReservaProps) {
    const [withEquipo, setWithEquipo] = useState(false);
    const [formData, setFormData] = useState<FormData>({
        sala_id: salaId.toString(),
        capacitador_ids: [],
        equipo_ids: [],
        user_id: '',
        fecha: '',
        hora_entrada: '',
        hora_salida: '',
        ...initialData,
    });

    // Actualizar formData cuando cambia initialData
    useEffect(() => {
        if (initialData) {
            setFormData(prev => ({
                ...prev,
                ...initialData,
                sala_id: salaId.toString(),
            }));
            // Si hay equipos en initialData, activar el switch
            if (initialData.equipo_ids && initialData.equipo_ids.length > 0) {
                setWithEquipo(true);
            }
        }
    }, [initialData, salaId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (formData.capacitador_ids.length === 0) {
            alert('Por favor seleccione al menos un capacitador');
            return;
        }

        onSubmit(formData);
    };

    const handleClose = () => {
        // Reset form
        setFormData({
            sala_id: salaId.toString(),
            capacitador_ids: [],
            equipo_ids: [],
            user_id: '',
            fecha: '',
            hora_entrada: '',
            hora_salida: '',
        });
        setWithEquipo(false);
        onOpenChange(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-orange-400">Nueva Reserva</DialogTitle>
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
                        >
                            Cancelar
                        </Button>
                        <Button type="submit">
                            <Plus className="mr-2 h-4 w-4" />
                            Crear Reserva
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
