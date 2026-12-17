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

## Plantilla para nuevas entradas

```md
## AAAA-MM-DD · Nombre del cambio

### Objetivo
### Cambios realizados
### Decisiones
### Validación
### Pendientes
```
