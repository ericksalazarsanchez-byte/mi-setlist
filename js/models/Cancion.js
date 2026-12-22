export class Cancion {
  constructor({
    trackId,
    trackName,
    artistName,
    artworkUrl100,
    trackTimeMillis,
    primaryGenreName,
    agregadaEl = null,
    favorita = false
  }) {
    this.trackId = trackId;
    this.trackName = trackName;
    this.artistName = artistName;
    this.artworkUrl100 = artworkUrl100;
    this.trackTimeMillis = trackTimeMillis || 0;
    this.primaryGenreName = primaryGenreName || 'Sin género';
    this.agregadaEl = agregadaEl ? new Date(agregadaEl) : new Date();
    this.favorita = Boolean(favorita);
  }

  obtenerDuracionFormateada() {
    const totalSegundos = Math.floor(this.trackTimeMillis / 1000);
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = String(totalSegundos % 60).padStart(2, '0');
    return `${minutos}:${segundos}`;
  }
}