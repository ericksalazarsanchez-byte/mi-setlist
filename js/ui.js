import {
  state,
  seleccionarPlaylist,
  obtenerPlaylistActiva,
  agregarCancionAPlaylist,
  quitarCancionDePlaylist,
  eliminarPlaylist,
  alternarFavorita,
  obtenerCancionesVisibles,
  calcularEstadisticas
} from './state.js';
import { guardarEstado, limpiarStorage } from './storage.js';

const contenedorResultados = document.getElementById('resultados-busqueda');
const estadoBusquedaEl = document.getElementById('estado-busqueda');
const listaPlaylistsEl = document.getElementById('lista-playlists');
const detallePlaylistEl = document.getElementById('detalle-playlist');
const alertaCorruptoEl = document.getElementById('alerta-corrupto');
const feedbackToastEl = document.getElementById('feedback-toast');

// Modal propio reutilizable (HU-5)
const modal = document.getElementById('modal-confirmacion');
const modalTexto = document.getElementById('modal-texto');
let accionPendiente = null;

function cerrarModal() {
  modal.classList.add('hidden');
  accionPendiente = null;
}

export function pedirConfirmacion(mensaje, accion) {
  modalTexto.textContent = mensaje;
  accionPendiente = accion;
  modal.classList.remove('hidden');
}

