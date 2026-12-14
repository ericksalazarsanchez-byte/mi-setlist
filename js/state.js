import { cargarEstado } from './storage.js';

const inicial = cargarEstado();

export const state = {
  resultados: [],
  cargando: false,
  errorBusqueda: '',
  busquedaRealizada: false,
  playlists: inicial.playlists,
  playlistActivaId: inicial.playlistActivaId,
  datosCorruptos: inicial.corrupto
};

// HU-2: Crear playlist de forma inmutable
export function crearPlaylist(nombre) {
  const nueva = {
    id: crypto.randomUUID(),
    nombre: nombre.trim(),
    creadaEl: new Date(),
    canciones: []
  };

  state.playlists = [...state.playlists, nueva];
  state.playlistActivaId = nueva.id;
  return nueva;
}

export function seleccionarPlaylist(id) {
  state.playlistActivaId = id;
}

export function obtenerPlaylistActiva() {
  return state.playlists.find(pl => pl.id === state.playlistActivaId) || null;
}

// HU-3: Agregar canción sin mutar el estado y evitando duplicados
export function agregarCancionAPlaylist(cancion) {
  const activa = obtenerPlaylistActiva();
  if (!activa) return { ok: false, motivo: 'Primero crea o selecciona una playlist.' };

  const yaExiste = activa.canciones.some(c => c.trackId === cancion.trackId);
  if (yaExiste) return { ok: false, motivo: 'Esta canción ya está en tu playlist.' };

  const cancionConFecha = Object.assign(Object.create(Object.getPrototypeOf(cancion)), {
    ...cancion,
    agregadaEl: new Date()
  });

  state.playlists = state.playlists.map(pl =>
    pl.id === activa.id
      ? { ...pl, canciones: [...pl.canciones, cancionConFecha] }
      : pl
  );

  return { ok: true };
}

// Cálculo de duración total en formato legible ("1 h 23 min" o "14 min")
export function calcularDuracionTotal(canciones) {
  const totalMs = canciones.reduce((acc, c) => acc + (c.trackTimeMillis || 0), 0);
  const totalMin = Math.floor(totalMs / 60000);
  const horas = Math.floor(totalMin / 60);
  const minutos = totalMin % 60;

  if (totalMin === 0 && canciones.length > 0) return '< 1 min';
  if (horas > 0) return `${horas} h ${minutos} min`;
  return `${minutos} min`;
}