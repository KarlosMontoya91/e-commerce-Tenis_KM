# SOLE DISTRICT · E-commerce demo

Tienda conceptual de sneakers. No realiza cargos, no solicita credenciales bancarias ni tiene afiliación con las marcas mencionadas.

## Vista pública
https://karlosmontoya91.github.io/e-commerce-Tenis_KM/

Para habilitar GitHub Pages: Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save.

## Funciones de la primera versión
36 modelos conceptuales (ilustraciones SVG propias), búsqueda, filtros, favoritos, tallas, carrito, cupones BIENVENIDA10 / SNEAKER20 / ENVIOGRATIS, checkout, tarjeta de prueba con 15/16 dígitos preseleccionados, PayPal y transferencia simulados, escenarios de aprobación/rechazo/pendiente, modales, toasts, historial, recibo PDF, bandeja de demostración, notificaciones del navegador si se autorizan.

Frontend React 18 mediante módulos ES y HTM, CSS responsivo propio. No requiere compilación para Pages. Requiere internet para cargar las librerías CDN. La versión pública usa almacenamiento local para datos ficticios; no es un sistema de autenticación real y no aísla cuentas. No introducir datos personales.

## Ejecutar localmente
Requiere Node.js 22 o posterior. En Windows ejecutar INICIAR_WINDOWS.bat o:
```sh
npm install
npm start
```
Abrir http://localhost:4173. No hay SQL. El servidor escucha únicamente en 127.0.0.1.

## Integración Google (opcional para pruebas autorizadas locales)
El código está preparado, pero no se ha desplegado ni probado contra una cuenta Google real. El destinatario es fijo y autorizado por el propietario de la instalación, no el correo de un comprador arbitrario. No hay autenticación de usuarios contra Sheets en esta primera versión.

1. Crear una hoja privada de Google Sheets y copiar su ID (parte entre /d/ y /edit).
2. En Extensiones → Apps Script copiar google-apps-script/Code.gs y configurar el manifiesto de ejemplo si se necesita.
3. En Configuración del proyecto → Propiedades de secuencia de comandos agregar SHEET_ID, SECRET (valor aleatorio largo y privado) y RECIPIENT (tu correo autorizado para pruebas).
4. Ejecutar setup() desde el editor y autorizar Sheets. Autorizar MailApp cuando Google lo solicite.
5. Implementar → Nueva implementación → Aplicación web. Ejecutar como propietario. Si la política de la cuenta permite el acceso requerido por el servidor local, habilitar acceso al endpoint; las solicitudes de escritura se autentican por HMAC y caducidad. No hacer pública la hoja.
6. Copiar .env.example a .env y completar APPS_SCRIPT_URL con la URL /exec y APPS_SCRIPT_SECRET con el mismo secreto privado. Nunca hacer commit de .env.
7. Reiniciar npm start. Abrir localhost:4173, realizar una compra demo y verificar las filas de Pedidos, Detalle_pedidos y Notificaciones y el correo recibido.
8. MailApp está sujeto a cuotas de Google y filtros antispam. Un correo aceptado por MailApp no garantiza su llegada. Los pedidos locales se conservan si la conexión falla.

## Pruebas manuales sugeridas
- Buscar Nike; abrir un producto; comprobar selección obligatoria de talla.
- Añadir a bolsa; modificar cantidad; aplicar cupón; verificar totales.
- Acceder con alias ficticio; continuar al checkout.
- Elegir tarjeta de 15 dígitos; verificar modal de error y conservación de bolsa.
- Seleccionar 16 dígitos, pago aprobado; comprobar recibo PDF y bandeja demo.
- Probar rechazo, pendiente y fallo de correo.
- Revisar foco, teclado, contraste, móvil y escritorio.
- Ejecutar npm run check para validar sintaxis. No se han ejecutado pruebas de navegador ni auditorías de accesibilidad en esta entrega.

## Límites y pendientes
Esta versión no equivale al alcance completo del prompt maestro. Pendientes: registro/inicio de sesión real con Google Sheets y contraseñas de demo, sincronización integral de catálogo/usuarios/carritos, integración Google verificada, separación de cuentas, migración a TypeScript/Vite/Tailwind, fotografías comerciales autorizadas, pruebas automatizadas y auditoría WCAG. La integración local solo guarda pedidos aprobados y notificaciones de correo. El frontend público es un demo autónomo.