document.getElementById('modal-cancelar').addEventListener('click', cerrarModal);
document.getElementById('modal-confirmar').addEventListener('click', () => {
  if (accionPendiente) accionPendiente();
  cerrarModal();
});
modal.addEventListener('click', (e) => {
  if (e.target === modal) cerrarModal();
});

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
      <li class="text-xs text-slate-400 text-center py-4 sm:col-span-2">
        Aún no tienes playlists. Crea la primera arriba.
      </li>`;
    return;
  }

  state.playlists.forEach(pl => {
    const esActiva = pl.id === state.playlistActivaId;
    const li = document.createElement('li');
    li.className = 'flex items-center gap-1';
    li.innerHTML = `
      <button
        data-playlist-id="${pl.id}"
        class="btn-seleccionar-playlist flex-1 text-left px-3 py-2 rounded-lg border text-sm flex items-center justify-between transition min-w-0 ${
          esActiva
            ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
        }"
      >
        <span class="truncate">🎧 ${pl.nombre}</span>
        <span class="text-xs px-2 py-0.5 rounded-full ml-2 shrink-0 ${esActiva ? 'bg-indigo-200 text-indigo-900' : 'bg-slate-100 text-slate-500'}">
          ${pl.canciones.length}
        </span>
      </button>
      <button
        data-delete-playlist-id="${pl.id}"
        title="Eliminar playlist"
        class="btn-eliminar-playlist p-2 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 text-xs transition shrink-0"
      >
        🗑️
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
        <p class="text-sm">Crea o selecciona una playlist para ver sus canciones y estadísticas.</p>
      </div>`;
    return;
  }

  const stats = calcularEstadisticas(activa.canciones);
  const visibles = obtenerCancionesVisibles(activa.canciones);

  const cancionesHtml = activa.canciones.length === 0
    ? `<p class="text-sm text-slate-400 text-center py-6">Esta playlist aún no tiene canciones. Busca a la izquierda y pulsa "+ Agregar".</p>`
    : visibles.length === 0
      ? `<p class="text-sm text-slate-400 text-center py-6">No hay canciones marcadas como favoritas en esta playlist.</p>`
      : `<ul class="grid gap-2 mt-3">
          ${visibles.map((c, idx) => `
            <li class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="text-xs font-bold text-slate-400 w-4 shrink-0">${idx + 1}.</span>
                <img src="${c.artworkUrl100}" alt="${c.trackName}" class="w-10 h-10 rounded object-cover shrink-0">
                <div class="min-w-0">
                  <p class="text-sm font-medium text-slate-800 truncate">${c.trackName}</p>
                  <p class="text-xs text-slate-500 truncate">${c.artistName} · ${c.obtenerDuracionFormateada()} · ${new Date(c.agregadaEl).toLocaleDateString('es-PE')}</p>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button data-fav-id="${c.trackId}" title="Favorita" class="btn-favorita px-2 py-1 rounded text-sm hover:bg-amber-100 transition">
                  ${c.favorita ? '⭐' : '☆'}
                </button>
                <button data-remove-id="${c.trackId}" title="Quitar canción" class="btn-quitar-cancion px-2 py-1 rounded text-xs bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition">
                  Quitar
                </button>
              </div>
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
        <button id="btn-exportar-wsp" type="button" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">
          📋 Copiar para WhatsApp
        </button>
      </div>

      <!-- Panel de estadísticas puras (HU-6) -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 my-3 text-center">
        <div class="bg-indigo-50 rounded-lg p-2">
          <p class="text-[10px] uppercase text-indigo-500 font-semibold">Canciones</p>
          <p class="text-sm font-bold text-indigo-900">${stats.total}</p>
        </div>
        <div class="bg-emerald-50 rounded-lg p-2">
          <p class="text-[10px] uppercase text-emerald-600 font-semibold">Duración</p>
          <p class="text-sm font-bold text-emerald-900">${stats.duracion}</p>
        </div>
        <div class="bg-slate-100 rounded-lg p-2">
          <p class="text-[10px] uppercase text-slate-500 font-semibold">Género Top</p>
          <p class="text-xs font-bold text-slate-800 truncate">${stats.generoTop}</p>
        </div>
        <div class="bg-slate-100 rounded-lg p-2">
          <p class="text-[10px] uppercase text-slate-500 font-semibold">Artista Top</p>
          <p class="text-xs font-bold text-slate-800 truncate">${stats.artistaTop}</p>
        </div>
      </div>

      <!-- Controles de Orden (HU-7) y Favoritas (HU-8) -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <label class="flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
          <input id="check-solo-favoritas" type="checkbox" ${state.soloFavoritas ? 'checked' : ''} class="rounded text-amber-500">
          Solo favoritas (${stats.favoritas})
        </label>
        <select id="select-orden" class="text-xs p-1.5 border border-slate-300 rounded-lg bg-white text-slate-700">
          <option value="recientes" ${state.orden === 'recientes' ? 'selected' : ''}>Más recientes</option>
          <option value="antiguas" ${state.orden === 'antiguas' ? 'selected' : ''}>Más antiguas</option>
          <option value="alfabetico" ${state.orden === 'alfabetico' ? 'selected' : ''}>Alfabético (A-Z)</option>
        </select>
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

// Delegación: Agregar canciones desde resultados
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

// Delegación: Seleccionar o eliminar playlist
listaPlaylistsEl.addEventListener('click', (e) => {
  const btnSelect = e.target.closest('.btn-seleccionar-playlist');
  if (btnSelect) {
    seleccionarPlaylist(btnSelect.dataset.playlistId);
    render();
    return;
  }

  const btnDelete = e.target.closest('.btn-eliminar-playlist');
  if (btnDelete) {
    const id = btnDelete.dataset.deletePlaylistId;
    pedirConfirmacion('¿Eliminar esta playlist y todas sus canciones?', () => {
      eliminarPlaylist(id);
      mostrarAviso('Playlist eliminada.');
      render();
    });
  }
});

// Delegación: Controles internos de la playlist activa
detallePlaylistEl.addEventListener('click', (e) => {
  const btnFav = e.target.closest('.btn-favorita');
  if (btnFav) {
    alternarFavorita(Number(btnFav.dataset.favId));
    render();
    return;
  }

  const btnQuitar = e.target.closest('.btn-quitar-cancion');
  if (btnQuitar) {
    const trackId = Number(btnQuitar.dataset.removeId);
    pedirConfirmacion('¿Quitar esta canción de la playlist?', () => {
      quitarCancionDePlaylist(trackId);
      mostrarAviso('Canción eliminada de la playlist.');
      render();
    });
    return;
  }

  const btnExportar = e.target.closest('#btn-exportar-wsp');
  if (btnExportar) {
    const activa = obtenerPlaylistActiva();
    if (!activa || activa.canciones.length === 0) {
      mostrarAviso('Agrega canciones antes de exportar.', 'error');
      return;
    }
    const stats = calcularEstadisticas(activa.canciones);
    const lineas = activa.canciones.map(
      (c, i) => `${i + 1}. ${c.trackName} - ${c.artistName} (${c.obtenerDuracionFormateada()})`
    );
    const texto = `🎵 *Setlist: ${activa.nombre}*\n${lineas.join('\n')}\n\n⏱ Total: ${stats.duracion} (${stats.total} canciones)`;
    navigator.clipboard.writeText(texto);
    mostrarAviso('Setlist copiado listo para pegar en WhatsApp.');
  }
});

detallePlaylistEl.addEventListener('change', (e) => {
  if (e.target.id === 'select-orden') {
    state.orden = e.target.value;
    render();
  }
  if (e.target.id === 'check-solo-favoritas') {
    state.soloFavoritas = e.target.checked;
    render();
  }
});

// Botón "Empezar de cero" ante datos corruptos
document.getElementById('btn-reset-corrupto').addEventListener('click', () => {
  limpiarStorage();
  state.playlists = [];
  state.playlistActivaId = null;
  state.datosCorruptos = false;
  mostrarAviso('Almacenamiento reiniciado correctamente.');
  render();
});