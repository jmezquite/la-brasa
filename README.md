# La Brasa · Administración de ventas

Aplicación web para registrar productos y ventas de una pollería, con reportes por día, semana y mes. Utiliza Supabase Auth y PostgreSQL para compartir información entre usuarios autorizados. Permite descargar respaldos JSON y mostrar u ocultar ejemplos simulados.

## Tecnologías

- HTML5 semántico.
- Bootstrap 5.3 y Bootstrap Icons.
- jQuery 3.7 y JavaScript sin transpilación.
- CSS propio y SVG para las gráficas, sin librerías adicionales.
- Supabase JS 2, Auth, PostgreSQL y Row Level Security.
- Google Fonts (DM Sans y Manrope), con fuentes del sistema como alternativa.

Bootstrap, jQuery, los iconos y las fuentes se cargan desde CDN, por lo que se necesita conexión a internet para la presentación completa.

## Ejecutar

No requiere compilación. Desde esta carpeta:

```bash
npm install
npm start
```

Abrir [http://localhost:8080](http://localhost:8080) e iniciar sesión con un usuario autorizado. Para desarrollo de base de datos se utiliza Supabase CLI contra el proyecto alojado, sin Docker.

## Funcionalidad actual

- Registro de productos, precio actual y estado activo/inactivo.
- Captura de ventas con varios productos, cantidades y precio editable por operación.
- Conservación del precio histórico aunque el catálogo cambie.
- Autenticación con correo/contraseña y autorización por membresía del negocio.
- Persistencia compartida en Supabase y descarga de respaldo JSON.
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
│       ├── config.js          # URL y clave pública de Supabase
│       ├── supabase-store.js  # Autenticación y persistencia compartida
│       ├── storage.js         # Implementación local histórica, no cargada
│       └── app.js             # Captura, cálculos, filtros y gráficas
├── supabase/                  # Configuración y migraciones versionadas
└── docs/
    ├── BITACORA.md            # Historial de decisiones y cambios
    ├── REGLAS_NEGOCIO.md      # Reglas propuestas y pendientes
    └── PALETAS.md             # Opciones de identidad visual
```

## Datos y alcance

Los ejemplos viven en `assets/js/data.js` y se activan manualmente. Los productos y ventas propios se guardan en Supabase mediante `assets/js/supabase-store.js`. Los importes están expresados en MXN. La clave publishable es pública por diseño; nunca se incluyen claves secretas. La restauración masiva está desactivada temporalmente para evitar sobrescribir datos compartidos. No hay inventario ni corte de caja. Descarga respaldos periódicos desde **Mis datos**.

## Documentación

- [Bitácora de desarrollo](docs/BITACORA.md)
- [Reglas de negocio](docs/REGLAS_NEGOCIO.md)
- [Paletas de colores](docs/PALETAS.md)
- [Almacenamiento y publicación en GitHub Pages](docs/ALMACENAMIENTO_Y_PUBLICACION.md)
- [Integración y seguridad de Supabase](docs/SUPABASE.md)
- **[Nota de reanudación y estado actual](docs/REANUDACION.md)**
