# Registro de Trabajo con IA — Mi Setlist

## [14/12/2026] Entrada 1: Descomposición del MVP en Historias de Usuario
- **Para qué:** Derivar las 8 historias de usuario del MVP cubriendo las 10 funcionalidades del proyecto sin salirme del contrato técnico.
- **Prompt enviado:**
  > [CONTEXTO] Stack vanilla JS con módulos ESM, estado central + render(), CRUD inmutable, localStorage con try/catch, iTunes Search API. [TAREA] Descompón las 10 funcionalidades del MVP de "Mi Setlist" en 8 historias de usuario para 2 sprints. [FORMATO] Historia ("Como... quiero... para...") + criterios de aceptación observables en pantalla. [RESTRICCIÓN] Nada fuera del MVP ni detalles de código en los criterios.
- **Resultado y ajustes:** Obtuve las 8 HUs divididas en Sprint 1 (HU-1 a HU-4) y Sprint 2 (HU-5 a HU-8). Audité los criterios para asegurar que describan resultados observables y no implementación interna.

---

## [14/12/2026] Entrada 2: Implementación de HU-1 (Búsqueda en iTunes API con estados UI)
- **Para qué:** Construir el módulo `js/api.js` y la interfaz de resultados respetando el rate limit de la API.
- **Prompt enviado (Modo Interactivo):**
  > Contexto: Proyecto Mi Setlist en JS vanilla ESM. Necesito implementar HU-1 (búsqueda en `https://itunes.apple.com/search?term=PALABRAS&entity=song&limit=10`). Antes de escribir código, hazme 3 preguntas estratégicas sobre UX y manejo de errores.
- **Decisiones tomadas como dueño del producto:**
  1. **Disparo de búsqueda:** Elegí disparar `fetch` únicamente en el evento `submit` del formulario (con botón), nunca en `input`, para evitar el error `403` por rate limit (~20 req/min).
  2. **Transformación de datos:** Creé la clase `Cancion` (`js/models/Cancion.js`) para normalizar los campos de iTunes (`trackId`, `trackName`, `artistName`, `artworkUrl100`, `trackTimeMillis`, `primaryGenreName`) y formatear la duración a `mm:ss`.
  3. **Estados de UI:** Implementé estados exclusivos de carga (spinner), error HTTP/red (incluyendo mensaje específico para código `403`) y estado vacío cuando `results.length === 0`.

---

## [14/12/2026] Entrada 3: Implementación de HU-2, HU-3 y HU-4 (Playlists y Persistencia)
- **Para qué:** Implementar creación de playlists, agregado sin duplicados y persistencia en `localStorage` con `try/catch`.
- **Prompt enviado (Modo Interactivo):**
  > Implementemos juntos HU-2 (Crear playlists personalizadas), HU-3 (Agregar canciones) y HU-4 (Persistencia en localStorage). Respeta el contrato técnico: estado central + render(), operaciones inmutables (.map, .filter, spread), IDs con crypto.randomUUID(), JSON + try/catch y rehidratación de fechas con new Date(). Hazme preguntas estratégicas antes de codear.
- **Decisiones tomadas como dueño del producto:**
  1. **Validación y duplicados:** No permito playlists con nombre vacío (`.trim()`) ni canciones repetidas (`trackId`) dentro de la misma playlist.
  2. **Inmutabilidad:** Todas las altas y actualizaciones de playlists generan nuevos arreglos y objetos mediante spread (`...`) y `.map()` antes de llamar a `guardar()` y `render()`.
  3. **Blindaje de almacenamiento:** En `js/storage.js` envolví tanto `localStorage.setItem` como `JSON.parse` en bloques `try/catch` y rehidraté `new Date(c.agregadaEl)` al cargar para evitar fechas rotas.
  ---

## [22/12/2026] Entrada 4: Auditoría de Código y Plan de Pruebas (Clase 19)
- **Para qué:** Auditar el código del Sprint 1 contra el contrato técnico y diseñar pruebas manuales de casos borde.
- **Prompt enviado (Copilot @workspace):**
  > @workspace Haz un code review de mi proyecto buscando mutaciones directas del estado, faltas de try/catch en storage.js, render olvidado, ids sin randomUUID y fechas sin rehidratar. Luego dame un plan de pruebas de casos borde (datos corruptos en localStorage, playlist vacía, búsqueda sin resultados, nombres duplicados, recarga tras eliminar).
- **Resultado y pruebas ejecutadas:** Se verificaron los casos borde manualmente en DevTools. La prueba de JSON corrupto (`{malformado}`) mostró correctamente el aviso de recuperación con el botón "Empezar de cero" sin romper la pantalla.

---

## [22/12/2026] Entrada 5: Implementación del Sprint 2 y 2 HUs Propias
- **Para qué:** Cerrar HU-5 (modal propio), HU-6 (estadísticas), HU-7 (ordenamiento) e implementar las 2 HUs propias (Favoritos y Exportar para WhatsApp).
- **Decisiones tomadas:**
  1. Modal reutilizable con una sola variable `accionPendiente` y listeners registrados fuera de `pedirConfirmacion()` para evitar duplicación de eventos.
  2. Ordenamiento inmutable clonando siempre con `[...canciones]` antes de `.sort()` y usando `.localeCompare('es')` para el orden alfabético.
  3. Estadísticas calculadas con funciones puras sobre `canciones` (sin guardar datos derivados en el estado).