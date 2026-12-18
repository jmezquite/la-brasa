# Bitácora de desarrollo

## 2026-12-17 · Inicio del proyecto y dashboard demostrativo

### Objetivo

Crear una base sencilla para administrar las ventas de una pollería, comenzando por la consulta de ventas simuladas. Se eligió un sitio estático para validar primero la información y la experiencia, sin comprometer todavía una arquitectura más robusta.

### Decisiones

- Inicializar un repositorio Git en la rama `main`.
- Utilizar HTML5, Bootstrap, jQuery y JavaScript, sin proceso de compilación.
- Mantener los datos simulados separados de la lógica de presentación.
- Adoptar provisionalmente la paleta **Brasa**; documentar también **Mercado** y **Carbón**.
- Expresar importes en MXN y utilizar español de México en la interfaz.
- Usar el 17 de diciembre de 2026 como fecha comercial fija de demostración.
- Dibujar las gráficas con SVG para evitar añadir otra dependencia.

### Implementado

- Dashboard adaptable con resumen de ingresos, tickets, ticket promedio y unidades.
- Vistas de día, semana y mes con comparación contra el periodo anterior.
- Gráfica de ingresos, distribución por método de pago y productos más vendidos.
- Identificación de la hora con mayores ingresos.
- Detalle de operaciones con búsqueda, filtro por pago y ventana de detalle por ticket.
- Exportación de las ventas actualmente filtradas a CSV.
- Estado vacío para filtros sin resultados.
- Documentación de alcance, ejecución, reglas de negocio y alternativas visuales.

### Limitaciones conocidas

- Los datos son simulados y se reinician al recargar; no existe persistencia.
- No hay captura de ventas, autenticación, control de caja ni inventario.
- Las dependencias CDN requieren conexión a internet.
- La semana y el mes representan datos transcurridos hasta la fecha de corte, no proyecciones.
- Las cifras y los porcentajes de comparación dependen del conjunto ficticio incluido.

### Siguientes pasos sugeridos

- Validar con el usuario la paleta, el catálogo y las reglas de negocio.
- Decidir si el siguiente incremento será captura de ventas o mejoras del reporte.
- Definir persistencia y respaldo antes de utilizar información real.

### Validación realizada

- Sintaxis de `data.js` y `app.js` comprobada con Node.js.
- Prueba en Google Chrome mediante Playwright: cambio de día/semana/mes, filtros, estado vacío, detalle de ticket y exportación CSV.
- Verificación de que cada total simulado coincide con la suma de sus productos.
- Revisión visual y de desbordamiento en 1440, 1024, 768, 390 y 320 píxeles.
- En móvil, las operaciones se transforman en tarjetas para evitar desplazamiento horizontal.
- El ranking de productos se ordena por ingresos para destacar su aportación a las ventas.
- Playwright se utilizó solo como herramienta temporal de prueba; no es una dependencia del proyecto.

---

## 2026-12-17 · Registro de ventas, catálogo y persistencia local

### Objetivo

Adaptar el sistema a un local que no imprime tickets y permitir capturar operaciones y productos con precios variables.

### Implementado

- Catálogo para agregar productos, editar nombre/precio y activar o desactivar.
- Captura de ventas con fecha, hora, referencia opcional, método de pago y varios productos.
- Precio unitario editable por operación; cada partida conserva su precio histórico.
- Folio interno `V-0001`, sin presentarlo como ticket impreso o fiscal.
- Persistencia local mediante `LaBrasaStore`, separada de la interfaz.
- Respaldo y restauración JSON con validación de estructura, referencias y totales.
- Datos de ejemplo opcionales; se ocultan al registrar la primera venta.
- Reportes con fecha actual para los datos propios y centavos en los importes.
- Operaciones adaptadas a tarjetas en móvil y accesos al catálogo y captura en la navegación.
- Preparación para GitHub Pages con `.nojekyll` y documentación de publicación.

### Validación

