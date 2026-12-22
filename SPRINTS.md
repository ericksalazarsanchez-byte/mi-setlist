# Planificación de Sprints — Mi Setlist

## Sprint 1 (Clase 18) — Meta: Buscar canciones reales en iTunes, crear playlists, agregar pistas y persistir todo al recargar.
- **HU-1:** Buscar canciones en el catálogo de iTunes (va primero porque provee los datos reales de canciones para el resto de la app).
- **HU-2:** Crear playlists personalizadas (estructura contenedora en el estado central).
- **HU-3:** Agregar canciones a una playlist y ver su contenido + duración total.
- **HU-4:** Persistir playlists en `localStorage` con `try/catch` y rehidratación de fechas.

## Sprint 2 (Clase 19) — Meta: Eliminar con modal propio, estadísticas, ordenamiento, auditoría con IA y 2 HUs propias.
- **Estado:** Plan confirmado y completado (auditoría sin hallazgos críticos pendientes).
- **HU-5:** Quitar canciones y eliminar playlists con modal de confirmación propio.
- **HU-6:** Panel de estadísticas (género más frecuente y artista más repetido).
- **HU-7:** Ordenamiento inmutable de canciones por fecha y alfabético.
- **HU-8 (Propia 1):** Marcar canciones favoritas y filtrar por "Solo favoritas".
- **HU-9 (Propia 2):** Exportación del setlist formateado para WhatsApp.

## Dependencias detectadas
- Para **HU-3** (agregar canciones) necesito antes **HU-1** (búsqueda en API) y **HU-2** (crear playlist), porque sin resultados de API ni playlist destino no hay qué asociar.
- Para **HU-6** y **HU-7** (estadísticas y orden) necesito antes **HU-3** y **HU-4** con datos persistidos.

## Mi reto técnico principal
- La historia que más me exige en el Sprint 1 es **HU-4 (Persistencia y rehidratación)** junto con **HU-1 (API de iTunes)**, porque debo asegurar que las fechas (`agregadaEl`) vuelvan a ser instancias válidas de `Date` tras `JSON.parse()` y controlar el límite de 20 peticiones/minuto (error 403) buscando únicamente mediante el evento `submit` del formulario.