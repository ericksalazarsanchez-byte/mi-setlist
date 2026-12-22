import { cargarEstado } from './storage.js';

const inicial = cargarEstado();

export const state = {
  resultados: [],
  cargando: false,
  errorBusqueda: '',
  busquedaRealizada: false,
  playlists: inicial.playlists,
  playlistActivaId: inicial.playlistActivaId,
  datosCorruptos: inicial.corrupto,
  orden: 'recientes',
  soloFavoritas: false
};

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

export function eliminarPlaylist(id) {
  state.playlists = state.playlists.filter(pl => pl.id !== id);
  if (state.playlistActivaId === id) {
    state.playlistActivaId = state.playlists[0]?.id ?? null;
  }
}

export function seleccionarPlaylist(id) {
  state.playlistActivaId = id;
}

export function obtenerPlaylistActiva() {
  return state.playlists.find(pl => pl.id === state.playlistActivaId) || null;
}

export function agregarCancionAPlaylist(cancion) {
  const activa = obtenerPlaylistActiva();
  if (!activa) return { ok: false, motivo: 'Primero crea o selecciona una playlist.' };

  const yaExiste = activa.canciones.some(c => c.trackId === cancion.trackId);
  if (yaExiste) return { ok: false, motivo: 'Esta canción ya está en tu playlist.' };

  const cancionConFecha = Object.assign(Object.create(Object.getPrototypeOf(cancion)), {
    ...cancion,
    agregadaEl: new Date(),
    favorita: false
  });

  state.playlists = state.playlists.map(pl =>
    pl.id === activa.id
      ? { ...pl, canciones: [...pl.canciones, cancionConFecha] }
      : pl
  );

  return { ok: true };
}

export function quitarCancionDePlaylist(trackId) {
  const activa = obtenerPlaylistActiva();
  if (!activa) return;

  state.playlists = state.playlists.map(pl =>
    pl.id === activa.id
      ? { ...pl, canciones: pl.canciones.filter(c => c.trackId !== trackId) }
      : pl
  );
}

export function alternarFavorita(trackId) {
  const activa = obtenerPlaylistActiva();
  if (!activa) return;

  state.playlists = state.playlists.map(pl => {
    if (pl.id !== activa.id) return pl;
    return {
      ...pl,
      canciones: pl.canciones.map(c =>
        c.trackId === trackId
          ? Object.assign(Object.create(Object.getPrototypeOf(c)), { ...c, favorita: !c.favorita })
          : c
      )
    };
  });
}

export function obtenerCancionesVisibles(canciones) {
  const base = state.soloFavoritas ? canciones.filter(c => c.favorita) : canciones;
  const copia = [...base];

  if (state.orden === 'antiguas') {
    return copia.sort((a, b) => new Date(a.agregadaEl) - new Date(b.agregadaEl));
  }
  if (state.orden === 'alfabetico') {
    return copia.sort((a, b) => a.trackName.localeCompare(b.trackName, 'es', { sensitivity: 'base' }));
  }
  return copia.sort((a, b) => new Date(b.agregadaEl) - new Date(a.agregadaEl));
}

export function calcularDuracionTotal(canciones) {
  const totalMs = canciones.reduce((acc, c) => acc + (c.trackTimeMillis || 0), 0);
  const totalMin = Math.floor(totalMs / 60000);
  const horas = Math.floor(totalMin / 60);
  const minutos = totalMin % 60;

  if (totalMin === 0 && canciones.length > 0) return '< 1 min';
  if (horas > 0) return `${horas} h ${minutos} min`;
  return `${minutos} min`;
}

export function calcularEstadisticas(canciones) {
  if (canciones.length === 0) {
    return { total: 0, duracion: '0 min', generoTop: '—', artistaTop: '—', favoritas: 0 };
  }

  const conteoGeneros = {};
  const conteoArtistas = {};
  let favoritas = 0;

  canciones.forEach(c => {
    conteoGeneros[c.primaryGenreName] = (conteoGeneros[c.primaryGenreName] || 0) + 1;
    conteoArtistas[c.artistName] = (conteoArtistas[c.artistName] || 0) + 1;
    if (c.favorita) favoritas += 1;
  });

  const obtenerTop = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  return {
    total: canciones.length,
    duracion: calcularDuracionTotal(canciones),
    generoTop: obtenerTop(conteoGeneros),
    artistaTop: obtenerTop(conteoArtistas),
    favoritas
  };
}