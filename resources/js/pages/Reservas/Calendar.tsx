import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useState, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import type { EventInput, DateSelectArg, EventClickArg } from '@fullcalendar/core';
import { InfoReserva } from '@/components/InfoReserva';
import { ModalCreateReserva } from '@/components/ModalCreateReserva';
import { ModalEditReserva } from '@/components/ModalEditReserva';
import type { Sala, CapacitadorOption, EquipoOption, UserOption } from '@/types';

interface ReservaFormData {
    sala_id: string;
    capacitador_ids: number[];
    equipo_ids: number[];
    user_id: string;
    fecha: string;
    hora_entrada: string;
    hora_salida: string;
}

interface CalendarEvent extends EventInput {
    id: string;
    sala_id: number;
    capacitador_id: number;
    equipo_id?: number;
    user_id?: number;
    fecha: string;
    hora_entrada: string;
    hora_salida: string;
    capacitadores?: CapacitadorOption[];
    equipos?: EquipoOption[];
    user?: { value: number; label: string } | null;
}

const breadcrumbs = [
    { title: 'Reservas', href: '/reservas' },
    { title: 'Calendario', href: '#' },
]

interface CalendarPageProps {
    sala: Sala;
    events: CalendarEvent[];
    capacitadores: CapacitadorOption[];
    equipos: EquipoOption[];
    users: UserOption[];
}

