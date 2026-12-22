# 🎵 Mi Setlist — Gestor de Playlists con iTunes API

Aplicación web desarrollada en **JavaScript Vanilla modular (ESM)** que permite buscar canciones reales en el catálogo de iTunes y organizarlas en playlists personales persistentes en el navegador, con estadísticas en tiempo real, ordenamiento inmutable y exportación para WhatsApp.

## 🚀 Enlaces del Proyecto
- **Sitio desplegado (GitHub Pages):** [https://ericksalazarsanchez-byte.github.io/mi-setlist/](https://ericksalazarsanchez-byte.github.io/mi-setlist/)
- **Repositorio en GitHub:** [https://github.com/ericksalazarsanchez-byte/mi-setlist](https://github.com/ericksalazarsanchez-byte/mi-setlist)

---

## 🛠️ Stack y Arquitectura Técnica
- **HTML5 semántico + Tailwind CSS (Play CDN)**
- **JavaScript Vanilla con ES Modules (`import`/`export` y `<script type="module">`)**
- **iTunes Search API** (`https://itunes.apple.com/search?entity=song&limit=10`, solo lectura, sin API key)
- **Persistencia:** `localStorage` + `JSON.stringify` / `JSON.parse` protegidos con `try/catch` y rehidratación de fechas (`new Date()`).
- **Gestión de estado:** Estado centralizado (`state.js`) con patrón *"cambias el estado → llamas `render()`"*, CRUD 100% inmutable (`spread`, `.map()`, `.filter()`, `[...arr].sort()`), IDs con `crypto.randomUUID()` y delegación de eventos.

---

## 📋 Historias de Usuario Implementadas

### MVP Base (Sprint 1 y Sprint 2)
- [x] **HU-1:** Búsqueda de canciones por artista o título mediante botón `submit` con estados de carga, error y vacío.
- [x] **HU-2:** Creación y selección de playlists personalizadas con validación de nombre obligatorio.
- [x] **HU-3:** Agregado de canciones sin duplicados (`trackId`), fecha de agregado y cálculo de duración total legible (`1 h 23 min`).
- [x] **HU-4:** Persistencia automática en `localStorage` con restauración tras recarga y recuperación ante datos corruptos.
- [x] **HU-5:** Eliminación de canciones y playlists con modal propio reutilizable (`pedirConfirmacion`).
- [x] **HU-6:** Panel de estadísticas musicales mediante funciones puras (total, duración, género top y artista top).
- [x] **HU-7:** Ordenamiento inmutable de canciones por recientes, antiguas y alfabético (`A-Z`).

### Historias de Usuario Propias (Valor de Producto)
- [x] **HU-8 (Propia 1):** Marcar canciones como **Favoritas** (`⭐`) con persistencia y filtro **"Solo favoritas"** combinable con el ordenamiento.
- [x] **HU-9 (Propia 2):** **Exportar Setlist para WhatsApp** copiando al portapapeles la lista numerada con duración total formateada.

Ver el detalle completo en [`HISTORIAS.md`](./HISTORIAS.md), [`SPRINTS.md`](./SPRINTS.md) y [`PROMPTS.md`](./PROMPTS.md).

---

## 🔄 Uso de Promesas (`async/await`) y `try/catch` por Historia de Usuario

| Historia | Mecanismo utilizado | Archivo | Propósito |
| :--- | :--- | :--- | :--- |
| **HU-1** (Búsqueda en iTunes) | `async/await` + `fetch` + `try/catch/finally` | `js/api.js`, `js/app.js` | Gestiona la petición asíncrona a la API, controla el error HTTP `403` (rate limit), limpia `cargando` en `finally` y muestra mensajes claros si falla la red. |
| **HU-4** (Persistencia y recuperación) | `try/catch` síncrono | `js/storage.js` | Protege `localStorage.setItem` (cuota llena / modo privado) y `JSON.parse()` al cargar. Si el JSON está corrupto, activa el aviso con el botón **"Empezar de cero"** sin romper la app. |
| **HU-9** (Exportar a WhatsApp) | Promesa (`navigator.clipboard.writeText`) | `js/ui.js` | Copia el setlist formateado al portapapeles de forma asíncrona y notifica al usuario mediante un aviso visual. |

---

## 🧠 Decisiones Técnicas Clave (Argumentación)

1. **Búsqueda por evento `submit` en lugar de `input` (decisión guiada por IA):**
   Decidí disparar `fetch` únicamente al pulsar el botón **Buscar** porque la API de iTunes tiene un límite aproximado de 20 solicitudes por minuto; buscar en cada tecla habría provocado errores `403` constantes.
2. **Inmutabilidad y modal propio reutilizable (calidad técnica):**
   Para evitar mutaciones silenciosas del estado y duplicación de *event listeners*, cloné siempre los arreglos antes de ordenar (`[...base].sort(...)`) y construí un único modal reutilizable con una variable `accionPendiente` cuyos listeners se registran una sola vez.

---

## 📸 Capturas de Pantalla (Estados de UI y Flujo)

### Estado "Cargando..." (HU-1)
![Estado cargando en búsqueda iTunes](./assets/cargando.png)

### Estado de Error / Recuperación ante datos corruptos (HU-1 / HU-4)
![Estado de error o datos corruptos](./assets/error.png)

### Playlist con Estadísticas y Favoritas (HU-6 / HU-8)
![Playlist con estadísticas y favoritas](./assets/playlist-stats.png)

---

## 💻 Cómo correr el proyecto localmente
1. Clona este repositorio:
   ```bash
   git clone [https://github.com/ericksalazarsanchez-byte/mi-setlist.git](https://github.com/ericksalazarsanchez-byte/mi-setlist.git)