# Solución: Error de Certificado SSL en Webhook N8N

## Problema
```
🔴 Error al enviar webhook:
   cURL error 60: SSL certificate problem: unable to get local issuer certificate
```

## Causa
N8N está usando un certificado SSL autofirmado (no verificable por las autoridades certificadoras estándar).

## Solución Implementada

### 1. Archivo `.env` Actualizado
Agregué esta línea:
```env
CURL_SSL_VERIFY=false
```

Esto desactiva la verificación de certificado SSL para todas las peticiones HTTP del proyecto.

### 2. Código Actualizado en ReservaController.php
El método `enviarWebhookN8n()` ahora:
- Verifica si `CURL_SSL_VERIFY=false` en `.env`
- Si es false, utiliza `withoutVerifying()` en el request HTTP
- Registra en logs que SSL fue desactivado

```php
// Ejemplo del nuevo código
$request = Http::timeout(10);

if (env('CURL_SSL_VERIFY', true) === false) {
    $request = $request->withoutVerifying();
    Log::info('🔵 [WEBHOOK] Verificación SSL desactivada');
}

$response = $request->post($webhookUrl, $payload);
```

### 3. Comando de Prueba Actualizado
El comando `php artisan webhook:test` ahora también respeta la configuración de SSL.

## Próximos Pasos

### Opción A: Usar la Configuración del `.env` (Recomendado para Desarrollo)
El `.env` ya tiene `CURL_SSL_VERIFY=false`, así que solo necesitas:

```bash
# 1. Limpiar cache de configuración (importante!)
php artisan config:cache --env=local

# 2. Probar el webhook
php artisan webhook:test 6
```

### Opción B: Solución Más Robusta (Producción)
Si quieres mantener verificación SSL pero solo desactivarla para N8N, modifica el código:

```php
// En lugar de usar withoutVerifying() globalmente
$response = Http::withoutVerifying()->timeout(10)->post($webhookUrl, $payload);
```

### Opción C: Importar el Certificado (Lo Más Seguro)
```bash
# Descargar el certificado de n8n y agregarlo a PHP
# 1. Descargar: https://curl.se/docs/caextract.html
# 2. Guardar en: C:\path\to\cacert.pem
# 3. En php.ini:
curl.cainfo=C:\path\to\cacert.pem
```

## Verificar que Funciona

### 1. Ver Logs
```bash
# Windows PowerShell
Get-Content storage/logs/laravel.log -Tail 50 -Wait
```

Busca:
```
🔵 [WEBHOOK] Verificación SSL desactivada
🔵 [WEBHOOK] Enviando a URL
🟢 [WEBHOOK] Respuesta recibida {"status":200}
```

### 2. Ejecutar Prueba Manual
```bash
php artisan webhook:test 6
```

Deberías ver:
```
✅ Reserva encontrada: #6
...
🔵 Configurando request HTTP...
🔵 Verificación SSL desactivada
🔵 Enviando webhook...
🟢 ¡Webhook enviado exitosamente!
   Status: 200
```

### 3. Crear una Reserva Real
1. Ve a la aplicación web
2. Crea una nueva reserva en el calendario
3. Verifica los logs:
```bash
Get-Content storage/logs/laravel.log | Select-String "WEBHOOK" -A 2
```

## Información Importante

⚠️ **Desactivar verificación SSL solo debería usarse en desarrollo**. En producción:
- Obtén un certificado SSL válido para n8n
- O mantén la verificación activada pero instala el certificado CA

```env
# DESARROLLO (Actual)
CURL_SSL_VERIFY=false

# PRODUCCIÓN (Recomendado)
CURL_SSL_VERIFY=true
curl.cainfo=/path/to/cacert.pem
```

## Variables de Entorno Relacionadas

```env
# Desactivar verificación SSL
CURL_SSL_VERIFY=false

# Alternativas (no necesarias, solo referencia)
# APP_DEBUG=true              # Ya está activo
# LOG_LEVEL=debug             # Ya está activo
```

## Limpiar Cache Si Hay Problemas

```bash
# Limpiar todo el cache
php artisan cache:clear
php artisan config:clear
php artisan view:clear

# O eliminar directorio
rm -r bootstrap/cache
mkdir bootstrap/cache
```

## Comandos Útiles

```bash
# Probar webhook
php artisan webhook:test 6

# Ver últimas líneas de logs
tail -f storage/logs/laravel.log

# En PowerShell
Get-Content storage/logs/laravel.log -Tail 100 -Wait

# Buscar errores SSL específicos
Get-Content storage/logs/laravel.log | Select-String "SSL|WEBHOOK"
```

---

✅ **¡Listo!** El webhook ahora debería funcionar correctamente.
