import { Cancion } from './models/Cancion.js';

const CLAVE_STORAGE = 'mi-setlist-data';

export function guardarEstado(playlists, playlistActivaId) {
  try {
    const payload = {
      playlists,
      playlistActivaId
    };
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(payload));
  } catch (error) {
    console.warn('No se pudo guardar en localStorage (cuota excedida o modo privado):', error);
  }
}

export function cargarEstado() {
  const raw = localStorage.getItem(CLAVE_STORAGE);
  if (!raw) {
    return { playlists: [], playlistActivaId: null, corrupto: false };
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.playlists)) {
      throw new Error('Estructura de datos inválida');
    }

    // Rehidratación de fechas y reconstrucción de instancias Cancion
    const playlistsRehidratadas = parsed.playlists.map(pl => ({
      ...pl,
      creadaEl: new Date(pl.creadaEl),
      canciones: Array.isArray(pl.canciones)
        ? pl.canciones.map(c => new Cancion({ ...c, agregadaEl: new Date(c.agregadaEl) }))
        : []
    }));

    return {
      playlists: playlistsRehidratadas,
      playlistActivaId: parsed.playlistActivaId || (playlistsRehidratadas[0]?.id ?? null),
      corrupto: false
    };
  } catch (error) {
    console.error('Datos corruptos detectados en localStorage:', error);
    return { playlists: [], playlistActivaId: null, corrupto: true };
  }
}

export function limpiarStorage() {
  try {
    localStorage.removeItem(CLAVE_STORAGE);
  } catch (error) {
    console.warn('Error al limpiar localStorage:', error);
  }
}