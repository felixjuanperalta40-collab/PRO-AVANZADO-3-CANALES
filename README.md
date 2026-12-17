# TV ECUADOR PRO — versión avanzada

## Funciones
- Catálogo y búsqueda local de canales.
- Varias fuentes por canal.
- Reproductor HLS integrado mediante hls.js.
- Reintento manual y cambio automático a la siguiente fuente ante errores HLS detectados.
- Importación M3U agrupando entradas con el mismo nombre en varias fuentes.
- Agregar y eliminar canales y guardar datos localmente.
- Favoritos y categorías.

## Importante
Los canales de muestra son fichas vacías: no contienen direcciones de emisión. Debes agregar URLs M3U8/MP4 de transmisiones autorizadas o importar una lista M3U que tengas permiso de usar. La aplicación no rastrea internet ni obtiene señales de canales protegidos. La disponibilidad puede depender de CORS, del servidor de origen y de las restricciones del proveedor. En algunos navegadores, los errores de reproducción no se pueden detectar inmediatamente.

## Publicar en GitHub Pages desde Android
1. Crea un repositorio público `tv-ecuador-pro`.
2. Sube `index.html`, `styles.css`, `app.js`, `README.md` y la carpeta `assets` directamente a la raíz.
3. En Settings > Pages selecciona Deploy from a branch, rama `main`, carpeta `/ (root)`, y guarda.
4. Espera la publicación de GitHub Pages.

La administración se guarda en el almacenamiento local del navegador, no se sincroniza entre dispositivos y no tiene autenticación. Para administración segura multiusuario se necesita un backend.
