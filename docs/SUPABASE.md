# Integración con Supabase

## Proyecto

- Nombre: `la-brasa`.
- Referencia: `phvffkxeubcqkgtgehnk`.
- Región: Canadá Central.
- Alojamiento web: GitHub Pages.
- Cliente: `@supabase/supabase-js` 2 mediante CDN UMD.

## Arquitectura

`assets/js/supabase-store.js` concentra autenticación y acceso a datos. `assets/js/app.js` conserva la presentación y los cálculos del reporte. `assets/js/storage.js` queda como referencia de la versión local anterior, pero ya no se carga en la página.

La clave **publishable** es pública por diseño. No se utiliza `service_role`, `secret`, contraseña de PostgreSQL ni JWKS en el navegador. La autorización depende de Supabase Auth y RLS.

## Esquema propuesto

- `businesses`: nombre, moneda y siguiente folio interno.
- `business_members`: relación usuario/negocio y rol `admin` o `cashier`.
- `products`: nombre único por negocio, precio actual y disponibilidad.
- `sales`: fecha, referencia, método de pago, total y usuario que registró.
- `sale_items`: nombre y precio histórico, cantidad y subtotal.

`register_sale` guarda cabecera y partidas en una sola transacción. El contador del negocio se incrementa con bloqueo de fila para evitar folios duplicados. Los cambios de precio no modifican partidas anteriores.

## Seguridad

- RLS habilitado en todas las tablas del negocio.
- Los usuarios anónimos no tienen políticas de lectura ni escritura.
- Los miembros pueden leer datos de su negocio y registrar ventas mediante `register_sale`.
- Las políticas `INSERT` de ventas y partidas comprueban membresía; no existen políticas `UPDATE` o `DELETE` para el historial.
- Solo administradores pueden crear o modificar productos.
- Las funciones de membresía usan `security definer` con `search_path` vacío para evitar recursión RLS.
- No se permite cambiar el negocio de productos, ventas o partidas.
- La inicialización crea un negocio y asigna como administrador al usuario autenticado que todavía no tiene membresía.

## Configuración Auth

`supabase/config.jsonc` conserva los ajustes remotos existentes. Solo se proponen:

- `site_url`: `https://jmezquite.github.io/la-brasa/`.
- URLs permitidas: GitHub Pages, `localhost:8080` y `127.0.0.1:8080`.
- Confirmación de correo y MFA permanecen como estaban en el proyecto.

## Aplicación

Las migraciones y la configuración Auth ya fueron aplicadas con aprobación del usuario. Para futuras modificaciones, revisar y solicitar autorización antes de ejecutar:

```bash
npx supabase db push --yes --remote --dry-run
npx supabase db push --yes --remote
npx supabase config push --yes
```

No se ejecuta `db pull` porque la consulta de solo lectura no encontró tablas en `public` y no existe historial de migraciones remoto. No se utiliza Docker.

## Primer acceso

Crear un usuario en **Authentication → Users → Add user → Create new user**, con **Auto Confirm User** activado. Al iniciar sesión por primera vez, la aplicación crea el negocio `La Brasa` y asigna el rol de administrador.

La aplicación no ofrece registro público de usuarios. Para agregar otro usuario se debe crear en Auth y asignar su UUID al negocio mediante un proceso administrativo posterior.

**Limitación conocida:** actualmente un usuario autenticado sin membresía puede inicializar un negocio nuevo. Además, si pertenece a varios negocios, la aplicación toma una sola membresía sin ofrecer selector. Está documentado en `docs/REANUDACION.md` para corregirlo en una etapa posterior.

## Ejecutar

```bash
npm install
npm start
```

Abrir `http://localhost:8080`. Las herramientas npm solo se necesitan para desarrollo; GitHub Pages sigue publicando archivos estáticos.
