import { state, crearPlaylist } from './state.js';
import { buscarCancionesEnItunes } from './api.js';
import { render, mostrarAviso } from './ui.js';

const formBusqueda = document.getElementById('form-busqueda');
const inputBusqueda = document.getElementById('input-busqueda');
const formPlaylist = document.getElementById('form-playlist');
const inputNombrePlaylist = document.getElementById('input-nombre-playlist');

// HU-1: Búsqueda disparada únicamente por submit (botón)
formBusqueda.addEventListener('submit', async (e) => {
  e.preventDefault();
  const termino = inputBusqueda.value.trim();
  if (!termino) {
    mostrarAviso('Escribe el nombre de un artista o canción para buscar.', 'error');
    return;
  }

  state.cargando = true;
  state.errorBusqueda = '';
  state.busquedaRealizada = true;
  render();

  try {
    state.resultados = await buscarCancionesEnItunes(termino);
  } catch (error) {
    state.resultados = [];
    state.errorBusqueda = error.message;
  } finally {
    state.cargando = false;
    render();
  }
});

// HU-2: Crear playlist personalizada
formPlaylist.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = inputNombrePlaylist.value.trim();

  if (!nombre) {
    mostrarAviso('El nombre de la playlist no puede estar vacío.', 'error');
    return;
  }

  crearPlaylist(nombre);
  formPlaylist.reset();
  mostrarAviso(`Playlist "${nombre}" creada.`);
  render();
});

// Render inicial restaurando el estado guardado
render();