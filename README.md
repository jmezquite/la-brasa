# La Brasa · Administración de ventas

Aplicación web sencilla para registrar productos y ventas de una pollería, con reportes por día, semana y mes. Los datos propios se guardan en el navegador y pueden respaldarse en JSON. Los ejemplos simulados se pueden ocultar.

## Tecnologías

- HTML5 semántico.
- Bootstrap 5.3 y Bootstrap Icons.
- jQuery 3.7 y JavaScript sin transpilación.
- CSS propio y SVG para las gráficas, sin librerías adicionales.
- Google Fonts (DM Sans y Manrope), con fuentes del sistema como alternativa.

Bootstrap, jQuery, los iconos y las fuentes se cargan desde CDN, por lo que se necesita conexión a internet para la presentación completa.

## Ejecutar

No requiere instalación ni compilación. Desde esta carpeta:

```bash
python3 -m http.server 8080
```

Abrir [http://localhost:8080](http://localhost:8080). También es posible abrir `index.html` directamente en un navegador moderno.

## Funcionalidad actual

- Registro de productos, precio actual y estado activo/inactivo.
- Captura de ventas con varios productos, cantidades y precio editable por operación.
- Conservación del precio histórico aunque el catálogo cambie.
- Persistencia en `localStorage`, respaldo y restauración JSON.
- Resumen de ingresos, ventas, venta promedio y unidades vendidas.
- Comparación con el día, semana o mes anterior.
- Gráfica de ingresos y distribución por método de pago.
- Productos con mayores ingresos y hora pico.
- Tabla con búsqueda por venta/referencia y filtro por método de pago.
- Detalle de productos por venta.
- Exportación a CSV de las ventas filtradas, con importes en MXN.
- Diseño adaptable a escritorio, tableta y móvil.

## Estructura

```text
.
├── index.html                 # Estructura del dashboard
├── assets/
│   ├── css/styles.css         # Tema visual y diseño adaptable
│   └── js/
│       ├── data.js            # Datos simulados y fecha de referencia
│       ├── storage.js         # Persistencia local y validación de respaldos
│       └── app.js             # Captura, cálculos, filtros y gráficas
└── docs/
    ├── BITACORA.md            # Historial de decisiones y cambios
    ├── REGLAS_NEGOCIO.md      # Reglas propuestas y pendientes
    └── PALETAS.md             # Opciones de identidad visual
```

## Datos y alcance

Los ejemplos viven en `assets/js/data.js`. Los productos y ventas propios se guardan en `localStorage` mediante `assets/js/storage.js`. Al registrar la primera venta se ocultan los ejemplos y el reporte utiliza la fecha actual. Los importes están expresados en MXN. No hay backend, autenticación, inventario, caja ni sincronización entre dispositivos. Descarga respaldos periódicos desde **Mis datos**.

## Documentación

- [Bitácora de desarrollo](docs/BITACORA.md)
- [Reglas de negocio](docs/REGLAS_NEGOCIO.md)
- [Paletas de colores](docs/PALETAS.md)
- [Almacenamiento y publicación en GitHub Pages](docs/ALMACENAMIENTO_Y_PUBLICACION.md)