- Creación de producto a $220.50, venta de dos unidades por $441.00 y persistencia después de recargar.
- Cambio de precio actual a $250.00 sin alterar la venta anterior.
- Nueva venta con precio individual de $245.75 y total acumulado correcto de $686.75.
- Descarga de respaldo JSON y comprobación de ausencia de errores JavaScript.
- Restauración confirmada mediante un diálogo propio, recuperación de ventas y consecutivo siguiente `V-0002`.
- Rechazo de un respaldo con total alterado sin sustituir los datos existentes.
- Simulación de publicación bajo `/la-brasa/`, equivalente a una ruta de proyecto en GitHub Pages.
- Revisión móvil de captura y catálogo; selector de archivos separado del diálogo para evitar capas residuales de Bootstrap.

### Límites

- La información no se sincroniza entre dispositivos ni usuarios.
- El almacenamiento depende del navegador y puede borrarse; los respaldos son responsabilidad del usuario.
- No existen todavía usuarios, cancelaciones, impuestos, corte de caja ni inventario.

---

## 2026-12-18 · Preparación de Supabase

### Implementado localmente

- CLI de Supabase vinculado al proyecto `phvffkxeubcqkgtgehnk`, sin Docker.
- Plugin de Supabase instalado; requiere reiniciar las herramientas del agente para cargarlo.
- Cliente JavaScript y configuración pública añadidos.
- Migración inicial para negocio, miembros, productos, ventas y partidas.
- Funciones transaccionales para inicialización y registro de ventas.
- RLS, roles, restricciones de integridad y numeración concurrente propuestos.
- Inicio/cierre de sesión y adaptación de catálogo/ventas a operaciones asíncronas.
- Respaldo JSON conservado; restauración masiva desactivada temporalmente.

### Validación

- Auth health responde HTTP 200.
- No se encontraron tablas en `public` mediante consulta SQL de solo lectura.
- Credenciales inválidas son rechazadas y el dashboard no se muestra sin sesión.
- Sintaxis JavaScript y auditoría npm sin errores.
- Config diff reducido a las URLs del sitio; otras diferencias remotas se conservaron.

### Aplicación remota

- Migración inicial aplicada después de corregir la normalización inmutable de nombres con `unaccent`.
- Cinco tablas creadas con RLS y URLs Auth configuradas.
- Primer usuario, negocio y tres productos creados desde la aplicación.
- La primera captura detectó políticas `INSERT` faltantes; la transacción revirtió la operación sin dejar ventas incompletas.
- Migración `20261218175227_allow_members_to_register_sales` aplicada para permitir captura por miembros y avance controlado del folio.
- Usuario confirmó el funcionamiento; consulta de solo lectura verificó tres ventas completas con sus partidas y tres productos.

---

## 2026-12-18 · Pausa para evaluación del cliente

### Estado

- Aplicación conectada a Supabase y publicada en GitHub Pages.
- Cuenta `empleado1@brasas.mx` creada para evaluación con rol `cashier`.
- Se identificó y explicó la creación automática de un negocio vacío al entrar sin membresía.
- Se proporcionó SQL para asignar el usuario al negocio original y retirar únicamente el negocio vacío.
- Los datos originales permanecieron intactos; no se borraron productos ni ventas.
- Se verificó el diseño del login público en Chrome sin recursos fallidos; se documentó el posible efecto del caché.
- El cliente probará la aplicación y posteriormente proporcionará el formato de reporte requerido.

### Decisión

Pausar el desarrollo sin realizar más cambios funcionales. Al retomar, priorizar los comentarios del cliente y el formato de reporte antes de ampliar el alcance.

### Documentación

Se creó `docs/REANUDACION.md` con estado, usuarios, incidencias, limitaciones, comandos y reglas para futuras migraciones.

---

## Plantilla para nuevas entradas

```md
## AAAA-MM-DD · Nombre del cambio

### Objetivo
### Cambios realizados
### Decisiones
### Validación
### Pendientes
```
