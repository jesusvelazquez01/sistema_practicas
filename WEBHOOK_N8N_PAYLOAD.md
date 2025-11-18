# Estructura del Webhook N8N para Reservas

## Descripción General

Cuando se crea o actualiza una reserva, se envían todos los datos completos a n8n mediante un webhook POST.

## Endpoint
```
https://n8n-n8n-jesusvelazquez.d5bsi5.easypanel.host/webhook-test/76390ed5-118d-4d0f-8249-210637efd866
```

## Ejemplo de Payload

```json
{
  "reserva_id": 1,
  "sala_id": 5,
  "sala_nombre": "Sala A",
  "fecha": "2025-11-20",
  "hora_entrada": "09:00",
  "hora_salida": "11:00",
  "capacitadores": [
    {
      "id": 1,
      "nombre": "Juan",
      "apellido": "Pérez",
      "email": "juan@example.com",
      "area_id": 2
    },
    {
      "id": 2,
      "nombre": "María",
      "apellido": "González",
      "email": "maria@example.com",
      "area_id": 3
    }
  ],
  "capacitadores_count": 2,
  "equipos": [
    {
      "id": 5,
      "nombre": "Proyector",
      "marca": "Sony",
      "modelo": "VPL-FHZ70",
      "estado": "operativo"
    },
    {
      "id": 8,
      "nombre": "Pantalla",
      "marca": "LG",
      "modelo": "55LS",
      "estado": "operativo"
    }
  ],
  "equipos_count": 2,
  "user_id": 3,
  "usuario_nombre": "Carlos Admin",
  "usuario_email": "admin@example.com",
  "accion": "create",
  "timestamp": "2025-11-16T14:30:45.123456Z",
  "creado_en": "2025-11-16T14:30:45.000000Z",
  "actualizado_en": "2025-11-16T14:30:45.000000Z"
}
```

## Campos Detallados

### Información de la Reserva
- **reserva_id**: ID único de la reserva
- **sala_id**: ID de la sala reservada
- **sala_nombre**: Nombre de la sala (ej: "Sala A", "Sala de Capacitación")
- **fecha**: Fecha de la reserva (formato: YYYY-MM-DD)
- **hora_entrada**: Hora de inicio (formato: HH:mm)
- **hora_salida**: Hora de finalización (formato: HH:mm)

### Información de Capacitadores
Array con todos los capacitadores asignados a la reserva:
- **id**: ID del capacitador
- **nombre**: Nombre del capacitador
- **apellido**: Apellido del capacitador
- **email**: Email del capacitador
- **area_id**: Área a la que pertenece

- **capacitadores_count**: Total de capacitadores asignados

### Información de Equipos
Array con todos los equipos asignados a la reserva:
- **id**: ID del equipo
- **nombre**: Nombre del equipo
- **marca**: Marca del equipo
- **modelo**: Modelo del equipo
- **estado**: Estado del equipo (operativo, mantenimiento, etc.)

- **equipos_count**: Total de equipos asignados

### Información del Usuario
- **user_id**: ID del usuario que creó/modificó la reserva
- **usuario_nombre**: Nombre completo del usuario
- **usuario_email**: Email del usuario

### Metadatos
- **accion**: Tipo de operación ("create" o "update")
- **timestamp**: Marca de tiempo actual en formato ISO 8601
- **creado_en**: Timestamp de creación de la reserva (ISO 8601)
- **actualizado_en**: Timestamp de última actualización (ISO 8601)

## Casos de Uso en N8N

### 1. Notificación de Nueva Reserva
Cuando `accion = "create"`:
- Enviar email a capacitadores notificando la nueva reserva
- Crear un evento en calendario de Google
- Registrar en base de datos externa

### 2. Notificación de Cambio
Cuando `accion = "update"`:
- Notificar cambios a capacitadores
- Actualizar eventos en calendario
- Registrar auditoría de cambios

### 3. Preparación de Recursos
Con los datos de equipos:
- Verificar disponibilidad de equipos
- Generar orden de preparación
- Notificar al área de equipos

### 4. Confirmación de Disponibilidad
Con los datos de capacitadores y sala:
- Confirmar asistencia
- Enviar recordatorio 24 horas antes
- Generar reporte de utilización

## Notas Importantes

- El timeout está configurado en 10 segundos
- Si hay error en el envío, se registra silenciosamente (sin interrumpir la operación en el sistema)
- Se cargan todas las relaciones (capacitadores, equipos, user, sala) antes de enviar
- Los timestamps están en formato ISO 8601 para máxima compatibilidad
