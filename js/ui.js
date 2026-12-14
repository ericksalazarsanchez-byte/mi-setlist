import {
  state,
  crearPlaylist,
  seleccionarPlaylist,
  obtenerPlaylistActiva,
  agregarCancionAPlaylist,
  calcularDuracionTotal
} from './state.js';
import { guardarEstado, limpiarStorage } from './storage.js';

const contenedorResultados = document.getElementById('resultados-busqueda');
const estadoBusquedaEl = document.getElementById('estado-busqueda');
const listaPlaylistsEl = document.getElementById('lista-playlists');
const detallePlaylistEl = document.getElementById('detalle-playlist');
const alertaCorruptoEl = document.getElementById('alerta-corrupto');
const feedbackToastEl = document.getElementById('feedback-toast');

export function mostrarAviso(texto, tipo = 'info') {
  feedbackToastEl.textContent = texto;
  feedbackToastEl.className = `mb-4 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
    tipo === 'error'
      ? 'bg-red-100 text-red-700 border border-red-200'
      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
  }`;
  feedbackToastEl.classList.remove('hidden');
  setTimeout(() => feedbackToastEl.classList.add('hidden'), 3000);
}

function renderEstadoBusqueda() {
  estadoBusquedaEl.innerHTML = '';

  if (state.cargando) {
    estadoBusquedaEl.innerHTML = `
      <div class="flex items-center justify-center gap-3 py-8 text-indigo-600">
        <div class="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span class="text-sm font-medium">Buscando canciones en iTunes...</span>
      </div>`;
    return;
  }

  if (state.errorBusqueda) {
    estadoBusquedaEl.innerHTML = `
      <div class="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center">
        ⚠️ ${state.errorBusqueda}
      </div>`;
    return;
  }

  if (state.busquedaRealizada && state.resultados.length === 0) {
    estadoBusquedaEl.innerHTML = `
      <div class="p-8 rounded-xl bg-white border border-slate-200 text-slate-400 text-center">
        <p class="text-2xl mb-1">🎵</p>
        <p class="text-sm">No se encontraron canciones para esa búsqueda.</p>
      </div>`;
  }
}

function renderResultados() {
  contenedorResultados.innerHTML = '';
  if (state.cargando || state.errorBusqueda || state.resultados.length === 0) return;

  const activa = obtenerPlaylistActiva();

  state.resultados.forEach(cancion => {
    const yaEnActiva = activa ? activa.canciones.some(c => c.trackId === cancion.trackId) : false;

    const li = document.createElement('li');
    li.className = 'bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-3';
    li.innerHTML = `
      <div class="flex items-center gap-3 min-w-0">
        <img src="${cancion.artworkUrl100}" alt="${cancion.trackName}" class="w-14 h-14 rounded-lg object-cover shrink-0 bg-slate-100">
        <div class="min-w-0">
          <p class="font-semibold text-slate-800 text-sm truncate">${cancion.trackName}</p>
          <p class="text-xs text-slate-500 truncate">${cancion.artistName}</p>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">${cancion.primaryGenreName}</span>
            <span class="text-[11px] text-slate-400">⏱ ${cancion.obtenerDuracionFormateada()}</span>
          </div>
        </div>
      </div>
      <button
        data-track-id="${cancion.trackId}"
        class="btn-agregar-cancion shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
          yaEnActiva
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
        }"
        ${yaEnActiva ? 'disabled' : ''}
      >
        ${yaEnActiva ? '✓ Agregada' : '+ Agregar'}
      </button>
    `;
    contenedorResultados.appendChild(li);
  });
}

