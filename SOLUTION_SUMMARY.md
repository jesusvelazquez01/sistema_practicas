# Solución: Integración de InfoReserva en Calendario

## Resumen de la Solución Implementada

Se ha creado una arquitectura limpia y escalable para visualizar detalles de reservas directamente desde el calendario usando un componente modal reutilizable.

## Componentes Creados/Modificados

### 1. **InfoReserva.tsx** (Nuevo Componente)
Ubicación: `resources/js/components/InfoReserva.tsx`

**Características:**
- Dialog modal para visualizar detalles completos de una reserva
- Muestra información estructurada de:
  - Sala y horario (fecha, hora entrada/salida, duración)
  - Capacitadores asignados con email
  - Equipos asociados con estado
  - Usuario responsable (si aplica)
- Acciones disponibles:
  - Eliminar reserva con confirmación
  - Editar reserva (extensible para futuro)
  - Cerrar modal
- Manejo flexible de datos con `Record<string, unknown>`
- Interfaz responsive y accesible

**Props:**
```typescript
interface InfoReservaProps {
    isOpen: boolean;                    // Control del modal
    onOpenChange: (open: boolean) => void;
    reserva: ReservaInfo | null;        // Datos de la reserva
    onEdit?: () => void;                // Callback para editar (opcional)
    onDelete?: () => void;              // Callback para eliminar
    isLoading?: boolean;                // Estado de carga durante eliminación
}
```

### 2. **Calendar.tsx** (Modificado)
Ubicación: `resources/js/pages/Reservas/Calendar.tsx`

**Cambios Realizados:**

#### Estados Agregados:
```typescript
const [showInfoReserva, setShowInfoReserva] = useState(false);
const [selectedReservaData, setSelectedReservaData] = useState<CalendarEvent | null>(null);
const [isDeletingReserva, setIsDeletingReserva] = useState(false);
```

#### Manejo de Eventos del Calendario:
```typescript
// Antes: Click en evento = eliminación directa
const handleEventClick = (clickInfo: EventClickArg) => {
    if (confirm(`¿Estás seguro...`)) {
        router.delete(`/reservas/${clickInfo.event.id}`);
    }
};

// Después: Click en evento = abre modal con detalles
const handleEventClick = (clickInfo: EventClickArg) => {
    const reservaEvent = events.find(e => e.id === clickInfo.event.id);
    if (reservaEvent) {
        setSelectedReservaData(reservaEvent);
        setShowInfoReserva(true);
    }
};
```

#### Eliminación de Reserva:
```typescript
const handleDeleteReserva = () => {
    if (!selectedReservaData) return;
    
    setIsDeletingReserva(true);
    router.delete(`/reservas/${selectedReservaData.id}`, {
        onSuccess: () => {
            setShowInfoReserva(false);
            setSelectedReservaData(null);
            setIsDeletingReserva(false);
        },
        onError: (errors) => {
            console.error('Error al eliminar la reserva');
            setIsDeletingReserva(false);
        },
        preserveScroll: true
    });
};
```

#### Integración del Componente:
```tsx
{selectedReservaData && (
    <InfoReserva
        isOpen={showInfoReserva}
        onOpenChange={setShowInfoReserva}
        reserva={{
            id: selectedReservaData.id,
            fecha: selectedReservaData.fecha,
            hora_entrada: selectedReservaData.hora_entrada,
            hora_salida: selectedReservaData.hora_salida,
            sala_nombre: sala.nombre,
            capacitadores: (selectedReservaData.capacitadores || []) as unknown as Record<string, unknown>[],
            equipos: (selectedReservaData.equipos || []) as unknown as Record<string, unknown>[],
            user: (selectedReservaData.user || null) as unknown as Record<string, unknown> | null,
        }}
        onDelete={handleDeleteReserva}
        isLoading={isDeletingReserva}
    />
)}
```

## Flujo de Interacción

```
1. Usuario hace click en evento del calendario
   ↓
2. handleEventClick busca la reserva en los eventos
   ↓
3. Establece selectedReservaData y abre el modal
   ↓
4. Modal muestra información de:
   - Sala, fecha, horario
   - Capacitadores
   - Equipos
   - Usuario
   ↓
5. Usuario puede:
   a) Eliminar → muestra confirmación → borra de BD
   b) Editar → (preparado para futura implementación)
   c) Cerrar → cierra modal sin cambios
```

## Arquitectura y Escalabilidad

### Ventajas de esta Solución:

1. **Separación de Responsabilidades**
   - InfoReserva: Solo presentación y UI
   - Calendar: Manejo de estado y lógica de calendario
   - Funciones separadas para diferentes operaciones

2. **Componente Reutilizable**
   - InfoReserva puede usarse en otros lugares (listado, detalles página, etc.)
   - Props genéricas y flexibles
   - No está acoplado al calendario

3. **Fácil Mantenimiento**
   - Cambios en UI del modal → solo modificar InfoReserva
   - Cambios en lógica del calendario → solo modificar Calendar
   - Funciones puras y claras

4. **Escalable**
   - Agregar funciones nuevas (imprimir, exportar, etc.) es trivial
   - El callback onEdit está preparado para edición de reservas
   - Fácil agregar más datos a la reserva

## Ejemplos de Futuras Extensiones

### Editar Reserva:
```typescript
const handleEditReserva = () => {
    // Abrir modal de edición con datos precargados
    setShowEditDialog(true);
    setFormData({
        ...selectedReservaData,
        // valores precargados
    });
};
```

### Imprimir Reserva:
```typescript
<Button onClick={() => window.print()} className="gap-2">
    <Printer className="h-4 w-4" />
    Imprimir
</Button>
```

### Integración con Analytics:
```typescript
const handleDeleteReserva = () => {
    // Rastrear evento
    trackEvent('reserva_deleted', { 
        reserva_id: selectedReservaData.id,
        sala_id: sala.id 
    });
    
    // ... resto del código
};
```

## Notas Técnicas

- **TypeScript**: Tipos flexibles con `Record<string, unknown>` para manejar datos dinámicos
- **Inertia**: Usa `router.delete()` para mantener coherencia con framework
- **UI Components**: Utiliza componentes existentes (Dialog, Badge, Separator)
- **Estado**: Manejo simple con useState sin necesidad de Context o Redux
- **Performance**: Modal render condicionado solo cuando hay reserva seleccionada

## Testing

Para probar la funcionalidad:

1. Navegar a una sala en el calendario
2. Hacer click en una reserva existente
3. Verificar que se abre el modal con los detalles
4. Intentar eliminar una reserva y confirmar
5. Verificar que el evento se remueve del calendario
