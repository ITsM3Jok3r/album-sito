// UNICO FILE DA MODIFICARE per mettere i contenuti veri.
// 1. Copiare gli MP3 in audio/ e le copertine quadrate (almeno 1000x1000) in copertine/.
// 2. Aggiornare qui sotto titoli e nomi dei file. Le tre versioni sono disegnate per 8 brani.
// 3. Dalla cartella del progetto lanciare: node strumenti/crea-onde.js
//    (ricalcola la forma d'onda del display del giradischi; richiede ffmpeg).
const ALBUM = {
  titolo: 'Luglio corto',
  artista: 'Nome artista',
  // Barra in alto per passare da una versione all'altra. A scelta fatta: confronto: false
  confronto: true,
  avviso: 'Titoli, copertine e suoni sono di prova',
  brani: [
    { titolo: 'Mezzogiorno',      audio: 'audio/01.mp3', copertina: 'copertine/01.jpg' },
    { titolo: 'Terza fila',       audio: 'audio/02.mp3', copertina: 'copertine/02.jpg' },
    { titolo: 'Limone e sale',    audio: 'audio/03.mp3', copertina: 'copertine/03.jpg' },
    { titolo: 'Il faro spento',   audio: 'audio/04.mp3', copertina: 'copertine/04.jpg' },
    { titolo: 'Piscina vuota',    audio: 'audio/05.mp3', copertina: 'copertine/05.jpg' },
    { titolo: 'Onda lunga',       audio: 'audio/06.mp3', copertina: 'copertine/06.jpg' },
    { titolo: 'Ultimo traghetto', audio: 'audio/07.mp3', copertina: 'copertine/07.jpg' },
    { titolo: 'Settembre',        audio: 'audio/08.mp3', copertina: 'copertine/08.jpg' }
  ]
};
