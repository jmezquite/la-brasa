# La Brasa · Administración de ventas

Prototipo web para visualizar las ventas de una pollería. La primera versión se concentra en consultar ventas simuladas por día, semana y mes; todavía **no registra ventas reales ni persiste información**.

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

- Resumen de ingresos, tickets, ticket promedio y unidades vendidas.
- Comparación con el día, semana o mes anterior.
- Gráfica de ingresos y distribución por método de pago.
- Productos con mayores ingresos y hora pico.
- Tabla con búsqueda por ticket/cliente y filtro por método de pago.
- Detalle de productos por ticket.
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
│       └── app.js             # Cálculos, filtros, gráficas y exportación
└── docs/
    ├── BITACORA.md            # Historial de decisiones y cambios
    ├── REGLAS_NEGOCIO.md      # Reglas propuestas y pendientes
    └── PALETAS.md             # Opciones de identidad visual
```

## Datos y alcance

Los datos viven en `assets/js/data.js`. Se utiliza una fecha comercial fija de demostración para que el reporte sea reproducible. Los importes son ficticios y están expresados en pesos mexicanos (MXN). No hay backend, autenticación, inventario, caja, impuestos ni almacenamiento.

## Documentación

- [Bitácora de desarrollo](docs/BITACORA.md)
- [Reglas de negocio](docs/REGLAS_NEGOCIO.md)
- [Paletas de colores](docs/PALETAS.md)
