# Historias de Usuario — Mi Setlist (MVP)

## Sprint 1: Búsqueda, Playlists y Persistencia Base

### HU-1: Buscar canciones en el catálogo de iTunes
> "Como usuario, quiero buscar canciones por artista o título mediante un botón, para encontrar música real sin exceder el límite de la API."
- **Criterios de aceptación:**
  - Veo un formulario con campo de texto y botón de búsqueda (nunca busca al teclear).
  - Mientras consulta la API, veo un indicador de carga visible.
  - Al obtener resultados, cada tarjeta muestra carátula (`artworkUrl100`), título (`trackName`), artista (`artistName`), género y duración formateada (`mm:ss`).
  - Si la búsqueda no arroja resultados (ej. `"zzzzz"`), veo un mensaje amigable de estado vacío.
  - Si ocurre un error de red o límite 403, veo una alerta clara sin que la app se rompa.

### HU-2: Crear playlists personalizadas
> "Como usuario, quiero crear una playlist con el nombre que yo elija, para organizar mis canciones en colecciones propias."
- **Criterios de aceptación:**
  - Veo un formulario donde puedo escribir el nombre de una nueva playlist.
  - Al confirmar, la nueva playlist aparece de inmediato en mi lista de playlists.
  - Si intento crear una playlist sin nombre, veo un aviso y no se crea ninguna.
  - Puedo crear varias playlists y todas se ven en la lista al mismo tiempo.

### HU-3: Agregar canciones a una playlist y ver su contenido
> "Como usuario, quiero agregar canciones desde los resultados de búsqueda a mi playlist activa y ver sus detalles, para armar mi setlist."
- **Criterios de aceptación:**
  - Cada resultado de búsqueda tiene un botón para agregarlo a la playlist seleccionada.
  - No se permiten canciones duplicadas (`trackId`) dentro de la misma playlist.
  - Al seleccionar una playlist, veo su lista de canciones con carátula, artista, duración y la fecha en que fue agregada.
  - Veo la duración total acumulada de la playlist en formato legible (ej. `12 min` o `1 h 15 min`).

### HU-4: Persistir playlists y restaurar al recargar
> "Como usuario, quiero que mis playlists y canciones se guarden automáticamente en el navegador, para no perder mi trabajo al recargar la página."
- **Criterios de aceptación:**
  - Al crear playlists o agregar canciones, el estado se guarda automáticamente en `localStorage`.
  - Al recargar la página (`F5`), todas las playlists, canciones y sus fechas rehidratadas (`new Date()`) se restauran intactas.
  - Si los datos guardados están corruptos, la aplicación atrapa el error con `try/catch`, muestra un aviso con opción de reiniciar y nunca deja la pantalla rota.

---

## Sprint 2: Gestión Avanzada, Estadísticas y Retos Propios

### HU-5: Quitar canciones y eliminar playlists con modal de confirmación
> "Como usuario, quiero confirmar antes de quitar una canción o borrar una playlist, para evitar pérdidas accidentales."
- **Criterios de aceptación:**
  - Al pulsar eliminar en una canción o playlist, se abre un modal propio (sin `confirm()` nativo).
  - Si cancelo o hago clic fuera del modal, no se borra nada.
  - Si confirmo, el elemento se elimina de forma inmutable y se actualiza `localStorage`.

### HU-6: Ver estadísticas musicales de la playlist
> "Como usuario, quiero ver el total de canciones, duración acumulada, género más frecuente y artista más repetido de mi playlist."
- **Criterios de aceptación:**
  - Un panel de estadísticas calcula dinámicamente mediante funciones puras la cantidad de pistas, duración total, género principal y artista top.

### HU-7: Ordenar canciones dentro de la playlist
> "Como usuario, quiero ordenar las canciones de mi playlist por fecha de agregado o alfabéticamente, para revisar mi setlist."
- **Criterios de aceptación:**
  - Selector para ordenar por más recientes, más antiguas o alfabético (`A-Z`) clonando el array con `[...canciones]` antes de `.sort()`.

  ### HU-8 (HU Propia 1): Marcar canciones favoritas y filtrar por favoritas
> "Como usuario, quiero marcar canciones favoritas dentro de mi playlist y activar un filtro de 'Solo favoritas', para encontrar rápido los temas que más me gustan."
- **Criterios de aceptación:**
  - Cada canción dentro de la playlist muestra un botón de estrella (`☆` / `⭐`) que alterna su estado `favorita` de forma inmutable y se persiste en `localStorage`.
  - Un botón/checkbox de filtro permite ver únicamente las canciones favoritas de la playlist activa, combinándose con el ordenamiento.

### HU-9 (HU Propia 2): Exportar Setlist formateado para WhatsApp
> "Como usuario, quiero copiar el setlist completo de mi playlist en texto formateado, para compartirlo fácilmente por WhatsApp."
- **Criterios de aceptación:**
  - Un botón **"Copiar para WhatsApp"** genera un texto limpio con el nombre de la playlist, lista numerada de canciones (título, artista, duración) y duración total acumulada.
  - Copia el texto al portapapeles y muestra un aviso visual de confirmación.