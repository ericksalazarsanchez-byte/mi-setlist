# 🎵 Mi Setlist — Gestor de Playlists con iTunes API

Aplicación web desarrollada en JavaScript vanilla modular (ESM) que permite buscar canciones reales en el catálogo de iTunes y organizarlas en playlists personales persistentes en el navegador.

## 🚀 Enlace al Proyecto Desplegado
[Ver Mi Setlist en GitHub Pages](https://ericksalazarsanchez-byte.github.io/mi-setlist/)

---

## 🛠️ Stack y Arquitectura Técnica
- **HTML5 Semántico + Tailwind CSS (Play CDN)**
- **JavaScript Vanilla con ES Modules (`import` / `export` y `<script type="module">`)**
- **iTunes Search API** (`https://itunes.apple.com/search?entity=song&limit=10`)
- **Persistencia:** `localStorage` + `JSON.stringify`/`JSON.parse` protegidos con `try/catch` y rehidratación de fechas (`new Date()`).

### Estructura del Proyecto
- `js/models/Cancion.js`: Modelo de canción y formateo de duración (`mm:ss`).
- `js/api.js`: Consumo asíncrono de iTunes Search API con manejo de errores HTTP (incluyendo límite `403`).
- `js/state.js`: Estado centralizado, operaciones CRUD inmutables (`spread`, `.map`, `.filter`) y cálculo de duración total.
- `js/storage.js`: Persistencia en `localStorage`, protección contra datos corruptos y rehidratación de fechas.
- `js/ui.js`: Renderizado reactivo (`render()`), estados de carga/error/vacío y delegación de eventos.
- `js/app.js`: Punto de entrada e inicialización de formularios.

---

## 📋 Avance del Sprint 1 (Semana 1)
- [x] **HU-1:** Búsqueda en catálogo de iTunes mediante botón `submit` con estados de carga, error y vacío.
- [x] **HU-2:** Creación y selección de playlists personalizadas con validación de nombre obligatorio.
- [x] **HU-3:** Agregado de canciones sin duplicados, fecha de agregado y cálculo de duración total legible.
- [x] **HU-4:** Persistencia automática en `localStorage` con restauración tras recarga y recuperación ante datos corruptos.

Ver detalle completo en [HISTORIAS.md](./HISTORIAS.md), [SPRINTS.md](./SPRINTS.md) y [PROMPTS.md](./PROMPTS.md).

---

## 💻 Cómo correr el proyecto localmente
1. Clona este repositorio: `git clone https://github.com/ericksalazarsanchez-byte/mi-setlist.git`
2. Abre la carpeta en VS Code y ejecuta **Live Server** sobre `index.html` (requerido para módulos ESM).