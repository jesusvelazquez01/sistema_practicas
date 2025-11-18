# Checklist de Diagnóstico - Webhook N8N

## 🔍 Pasos para Debuggear el Webhook

### 1. Verificar Logs
```bash
# Ver logs en tiempo real (en un terminal separado)
tail -f storage/logs/laravel.log

# O en Windows PowerShell
Get-Content storage/logs/laravel.log -Tail 50 -Wait
```

Los logs tendrán formato:
```
🔵 [WEBHOOK] Iniciando envío a n8n
🔵 [WEBHOOK] Relaciones cargadas
🔵 [WEBHOOK] Datos básicos preparados
...
🟢 [WEBHOOK] Respuesta recibida
```

### 2. Probar Webhook Manualmente
```bash
# Ejecutar el comando de prueba (necesita una reserva existente)
php artisan webhook:test 1

# Si quieres probar con una reserva específica
php artisan webhook:test {ID_RESERVA}
```

Este comando:
- ✅ Muestra la reserva encontrada
- ✅ Muestra el payload que se enviará
- ✅ Te pregunta si deseas enviar
- ✅ Muestra la respuesta de n8n

### 3. Verificar Conexión a Internet
```bash
# Probar si puedes conectar a n8n
curl -v https://n8n-n8n-jesusvelazquez.d5bsi5.easypanel.host/webhook-test/76390ed5-118d-4d0f-8249-210637efd866

# O en PowerShell
Invoke-WebRequest -Uri "https://n8n-n8n-jesusvelazquez.d5bsi5.easypanel.host/webhook-test/76390ed5-118d-4d0f-8249-210637efd866" -Method GET
```

### 4. Verificar que Laravel esté usando HTTPS
En `.env`:
```env
# Asegúrate de que esto esté configurado
APP_DEBUG=true
LOG_CHANNEL=stack
```

### 5. Problemas Comunes

#### ❌ Error: "No se puede conectar a la URL"
- Verifica que la URL de n8n sea correcta
- Verifica conexión a internet
- Verifica firewall/proxy

#### ❌ Error: "Timeout"
- La red es lenta o n8n no responde
- Aumenta el timeout (actualmente 10 segundos)

#### ❌ Error: "SSL certificate problem"
```bash
# En .env, agregar:
CURL_SSL_VERIFY=false
```

#### ❌ Error: "Webhook no se llama después de crear/actualizar"
- Verifica que no haya excepción silenciosa
- Mira en storage/logs/laravel.log
- Prueba con `php artisan webhook:test`

#### ❌ Error: "Relaciones vacías (capacitadores/equipos)"
- La reserva no tiene asignaciones
- Verifica que hayas seleccionado capacitadores al crear

#### ❌ Error: "user es null"
- La reserva se creó sin usuario
- O el usuario fue eliminado
- Es normal, se envía null

### 6. Ver los Logs Reales

Después de crear/actualizar una reserva, busca en los logs:

```
[TIMESTAMP] local.INFO: 🔵 [WEBHOOK] Iniciando envío a n8n {"reserva_id":1,"accion":"create"}
[TIMESTAMP] local.INFO: 🔵 [WEBHOOK] Relaciones cargadas
[TIMESTAMP] local.INFO: 🔵 [WEBHOOK] Datos básicos preparados {"sala":"Sala A","usuario":"Admin"}
[TIMESTAMP] local.INFO: 🔵 [WEBHOOK] Capacitadores preparados {"count":2}
[TIMESTAMP] local.INFO: 🔵 [WEBHOOK] Equipos preparados {"count":1}
[TIMESTAMP] local.INFO: 🔵 [WEBHOOK] Payload construido {"tamaño":1024}
[TIMESTAMP] local.INFO: 🔵 [WEBHOOK] Enviando a URL {"url":"https://..."}
[TIMESTAMP] local.INFO: 🟢 [WEBHOOK] Respuesta recibida {"status":200,"body":"..."}
```

### 7. Validar Respuesta de N8N

Si recibimos status 200, el webhook fue recibido. Verifica en n8n:
- ¿El webhook tiene habilitado el trigger?
- ¿El workflow está activo?
- ¿Hay algún error en el workflow de n8n?

### 8. Aumentar Timeout si es Necesario

En `ReservaController.php`:
```php
// Actual: 10 segundos
$response = Http::timeout(10)->post($webhookUrl, $payload);

// Cambiar a: 30 segundos
$response = Http::timeout(30)->post($webhookUrl, $payload);
```

### 9. Agregar Reintentos (Opcional)

Si necesitas más robustez:
```php
$response = Http::retry(3, 100)->timeout(10)->post($webhookUrl, $payload);
```

Esto reintenta 3 veces con 100ms de espera entre intentos.

### 10. Verificar Webhook en N8N

En n8n, el trigger debe estar configurado para:
- **Método**: POST
- **Datos**: JSON en el body
- **URL**: La que estamos usando

Ejemplo en n8n:
```
POST https://n8n-n8n-jesusvelazquez.d5bsi5.easypanel.host/webhook-test/76390ed5-118d-4d0f-8249-210637efd866

Body (JSON):
{
  "reserva_id": 1,
  "sala_id": 1,
  "capacitadores": [...],
  ...
}
```

---

## 📋 Quick Checklist

- [ ] Verificar que Laravel logs estén habilitados
- [ ] Ejecutar `php artisan webhook:test 1`
- [ ] Ver que el webhook llegue a n8n
- [ ] Verificar que el workflow de n8n esté activo
- [ ] Crear una reserva de prueba
- [ ] Ver los logs en `storage/logs/laravel.log`
- [ ] Verificar que n8n reciba el webhook
- [ ] Verificar que el workflow procese correctamente