function renderPlaylists() {
  listaPlaylistsEl.innerHTML = '';

  if (state.playlists.length === 0) {
    listaPlaylistsEl.innerHTML = `
      <li class="text-xs text-slate-400 text-center py-4">
        Aún no tienes playlists. Crea la primera arriba.
      </li>`;
    return;
  }

  state.playlists.forEach(pl => {
    const esActiva = pl.id === state.playlistActivaId;
    const li = document.createElement('li');
    li.innerHTML = `
      <button
        data-playlist-id="${pl.id}"
        class="btn-seleccionar-playlist w-full text-left px-3 py-2.5 rounded-lg border text-sm flex items-center justify-between transition ${
          esActiva
            ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
        }"
      >
        <span class="truncate">🎧 ${pl.nombre}</span>
        <span class="text-xs px-2 py-0.5 rounded-full ${esActiva ? 'bg-indigo-200 text-indigo-900' : 'bg-slate-100 text-slate-500'}">
          ${pl.canciones.length}
        </span>
      </button>
    `;
    listaPlaylistsEl.appendChild(li);
  });
}

function renderDetallePlaylist() {
  const activa = obtenerPlaylistActiva();

  if (!activa) {
    detallePlaylistEl.innerHTML = `
      <div class="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-400">
        <p class="text-3xl mb-2">🎶</p>
        <p class="text-sm">Crea o selecciona una playlist para ver sus canciones.</p>
      </div>`;
    return;
  }

  const duracionTotal = calcularDuracionTotal(activa.canciones);

  const cancionesHtml = activa.canciones.length === 0
    ? `<p class="text-sm text-slate-400 text-center py-6">Esta playlist aún no tiene canciones. Busca a la izquierda y pulsa "+ Agregar".</p>`
    : `<ul class="grid gap-2 mt-4">
        ${activa.canciones.map((c, idx) => `
          <li class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <span class="text-xs font-bold text-slate-400 w-5">${idx + 1}.</span>
              <img src="${c.artworkUrl100}" alt="${c.trackName}" class="w-10 h-10 rounded object-cover shrink-0">
              <div class="min-w-0">
                <p class="text-sm font-medium text-slate-800 truncate">${c.trackName}</p>
                <p class="text-xs text-slate-500 truncate">${c.artistName} · Agregada el ${new Date(c.agregadaEl).toLocaleDateString('es-PE')}</p>
              </div>
            </div>
            <span class="text-xs font-medium text-slate-600 shrink-0">${c.obtenerDuracionFormateada()}</span>
          </li>
        `).join('')}
      </ul>`;

  detallePlaylistEl.innerHTML = `
    <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-lg font-bold text-slate-800">${activa.nombre}</h3>
          <p class="text-xs text-slate-400">Creada el ${new Date(activa.creadaEl).toLocaleDateString('es-PE')}</p>
        </div>
        <div class="flex items-center gap-2 text-xs font-semibold">
          <span class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">${activa.canciones.length} canción(es)</span>
          <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">⏱ Total: ${duracionTotal}</span>
        </div>
      </div>
      ${cancionesHtml}
    </div>
  `;
}

export function render() {
  if (state.datosCorruptos) {
    alertaCorruptoEl.classList.remove('hidden');
  } else {
    alertaCorruptoEl.classList.add('hidden');
  }

  renderEstadoBusqueda();
  renderResultados();
  renderPlaylists();
  renderDetallePlaylist();
  guardarEstado(state.playlists, state.playlistActivaId);
}

// Delegación de eventos para agregar canciones desde resultados (HU-3)
contenedorResultados.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-agregar-cancion');
  if (!btn) return;

  const trackId = Number(btn.dataset.trackId);
  const cancion = state.resultados.find(c => c.trackId === trackId);
  if (!cancion) return;

  const resultado = agregarCancionAPlaylist(cancion);
  if (!resultado.ok) {
    mostrarAviso(resultado.motivo, 'error');
    return;
  }

  mostrarAviso(`"${cancion.trackName}" agregada a tu playlist.`);
  render();
});

// Delegación de eventos para seleccionar playlist (HU-2)
listaPlaylistsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-seleccionar-playlist');
  if (!btn) return;
  seleccionarPlaylist(btn.dataset.playlistId);
  render();
});

// Botón "Empezar de cero" si hay datos corruptos en localStorage (HU-4)
document.getElementById('btn-reset-corrupto').addEventListener('click', () => {
  limpiarStorage();
  state.playlists = [];
  state.playlistActivaId = null;
  state.datosCorruptos = false;
  mostrarAviso('Almacenamiento reiniciado correctamente.');
  render();
});