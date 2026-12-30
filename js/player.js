'use strict';
// Player comune alle tre versioni. Ogni pagina registra la propria "vista" con Player.avvia({...}).
//
// Vincoli per l'ascolto a schermo bloccato su iPhone (non cambiarli senza riprovare su un telefono vero):
// - un solo elemento <audio> standard, mai Web Audio;
// - play() chiamato in modo sincrono dentro il tocco o dentro l'evento "ended";
// - mai au.muted: su Safari iOS un audio muto risulta finito all'istante e si salta di brano in brano;
// - a pagina nascosta nessuna animazione: il brano dopo parte subito.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const attesa = ms => new Promise(r => setTimeout(r, ms));
const calmo = matchMedia('(prefers-reduced-motion:reduce)');
const indirizzo = p => /^https?:/.test(p) ? p : p.split('/').map(encodeURIComponent).join('/');

const BRANI = ALBUM.brani.map(b => ({ ...b, audio: indirizzo(b.audio), copertina: indirizzo(b.copertina), onda: (typeof ONDE === 'undefined' ? {} : ONDE)[b.audio] }));
const copertina = i => `<img src="${esc(BRANI[i].copertina)}" alt="" draggable="false">`;
const disco = (tipo, i, extra = '') => `<span class="disc ${tipo} ${extra}"><i>${copertina(i)}</i></span>`;
const icona = d => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const PLAY = icona('M6 2l16 10L6 22z'), PAUSA = icona('M5 3h5v18H5zM14 3h5v18h-5z'), INDIETRO = icona('M3 3h3v18H3zM21 3v18L8 12z'), AVANTI = icona('M18 3h3v18h-3zM3 3v18l13-9z');
// n picchi (0-1) lungo tutto il brano, per disegnarne la forma d'onda
const picchi = (i, n) => { const l = BRANI[i].onda?.livelli || '', t = l.length / n; return Array.from({ length: n }, (_, j) => { let m = 0; for (let x = Math.floor(j * t); x < (j + 1) * t; x++) m = Math.max(m, parseInt(l[x] || '0', 36)); return m / 35; }); };
const tinta = i => BRANI[i].onda?.colore || '#77736c'; // colore dominante della copertina
const scura = c => { const [r, g, b] = [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)); return r * .3 + g * .59 + b * .11 < 140; };
const minuti = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const Player = (() => {
  const au = new Audio(), n = BRANI.length, ms = navigator.mediaSession;
  au.preload = 'auto';
  let cur = -1, seq = 0, guasto = false, vista = {};
  let busy = false, scende = false; // transizione: disco in volo, poi puntina che scende. L'audio è fermo in entrambe
  let scorta = null; // brano successivo già scaricato: { i, url, stop }

  const durata = () => Number.isFinite(au.duration) && au.duration > 0 ? au.duration : BRANI[cur]?.onda?.durata || 0;
  const inTransizione = () => busy || scende;
  const quota = () => cur < 0 || inTransizione() || !durata() ? 0 : Math.min(1, au.currentTime / durata());
  const suona = () => !busy && (scende || !au.paused);
  // volume del brano (0-1) in questo istante, spostato di qualche venticinquesimo di secondo; da onde.js
  const livello = (passi = 0) => suona() && !scende ? parseInt(BRANI[cur]?.onda?.livelli[Math.max(0, Math.floor(au.currentTime * 25) + passi)] || '0', 36) / 35 : 0;
  const avviso = t => { const e = $('#errore'); e.textContent = t; e.hidden = !t; };
  const parti = () => au.play().catch(disegna); // se il browser rifiuta, i comandi tornano su "play"

  // Il brano dopo viene scaricato in anticipo, così a schermo bloccato parte senza aspettare la rete.
  const libera = () => { if (scorta) { scorta.stop.abort(); if (scorta.url) URL.revokeObjectURL(scorta.url); scorta = null; } };
  const prepara = () => {
    const i = (cur + 1) % n;
    if (scorta?.i === i || i === cur || location.protocol === 'file:') return;
    libera();
    const s = scorta = { i, url: '', stop: new AbortController() };
    fetch(BRANI[i].audio, { signal: s.stop.signal })
      .then(r => r.ok ? r.blob() : Promise.reject(r.status))
      .then(b => { if (scorta === s) s.url = URL.createObjectURL(b); })
      .catch(() => {}); // pazienza: verrà caricato normalmente
  };
  let inUso = '';
  const sorgente = i => {
    if (inUso) { URL.revokeObjectURL(inUso); inUso = ''; }
    if (scorta?.i === i && scorta.url) { inUso = scorta.url; scorta = null; } else libera();
    au.src = inUso || BRANI[i].audio;
  };

  // Chiude subito un'eventuale transizione; con avvia il brano parte senza aspettare l'animazione.
  const concludi = avvia => {
    const era = inTransizione();
    seq++; busy = scende = false;
    if (cur >= 0) vista.posa?.(cur);
    if (era && avvia) parti();
    disegna();
  };

  const carica = i => {
    const q = ++seq, attivo = () => q === seq;
    cur = (i + n) % n; guasto = false; avviso('');
    const anima = !!vista.anima && !document.hidden && !calmo.matches && !vista.pronto?.(cur);
    sorgente(cur);
    scende = false; busy = anima;
    if (anima) {
      // play() dentro il tocco, richiesto da Safari, sblocca l'elemento; il brano parte davvero quando scende la puntina
      au.play().catch(() => {}); au.pause();
    } else parti();
    metadati(); vista.scelto?.(cur);
    if (!anima) return concludi(false);
    disegna();
    vista.anima(cur, attivo).then(async () => {
      if (!attivo()) return;
      busy = false; scende = true; disegna();
      await attesa(480);
      if (attivo()) { scende = false; parti(); disegna(); }
    });
  };
  // Da chiamare in pointerdown sui comandi che si girano e avviano un brano al rilascio: su iPhone dopo un trascinamento
  // non arriva nessun click e al rilascio Safari rifiuta play(), a meno che l'elemento non sia già stato sbloccato.
  const sblocca = () => { if (cur < 0) { au.play().catch(() => {}); au.pause(); } };
  const riprendi = () => inTransizione() ? concludi(true) : cur < 0 || guasto ? carica(Math.max(cur, 0)) : parti();
  const ferma = () => { au.pause(); if (inTransizione()) concludi(false); };
  const alterna = () => inTransizione() || !au.paused ? ferma() : riprendi();
  const avanti = () => carica(cur + 1), indietro = () => carica(Math.max(cur, 0) - 1);
  const vai = s => { if (cur < 0 || inTransizione() || guasto || !durata()) return; au.currentTime = Math.max(0, Math.min(durata() - .3, s)); tempo(); posizione(); };

  const metadati = () => {
    if (!ms || !window.MediaMetadata) return;
    const b = BRANI[cur];
    ms.metadata = new MediaMetadata({ title: b.titolo, artist: ALBUM.artista, album: ALBUM.titolo, artwork: [{ src: new URL(b.copertina, document.baseURI).href, sizes: '1000x1000' }] });
  };
  const posizione = () => {
    if (!ms?.setPositionState || !Number.isFinite(au.duration) || !au.duration) return;
    try { ms.setPositionState({ duration: au.duration, position: Math.min(au.currentTime, au.duration), playbackRate: 1 }); } catch {}
  };

  function disegna() {
    const attivo = inTransizione() || !au.paused;
    $$('[data-a=tog]').forEach(b => { if (!b.classList.contains('cd')) ($('.ico', b) || b).innerHTML = attivo ? PAUSA : PLAY; b.setAttribute('aria-label', attivo ? 'Pausa' : 'Riproduci'); });
    $$('[data-t]').forEach(e => e.textContent = cur < 0 ? e.dataset.t : BRANI[cur].titolo);
    document.title = cur < 0 ? ALBUM.titolo : `${BRANI[cur].titolo} · ${ALBUM.titolo}`;
    if (ms) ms.playbackState = cur < 0 ? 'none' : attivo ? 'playing' : 'paused';
    vista.disegna?.(); tempo();
  }
  function tempo() {
    const p = quota(), d = durata(), ora = minuti(p * d), tot = minuti(d);
    $$('.seek').forEach(e => { e.value = p * 1000; e.style.setProperty('--p', p * 100 + '%'); e.disabled = cur < 0; e.setAttribute('aria-valuetext', `${ora} di ${tot}`); });
    $$('.tm').forEach(e => e.textContent = cur < 0 ? '' : `${ora} / ${tot}`);
    vista.tempo?.(p);
  }

  au.addEventListener('play', () => { disegna(); posizione(); });
  au.addEventListener('pause', disegna);
  au.addEventListener('ended', avanti);
  au.addEventListener('loadedmetadata', () => { tempo(); posizione(); });
  au.addEventListener('seeked', posizione);
  au.addEventListener('timeupdate', () => { tempo(); if (au.currentTime > 5) prepara(); });
  au.addEventListener('error', () => {
    if (cur < 0) return;
    if (inUso) { sorgente(cur); if (!inTransizione()) parti(); return; } // copia scaricata non leggibile: si riprova dalla rete
    guasto = true; au.pause(); concludi(false);
    avviso(`«${BRANI[cur].titolo}» non si carica. Controlla la connessione e premi play per riprovare.`);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && inTransizione()) concludi(true); });

  if (ms) for (const [k, f] of [['previoustrack', indietro], ['nexttrack', avanti], ['play', riprendi], ['pause', ferma], ['seekto', e => vai(e.seekTime)]])
    try { ms.setActionHandler(k, f); } catch {}

  const azioni = { prev: indietro, next: avanti, tog: alterna };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) { const i = +b.dataset.i; if (vista.tocco) vista.tocco(i); else i === cur ? alterna() : carica(i); }
    else azioni[b.dataset.a]?.();
  });

  const avvia = v => {
    vista = v; Object.assign(azioni, v.azioni);
    $$('.seek').forEach(e => { e.max = 1000; e.step = 'any'; e.addEventListener('input', () => vai(e.value / 1000 * durata())); });
    disegna();
  };
  return { au, avvia, carica, sblocca, alterna, vai, durata, quota, suona, livello, get cur() { return cur; }, get busy() { return busy; } };
})();

// Parti uguali in tutte le pagine
$$('[data-album]').forEach(e => e.textContent = ALBUM.titolo);
$$('[data-artista]').forEach(e => e.textContent = ALBUM.artista);
document.title = ALBUM.titolo;
document.body.insertAdjacentHTML('beforeend', '<p id="errore" role="alert" hidden></p>');
if (ALBUM.confronto && document.body.dataset.pagina)
  document.body.insertAdjacentHTML('afterbegin', `<nav><a class="casa" href="index.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 5l-7 7 7 7M3 12h18"/></svg>Tutte le idee</a><p>${esc(ALBUM.avviso || '')}</p></nav>`);
else if (ALBUM.avviso) document.body.insertAdjacentHTML('afterbegin', `<p class="avviso">${esc(ALBUM.avviso)}</p>`);