export default function Calendar() {
    const { props } = usePage();
    const pageProps = props as unknown as CalendarPageProps;
    const { sala, events, capacitadores, equipos, users } = pageProps;
    
    // Estados para los modales
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [showInfoReserva, setShowInfoReserva] = useState(false);
    const [selectedReservaData, setSelectedReservaData] = useState<CalendarEvent | null>(null);
    const [isDeletingReserva, setIsDeletingReserva] = useState(false);
    const [isEditingReserva, setIsEditingReserva] = useState(false);
    
    // Estado para datos iniciales del formulario de creación
    const [initialCreateData, setInitialCreateData] = useState<{
        fecha: string;
        hora_entrada: string;
        hora_salida: string;
    }>({
        fecha: '',
        hora_entrada: '',
        hora_salida: ''
    });
    
    const calendarRef = useRef<FullCalendar>(null);

    const handleDeleteReserva = () => {
        if (!selectedReservaData) return;
        
        setIsDeletingReserva(true);
        router.delete(`/reservas/${selectedReservaData.id}`, {
            onSuccess: () => {
                setShowInfoReserva(false);
                setSelectedReservaData(null);
                setIsDeletingReserva(false);
            },
            onError: () => {
                console.error('Error al eliminar la reserva');
                setIsDeletingReserva(false);
            },
            preserveScroll: true
        });
    };

    const handleDateSelect = (selectInfo: DateSelectArg) => {
        // Extraer fecha y hora correctamente sin problemas de zona horaria
        const startDate = selectInfo.start;
        const endDate = selectInfo.end;
        
        // Formatear fecha (YYYY-MM-DD)
        const fecha = startDate.toISOString().split('T')[0];
        
        // Formatear hora de entrada (HH:mm)
        const horaEntrada = startDate.toTimeString().slice(0, 5);
        
        // Formatear hora de salida (HH:mm)
        const horaSalida = endDate.toTimeString().slice(0, 5);
        
        setInitialCreateData({
            fecha: fecha,
            hora_entrada: horaEntrada,
            hora_salida: horaSalida
        });
        setShowCreateDialog(true);
    };

    const handleEventClick = (clickInfo: EventClickArg) => {
        const clickedId = String(clickInfo.event.id);
        const reservaEvent = events.find(e => String(e.id) === clickedId);
        
        if (reservaEvent) {
            setSelectedReservaData(reservaEvent);
            setShowInfoReserva(true); 
        }
    };

    const handleCreateReserva = (formData: ReservaFormData) => {
        const data = {
            sala_id: parseInt(formData.sala_id),
            capacitador_ids: formData.capacitador_ids,
            equipo_ids: formData.equipo_ids,
            user_id: formData.user_id ? parseInt(formData.user_id) : null,
            fecha: formData.fecha,
            hora_entrada: formData.hora_entrada,
            hora_salida: formData.hora_salida
        };

        router.post('/reservas', data, {
            onSuccess: () => {
                setShowCreateDialog(false);
            },
            onError: (errors) => {
                console.error('Error al crear reserva:', errors);
                if (errors.hora_entrada) {
                    alert(errors.hora_entrada);
                }
            },
            preserveScroll: false
        });
    };

    const handleEditReserva = (id: string | number, formData: ReservaFormData) => {
        const data = {
            sala_id: parseInt(formData.sala_id),
            capacitador_ids: formData.capacitador_ids,
            equipo_ids: formData.equipo_ids,
            user_id: formData.user_id ? parseInt(formData.user_id) : null,
            fecha: formData.fecha,
            hora_entrada: formData.hora_entrada,
            hora_salida: formData.hora_salida
        };

        setIsEditingReserva(true);
        router.put(`/reservas/${id}`, data, {
            onSuccess: () => {
                setShowEditDialog(false);
                setSelectedReservaData(null);
                setIsEditingReserva(false);
            },
            onError: (errors) => {
                console.error('Error al editar reserva:', errors);
                if (errors.hora_entrada) {
                    alert(errors.hora_entrada);
                }
                setIsEditingReserva(false);
            },
            preserveScroll: false
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Calendario - ${sala.nombre}`} />
            
            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-4">
                            <Button variant="outline" size="icon" asChild>
                                <Link href="/reservas">
                                    <ChevronLeft className="h-4 w-4" />
                                </Link>
                            </Button>
                            <div>
                                <h2 className="text-2xl font-semibold text-gray-900">
                                    {sala.nombre}
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Gestiona las reservas de esta sala
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6">
                            <div className="h-[700px]">
                                <FullCalendar
                                    ref={calendarRef}
                                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                                    headerToolbar={{
                                        left: 'prev,next today',
                                        center: 'title',
                                        right: 'dayGridMonth,timeGridWeek,timeGridDay'
                                    }}
                                    initialView="timeGridWeek"
                                    locale={esLocale}
                                    slotMinTime="08:00:00"
                                    slotMaxTime="22:00:00"
                                    slotDuration="00:30:00"
                                    nowIndicator={true}
                                    allDaySlot={false}
                                    height="auto"
                                    events={events}
                                    editable={true}
                                    selectable={true}
                                    selectMirror={true}
                                    unselectAuto={true}
                                    unselectCancel="[role='dialog'], [data-radix-dialog-content], [data-radix-popover-content], [data-radix-popover-trigger], .select-trigger, .command-input, .command-item, .command-list, .command-group, button, input, textarea, select"
                                    select={handleDateSelect}
                                    eventClick={handleEventClick}
                                    buttonText={{
                                        today: 'Hoy',
                                        month: 'Mes',
                                        week: 'Semana',
                                        day: 'Día',
                                    }}
                                    titleFormat={{
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                    }}
                                    slotLabelFormat={{
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: false,
                                    }}
                                    weekends={true}
                                    eventTimeFormat={{
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: false
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modal para crear reserva */}
                <ModalCreateReserva
                    isOpen={showCreateDialog}
                    onOpenChange={setShowCreateDialog}
                    onSubmit={handleCreateReserva}
                    capacitadores={capacitadores}
                    equipos={equipos}
                    users={users}
                    initialData={initialCreateData}
                    salaId={sala.id}
                />

                {/* Modal para editar reserva */}
                <ModalEditReserva
                    isOpen={showEditDialog}
                    onOpenChange={setShowEditDialog}
                    onSubmit={handleEditReserva}
                    capacitadores={capacitadores}
                    equipos={equipos}
                    users={users}
                    reservaData={selectedReservaData ? {
                        id: selectedReservaData.id,
                        fecha: selectedReservaData.fecha,
                        hora_entrada: selectedReservaData.hora_entrada,
                        hora_salida: selectedReservaData.hora_salida,
                        capacitadores: selectedReservaData.capacitadores || [],
                        equipos: selectedReservaData.equipos || [],
                        user: selectedReservaData.user || null,
                    } : null}
                    salaId={sala.id}
                    isLoading={isEditingReserva}
                />

                {/* Modal para visualizar detalles de la reserva */}
                <InfoReserva
                    isOpen={showInfoReserva}
                    onOpenChange={setShowInfoReserva}
                    reserva={selectedReservaData ? {
                        id: selectedReservaData.id,
                        fecha: selectedReservaData.fecha,
                        hora_entrada: selectedReservaData.hora_entrada,
                        hora_salida: selectedReservaData.hora_salida,
                        sala_nombre: sala.nombre,
                        capacitadores: (selectedReservaData.capacitadores || []) as unknown as Record<string, unknown>[],
                        equipos: (selectedReservaData.equipos || []) as unknown as Record<string, unknown>[],
                        user: (selectedReservaData.user || null) as unknown as Record<string, unknown> | null,
                    } : null}
                    onEdit={() => {
                        setShowInfoReserva(false);
                        setShowEditDialog(true);
                    }}
                    onDelete={handleDeleteReserva}
                    isLoading={isDeletingReserva}
                />
            </div>
        </AppLayout>
    );
}