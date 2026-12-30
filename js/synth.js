'use strict';
// Sintetizzatore portatile: 8 tasti per i brani, 4 manopole, tastiera che salta nei punti del brano.
// La tastiera non suona note: servirebbe Web Audio, che su iPhone si ferma a schermo bloccato.
{
  const au = Player.au, schermo = $('.schermo'), VISTE = ['nastro', 'onda', 'copertina', 'brani'], COLORI = ['#ff5a2b', '#5ed26a', '#4fa3ff', '#ffd23e', '#ff7fb0', '#ffffff'], PUNTI = 14, NERI = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12];
  let sel = 0, colore = 0, quadro = -1;
  const ic = d => `<span class="cap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></span>`, tasto = (attr, dentro, nome) => `<button class="c" ${attr} aria-label="${esc(nome)}" title="${esc(nome)}">${dentro}</button>`;

  $('.modi').innerHTML = [['nastro', 'M2 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M14 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M6 16h12'], ['onda', 'M2 12h3v-6h4v12h4v-12h4v6h5'], ['copertina', 'M4 4h16v16H4zM4 16l5-5 5 5 3-3 3 3'], ['brani', 'M4 6h16M4 12h16M4 18h10']].map(([v, d]) => tasto(`data-v="${v}"`, ic(d), `Schermata ${v}`)).join('');
  $('.numeri').innerHTML = BRANI.map((b, i) => tasto(`data-i="${i}"`, `<span class="cap">${i + 1}</span>`, `${i + 1}, ${b.titolo}`)).join('');
  $('.funzioni').innerHTML = [['meno', 'M11 5L4 12l7 7M20 5l-7 7 7 7', 'Indietro di 10 secondi'], ['piu', 'M4 5l7 7-7 7M13 5l7 7-7 7', 'Avanti di 10 secondi'], ['ripeti', 'M17 2l4 4-4 4M21 6H8a5 5 0 0 0-5 5M7 22l-4-4 4-4M3 18h13a5 5 0 0 0 5-5', 'Ripeti il brano'], ['caso', 'M3 6h4l10 12h4M3 18h4L17 6h4M18 3l3 3-3 3M18 15l3 3-3 3', 'Brano a caso']].map(([a, d, n]) => tasto(`data-a="${a}"${a === 'ripeti' ? ' aria-pressed="false"' : ''}`, ic(d), n)).join('');
  $('.manopole').innerHTML = [['brano', '#57a5f5', 'Brano'], ['posizione', '#5ad665', 'Posizione'], ['vista', '#fff', 'Schermo'], ['colore', '#f4632a', 'Colore']].map(([m, k, n]) => `<button class="c man" data-m="${m}" style="--k:${k}"><i></i>${n}</button>`).join('');
  $('.indietro i').innerHTML = INDIETRO; $('.avanti i').innerHTML = AVANTI;
  $('.punti').innerHTML = Array.from({ length: PUNTI }, (_, i) => `<div class="c">${NERI.includes(i) ? '<i></i>' : ''}</div>`).join('');
  $('.tasti').innerHTML = Array.from({ length: PUNTI }, (_, i) => tasto(`data-k="${i}"`, '<span class="cap"></span>', `Punto ${i + 1} di ${PUNTI} del brano`)).join('');
  $('.led').innerHTML = '<i></i>'.repeat(7);
  $('[data-s=brani]').innerHTML = BRANI.map((b, i) => `<button data-i="${i}"><b>${i + 1}</b><span>${esc(b.titolo)}</span></button>`).join('');
  $('[data-s=nastro]').innerHTML = '<svg viewBox="0 0 300 100" fill="none" stroke="#fff" stroke-width="1.5" aria-hidden="true"><path id="filo" stroke="var(--acc)"/>' + [80, 220].map(x => `<g transform="translate(${x} 44)"><circle class="bobina" fill="#050507"/><g class="mozzo"><circle r="11"/><circle r="3" fill="#fff"/><path d="M0-11V-17M9.5 5.5l5.2 3M-9.5 5.5l-5.2 3"/></g></g>`).join('') + '<path d="M141 86h18v11h-18z" fill="#050507"/><circle cx="112" cy="92" r="3.5"/><circle cx="188" cy="92" r="3.5"/><path id="ago" stroke="var(--acc)" stroke-width="2" d="M150 60v-20"/></svg>';
  const BARRE = 60; $('[data-s=onda]').innerHTML = '<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">' + Array.from({ length: BARRE }, (_, i) => `<rect x="${i * 5 + 1}" width="3"/>`).join('') + '</svg>';
  const barre = $$('[data-s=onda] rect'), mozzi = $$('.mozzo'), bobine = $$('.bobina'), punti = $$('.punti i'), led = $$('.led i').reverse(), tasti = $$('.tasti .c'), numeri = $$('.numeri .c'), voci = $$('[data-s=brani] button');

  const vista = v => { schermo.dataset.vista = v; $$('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  const altra = n => vista(VISTE[(VISTE.indexOf(schermo.dataset.vista) + n + VISTE.length) % VISTE.length]);
  const tinta = n => { colore = (colore + n + COLORI.length) % COLORI.length; document.body.style.setProperty('--acc', COLORI[colore]); };
  const punta = i => { sel = (i + BRANI.length) % BRANI.length; voci.forEach((b, j) => b.classList.toggle('sel', j === sel)); };

  // manopole: si girano col dito; un tocco semplice fa un passo
  const passi = { brano: [40, n => { vista('brani'); punta(sel + n); }], posizione: [13, n => Player.vai(au.currentTime + n * Player.durata() / 80)], vista: [60, altra], colore: [50, tinta] };
  $$('.man').forEach(m => {
    const nome = m.dataset.m, [scatto, fai] = passi[nome]; let ultimo = null, resto = 0, corsa = 0, g = 0, primo = 0;
    const angolo = e => { const b = m.firstChild.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 57.3; };
    m.addEventListener('pointerdown', e => { if (!e.isPrimary) return; ultimo = angolo(e); resto = corsa = 0; primo = sel; m.setPointerCapture(e.pointerId); });
    m.addEventListener('pointermove', e => {
      if (ultimo === null || !e.isPrimary) return;
      const a = angolo(e), d = (a - ultimo + 540) % 360 - 180; ultimo = a; corsa += Math.abs(d); if (corsa < 10) return;
      g += d; resto += d; m.style.setProperty('--g', g + 'deg');
      const n = Math.trunc(resto / scatto); if (n) { resto -= n * scatto; fai(n); }
    });
    m.addEventListener('pointerup', () => { if (ultimo === null) return; ultimo = null; if (nome === 'brano' && corsa >= 10 && sel !== primo && sel !== Player.cur) Player.carica(sel); });
    m.addEventListener('pointercancel', () => ultimo = null);
    m.addEventListener('click', () => { if (corsa >= 10) { corsa = 0; return; } g += scatto; m.style.setProperty('--g', g + 'deg'); if (nome === 'brano') Player.carica(Player.cur + 1); else if (nome === 'posizione') azioni.piu(); else fai(1); });
  });

  const azioni = {
    stop() { if (Player.suona()) Player.alterna(); Player.vai(0); },
    meno: () => Player.vai(au.currentTime - 10), piu: () => Player.vai(au.currentTime + 10),
    ripeti() { au.loop = !au.loop; $('[data-a=ripeti]').setAttribute('aria-pressed', au.loop); },
    caso() { const altri = BRANI.map((_, i) => i).filter(i => i !== Player.cur); Player.carica(altri[Math.floor(Math.random() * altri.length)]); }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v) vista(b.dataset.v);
    else if (b.dataset.k) { if (Player.cur < 0) Player.carica(0); else { Player.vai(b.dataset.k / PUNTI * Player.durata() + .01); if (au.paused) Player.alterna(); } }
  });

  let gira = false;
  const anima = () => {
    const p = Player.quota(), a = au.currentTime * 110, r = [18 + 22 * Math.sqrt(1 - p), 18 + 22 * Math.sqrt(p)], v = Player.livello();
    mozzi.forEach((m, i) => m.setAttribute('transform', `rotate(${a * 30 / r[i] % 360})`)); bobine.forEach((b, i) => b.setAttribute('r', r[i]));
    $('#filo').setAttribute('d', `M${80 - r[0] * .7} ${44 + r[0] * .72}L112 96H188L${220 + r[1] * .7} ${44 + r[1] * .72}`); $('#ago').setAttribute('transform', `rotate(${-40 + 80 * v} 150 62)`);
    punti.forEach((d, i) => d.style.setProperty('--v', Player.livello(-i * 2) * 100 + '%')); led.forEach((l, i) => l.classList.toggle('si', v * 7 > i + .3));
    if (Player.suona() && !calmo.matches) requestAnimationFrame(anima); else gira = false;
  };
  Player.avvia({
    azioni,
    scelto(i) {
      punta(i); if (schermo.dataset.vista === 'brani') vista('nastro');
      const l = BRANI[i].onda?.livelli || '', t = l.length / BARRE;
      barre.forEach((b, j) => { let m = 0; for (let x = Math.floor(j * t); x < (j + 1) * t; x++) m = Math.max(m, parseInt(l[x] || '0', 36)); const h = 4 + m / 35 * 88; b.setAttribute('y', 50 - h / 2); b.setAttribute('height', h); });
    },
    disegna() {
      const i = Player.cur; if (!gira) { gira = true; anima(); }
      numeri.forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (i !== quadro) { quadro = i; $('[data-s=copertina]').innerHTML = i < 0 ? '' : `${copertina(i)}<p>${i + 1} di ${BRANI.length}<br>${esc(ALBUM.artista)}<br>${esc(ALBUM.titolo)}</p>`; }
    },
    tempo(p) {
      const ora = Player.cur < 0 ? -1 : Math.min(PUNTI - 1, Math.floor(p * PUNTI));
      tasti.forEach((t, j) => { t.classList.toggle('fatto', j < ora); t.classList.toggle('ora', j === ora); });
      barre.forEach((b, j) => b.setAttribute('fill', j / BARRE < p ? 'var(--acc)' : '#ffffff66'));
      if (!gira) { gira = true; anima(); }
    }
  });
  vista('brani'); punta(0);
}
