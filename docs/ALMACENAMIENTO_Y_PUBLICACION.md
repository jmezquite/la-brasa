# Almacenamiento y publicación

## Respuesta corta

**Sí se puede publicar en GitHub Pages y compartir el enlace.** El sitio actual es estático y sus rutas son relativas, por lo que es compatible con un sitio de proyecto como `https://usuario.github.io/repositorio/`.

**GitHub Pages no proporciona una base de datos para este sistema.** Publica HTML, CSS y JavaScript; no ejecuta una API ni guarda las ventas en el repositorio. El almacenamiento actual se realiza en el navegador de cada visitante.

## Opciones para guardar información

| Opción | Comparte datos | Ventajas | Limitaciones | Recomendación |
|---|---|---|---|---|
| `localStorage` + respaldo JSON (actual) | No | Sin servidor, sin costo, sencillo, sobrevive recargas | Un navegador por dispositivo; puede borrarse; sin usuarios ni sincronización | Prueba piloto en una sola computadora |
| IndexedDB | No | Más capacidad y mejor estructura local | Misma falta de sincronización; mayor complejidad | Si se necesita funcionamiento sin conexión más sólido |
| Archivo JSON manual | Solo al trasladar respaldos | Respaldo portátil y legible | Restaurar sustituye datos; no combina cambios simultáneos | Complemento de respaldo, no base compartida |
| Supabase (PostgreSQL) | Sí | Base relacional, API, autenticación y reglas de acceso | Requiere configurar seguridad, cuentas y conexión | Recomendado para crecer con usuarios y sucursales |
| Firebase | Sí | Sincronización en tiempo real y autenticación | Modelo y costos deben revisarse; seguridad obligatoria | Alternativa para uso móvil y actualizaciones en vivo |
| Backend propio + PostgreSQL | Sí | Control completo de reglas, auditoría y despliegue | Mayor desarrollo y mantenimiento | Cuando el negocio requiera una solución más robusta |

No se recomienda escribir directamente en el repositorio de GitHub desde el navegador: requeriría exponer credenciales o añadir un servicio intermediario. Tampoco se deben colocar claves secretas en JavaScript publicado en Pages.

## Alcance del almacenamiento actual

- Clave utilizada: `la-brasa:v2`.
- Guarda catálogo, precios actuales, ventas propias y consecutivo interno.
- Los datos pertenecen al origen (`protocolo + dominio + puerto`) y al perfil del navegador.
- Cambiar de `localhost` a GitHub Pages, de dominio o de navegador crea un almacenamiento distinto.
- Borrar datos del navegador, usar modo privado o cambiar de dispositivo puede hacer que la información no esté disponible.
- El botón **Mis datos → Descargar respaldo JSON** permite conservar una copia.
- La restauración valida estructura, identificadores, productos y totales antes de sustituir los datos.

## Publicar en GitHub

El repositorio local ya existe. Para crear el repositorio remoto se necesita una cuenta y autenticación del propietario.

1. Crear un repositorio vacío en GitHub, sin README, por ejemplo `la-brasa`.
2. Desde esta carpeta, sustituir `USUARIO` por el usuario real:

```bash
git remote add origin https://github.com/USUARIO/la-brasa.git
git push -u origin main
```

3. En GitHub, abrir **Settings → Pages**.
4. En **Build and deployment**, elegir **Deploy from a branch**.
5. Seleccionar rama **main**, carpeta **/(root)** y guardar.
6. Esperar la publicación y abrir `https://USUARIO.github.io/la-brasa/`.

El archivo `.nojekyll` evita el procesamiento innecesario de Jekyll. No se necesita compilar ni instalar dependencias. Bootstrap, jQuery, iconos y fuentes se cargan desde CDN, por lo que se requiere internet para la presentación completa.

## Antes de usarlo como sistema compartido

- Incorporar autenticación y roles.
- Configurar reglas de seguridad en la base de datos; nunca dejar escritura pública.
- Definir respaldos automáticos, auditoría y manejo de cancelaciones.
- Probar concurrencia para evitar folios duplicados.
- Mantener el precio histórico en cada partida de venta.
- Definir zona horaria, impuestos y criterios de corte de caja.

## Referencias

- [GitHub Docs: What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [GitHub Docs: Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [MDN: Window.localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
