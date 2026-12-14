import { Cancion } from './models/Cancion.js';

const BASE_URL = 'https://itunes.apple.com/search';

export async function buscarCancionesEnItunes(termino) {
  const query = encodeURIComponent(termino.trim());
  const url = `${BASE_URL}?term=${query}&entity=song&limit=10`;

  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error('Límite de solicitudes alcanzado (403). Espera un minuto antes de volver a buscar.');
    }
    throw new Error(`Error al consultar iTunes (código ${response.status}).`);
  }

  const data = await response.json();
  return data.results.map(item => new Cancion(item));
}