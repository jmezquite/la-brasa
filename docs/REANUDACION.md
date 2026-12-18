# Nota de reanudación · La Brasa

Actualizado: **18 de diciembre de 2026**.

## Estado actual

La aplicación está funcionando y publicada para evaluación del cliente. Se pausa el desarrollo hasta recibir sus comentarios y el formato de reporte que necesita.

- Sitio público: https://jmezquite.github.io/la-brasa/
- Repositorio: https://github.com/jmezquite/la-brasa
- Rama: `main`.
- Commit de la integración Supabase: `4a30738`.
- Proyecto Supabase: `la-brasa`.
- Project ref: `phvffkxeubcqkgtgehnk`.
- Región: Canadá Central.
- No se utiliza Docker.

## Funcionalidad disponible

- Inicio/cierre de sesión con correo y contraseña.
- Catálogo de productos con nombre, precio actual y estado activo/inactivo.
- Cambio de precios sin alterar ventas anteriores.
- Captura de ventas con varios productos, cantidades y precio editable por operación.
- Fecha, hora, referencia opcional y método de pago.
- Folio interno `V-0001`, etc.; no es ticket impreso ni fiscal.
- Reportes por día, semana y mes, con comparación contra el periodo anterior.
- Gráficas, métodos de pago, productos con mayores ingresos y hora pico.
- Búsqueda, filtros, detalle de venta y exportación CSV.
- Descarga de respaldo JSON.
- Ejemplos simulados opcionales.
- Diseño adaptable a escritorio y móvil.

## Datos y usuarios

Al momento de pausar se verificaron en el negocio original:

- 3 productos: Pollo entero ($140), Medio pollo ($70) y Pescuesos ($10).
- 3 ventas completas, con sus partidas y folios V-0001 a V-0003.
- Negocio original: `db825ae7-7c1e-4ac6-81b0-88fa357b3e04`.
- Usuario administrador: UUID `6e435fa0-1ec3-4f4d-bf14-24e3b70b6457`.
- Cuenta de prueba del cliente: `empleado1@brasas.mx`.
- UUID del cliente: `0fd38cd4-e05a-423e-b553-975342923f5f`.
- Rol del cliente en el negocio original: `cashier`.

No se documentan contraseñas, tokens ni claves secretas. Las credenciales deben permanecer en el administrador de contraseñas del propietario.

## Incidencia resuelta con el cliente

Al crear el usuario del cliente y entrar sin asignarlo primero, la aplicación creó automáticamente un negocio vacío. Después se agregó manualmente al negocio original como cajero, pero el usuario quedó con dos membresías y la aplicación seleccionaba el negocio vacío mediante `.limit(1)`.

Se indicó eliminar la membresía del negocio vacío y después ese negocio vacío. La consulta de solo lectura confirmó que el negocio original conservaba sus 3 productos y 3 ventas. El usuario decidió continuar así durante la evaluación.

**Al retomar:** verificar el estado real antes de hacer cambios; no asumir que el negocio vacío sigue existiendo.

## Problemas conocidos y mejoras pendientes

1. Un usuario sin membresía crea automáticamente un negocio. Se recomienda sustituirlo por un mensaje de asignación pendiente o una inicialización explícita.
2. Un usuario con varias membresías no puede elegir negocio; la aplicación toma una sola fila sin selector.
3. No existe interfaz para invitar usuarios o asignar membresías.
4. No se pueden cancelar ni editar ventas desde la interfaz; las políticas actuales no permiten actualizarlas o borrarlas.
5. La restauración masiva JSON está desactivada para no sobrescribir datos compartidos.
6. La carga de ventas está limitada a 1000 registros por consulta; se necesitará paginación o consultas agregadas al crecer.
7. No hay inventario, corte de caja, impuestos, descuentos, pagos mixtos ni entregas.
8. La zona horaria depende del dispositivo; debe definirse una oficial para reportes compartidos.
9. El formato de reporte del cliente está pendiente y será la prioridad de la siguiente etapa.
10. GitHub Pages usa caché; si una actualización no se refleja, probar recarga forzada o ventana privada.

## Cómo ejecutar al regresar

```bash
cd "/Volumes/ADATA HD720/Desarrollo/Cline"
npm install
npm start
```

Abrir http://localhost:8080 e iniciar sesión con un usuario autorizado.

Si el servidor anterior sigue activo y el puerto está ocupado, revisar el proceso antes de iniciar otro. La aplicación requiere internet para CDN y Supabase.

## Cómo revisar Supabase sin modificar datos

```bash
npx supabase login
npx supabase link --project-ref phvffkxeubcqkgtgehnk
npx supabase migration list --remote
npx supabase db query --remote --read-only "select tablename from pg_catalog.pg_tables where schemaname = 'public' order by tablename;"
```

La autenticación del CLI puede caducar; iniciar sesión personalmente si se solicita. No compartir tokens ni contraseñas por chat.

## Regla para futuras migraciones

- Explicar primero qué cambiará en lenguaje sencillo.
- Crear una migración con `npx supabase migration new <nombre>`.
- Revisar el SQL y guardar la migración en Git.
- Pedir autorización antes de tocar el proyecto alojado.
- Ejecutar `npx supabase db push --yes --remote --dry-run`.
- Después de aprobación, ejecutar `npx supabase db push --yes --remote`.
- Para Auth/configuración, revisar `npx supabase config diff` antes de `npx supabase config push --yes`.
- No usar claves `secret` o `service_role` en el navegador.

## Publicación

GitHub Pages publica desde `main`, carpeta raíz. Después de cambios verificados:

```bash
git add .
git commit -m "descripción del cambio"
git push origin main
```

Comprobar el build y el sitio antes de dar por terminado.

## Documentos relacionados

- `docs/BITACORA.md`: historial cronológico.
- `docs/REGLAS_NEGOCIO.md`: definiciones y decisiones pendientes.
- `docs/SUPABASE.md`: arquitectura, seguridad y migraciones.
- `docs/ALMACENAMIENTO_Y_PUBLICACION.md`: opciones de persistencia y hosting.
- `docs/PALETAS.md`: identidad visual.
