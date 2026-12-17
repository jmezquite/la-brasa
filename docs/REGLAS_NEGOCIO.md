# Reglas de negocio

Documento de trabajo. Las reglas marcadas como **propuestas** no representan decisiones definitivas del negocio. El prototipo actual solo consulta datos simulados.

## 1. Alcance inicial

- El objetivo es conocer cuánto se vende y qué productos se venden.
- La primera versión es un tablero de consulta; no registra ventas ni modifica datos.
- Se contempla una sola sucursal: **Sucursal Centro**.
- La moneda inicial es el peso mexicano (**MXN**).
- Los reportes disponibles son día, semana y mes.
- Toda la información mostrada actualmente es ficticia y no debe usarse para contabilidad o toma de decisiones reales.

## 2. Definiciones propuestas

| Concepto | Definición propuesta |
|---|---|
| Venta | Operación cobrada y completada, identificada por un ticket único. |
| Ingresos | Suma de los totales de ventas completadas del periodo. |
| Ticket | Cada operación de venta, no cada producto. |
| Ticket promedio | Ingresos / número de tickets. Si no hay tickets, es cero. |
| Unidades vendidas | Suma de las cantidades de todos los productos vendidos. |
| Producto más vendido | Se ordena por ingresos generados; las unidades sirven como referencia adicional. |
| Hora pico | Hora con mayores ingresos dentro del periodo seleccionado. |

## 3. Periodos y comparaciones

- **Día:** desde las 00:00 hasta las 23:59 de la fecha comercial seleccionada.
- **Semana:** de lunes a domingo; la vista incluye los días transcurridos hasta la fecha de corte.
- **Mes:** del día 1 al último día del mes; la vista incluye los días transcurridos hasta la fecha de corte.
- El periodo anterior tiene la misma duración y termina justo antes del inicio del periodo actual.
- Las comparaciones porcentuales se calculan como `(actual - anterior) / anterior × 100`.
- Si el valor anterior es cero y el actual es positivo, se muestra «Nuevo»; si ambos son cero, se muestra «Sin cambio».
- En el prototipo se utiliza una fecha fija para mantener los ejemplos reproducibles. Una versión conectada a datos reales deberá definir la zona horaria y el horario de corte.

## 4. Ventas y pagos propuestos

- Estados posibles futuros: `pendiente`, `completada`, `cancelada` y `devuelta`.
- Solo las ventas `completada` suman en los reportes.
- Métodos iniciales: efectivo, tarjeta y transferencia.
- Una venta puede contener uno o varios productos y cantidades.
- El total de una venta debe ser igual a la suma de sus partidas, incluyendo descuentos e impuestos cuando apliquen.
- No se permite eliminar físicamente una venta confirmada; las cancelaciones deben conservar motivo, fecha y usuario.
- El folio del ticket debe ser único por sucursal.

## 5. Catálogo inicial de demostración

- Pollo entero.
- Medio pollo.
- Cuarto de pollo.
- Papas a la francesa.
- Arroz.
- Ensalada.
- Tortillas.
- Salsa.
- Refresco.

Los nombres, presentaciones, precios, combos y unidades de medida deben validarse con el negocio antes de registrar operaciones reales.

## 6. Decisiones pendientes

1. ¿Los precios incluyen IVA? ¿Se requiere desglose fiscal o facturación?
2. ¿Cómo se manejarán descuentos, promociones, cortesías y combos?
3. ¿Se permitirán pagos mixtos, por ejemplo efectivo y tarjeta en el mismo ticket?
4. ¿Qué roles existirán: administrador, cajero, encargado o repartidor?
5. ¿Habrá ventas para llevar, consumo local y entrega a domicilio?
6. ¿Las ventas a domicilio tendrán costo de envío y estados de entrega?
7. ¿Se requiere control de caja: apertura, retiros, corte y diferencias?
8. ¿Se controlará inventario de pollos, acompañamientos y insumos?
9. ¿Qué sucede con devoluciones parciales y cancelaciones posteriores al corte?
10. ¿Se necesitarán varias sucursales y consolidación de reportes?
11. ¿Cuál será el horario de atención y la zona horaria oficial?
12. ¿Qué datos del cliente son necesarios y cómo se protegerán?

## 7. Posible siguiente etapa

1. Confirmar catálogo, precios y reglas de cobro.
2. Diseñar captura de una nueva venta y cálculo del total.
3. Guardar localmente las operaciones como ejercicio, dejando claro que no sustituye un backend.
4. Incorporar corte de caja y control de usuarios solo cuando exista persistencia segura.
5. Evaluar una API y base de datos cuando se necesiten datos reales, varios dispositivos o varias sucursales.
