'use strict';
{
  const piatto = $('#piatto'), mat = $('.mat'), deck = $('.deck'), stage = $('.stage');
  const N = BRANI.length, scaffale = $('.shelf');
  let posato = -1, voli = [];

  scaffale.innerHTML = BRANI.map((b, i) => `<button data-i="${i}" aria-label="${esc(b.titolo)}"><span class="slot">${disco('vin', i)}<span class="custodia">${copertina(i)}</span></span></button>`).join('');
  const tasti = $$('button', scaffale), tasto = i => tasti[i], vinile = i => $('.vin', tasti[i]);

  // ventaglio: pos è il punto in cui si è, meta quello verso cui si va; gira senza fine
  let pos = calmo.matches ? 0 : -2.5, meta = 0, raf = 0, ultimo = null, corsa = 0, v = 0, L = 0, prima = 0, passoLato = .37, mostrato = -1;
  const giro = a => a - N * Math.round(a / N);
  const metti = () => {
    tasti.forEach((b, i) => {
      const r = giro(i - pos), a = Math.abs(r), k = Math.min(1, a), x = Math.sign(r) * (k * .76 + Math.max(0, a - 1) * passoLato) * L;
      const o = Math.max(0, Math.min(1, (Math.min(4, N / 2) - a) * 1.6));
      b.style.transform = `translate3d(${x}px,${(k - 1) * .08 * L}px,${-k * .3 * L}px) rotateY(${-Math.max(-1, Math.min(1, r)) * 56}deg)`;
      b.style.zIndex = 50 - Math.round(a * 10); b.style.opacity = o; b.style.visibility = o ? '' : 'hidden';
      b.style.setProperty('--v', 1 - k);
    });
    const c = ((Math.round(pos) % N) + N) % N; if (c !== mostrato) { mostrato = c; $('.nome').textContent = BRANI[c].titolo; }
  };
  const passo = t => {
    // stessa velocità a 60 e a 120 Hz
    const dt = Math.min(120, t - prima || 16); prima = t; raf = 0;
    pos += (meta - pos) * (calmo.matches ? 1 : 1 - Math.exp(-dt / (ultimo !== null ? 24 : 110)));
    if (Math.abs(meta - pos) < .002) pos = meta;
    metti(); if (pos !== meta) muovi(); else prima = 0;
  };
  const muovi = () => raf ||= requestAnimationFrame(passo);
  const centra = i => { meta = Math.round(pos + giro(i - pos)); muovi(); };
  const misura = () => { L = tasti[0].offsetWidth; passoLato = Math.max(.36, Math.min(.52, (scaffale.clientWidth / L / 2 - 1.06) / 2)); metti(); };
  new ResizeObserver(misura).observe(scaffale); misura(); muovi();

  scaffale.addEventListener('pointerdown', e => { if (!e.isPrimary) return; ultimo = e.clientX; corsa = v = 0; });
  scaffale.addEventListener('pointermove', e => {
    if (ultimo === null || !e.isPrimary) return;
    const d = e.clientX - ultimo; ultimo = e.clientX; corsa += Math.abs(d); if (corsa < 8) return;
    if (!scaffale.hasPointerCapture(e.pointerId)) scaffale.setPointerCapture(e.pointerId);
    v = v * .6 + d * .4; meta -= d / (L * .5); muovi();
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (ultimo === null) return; ultimo = null; if (corsa >= 8) { meta = Math.round(meta - v * 5 / L); muovi(); } });
  scaffale.addEventListener('click', e => { if (corsa >= 8) e.stopPropagation(); else { const b = e.target.closest('button'); if (b) centra(+b.dataset.i); } corsa = 0; }, true);
  // rotella o trackpad in orizzontale; in verticale la pagina scorre come sempre
  let fermo = 0;
  scaffale.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); meta += e.deltaX / (L * .6); muovi();
    clearTimeout(fermo); fermo = setTimeout(() => { meta = Math.round(meta); muovi(); }, 120);
  }, { passive: false });
  scaffale.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const i = (mostrato + d + N) % N; centra(i); tasto(i).style.visibility = ''; tasto(i).focus({ preventScroll: true });
  });
  scaffale.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) centra(+e.target.dataset.i); });

  // cilindri: dischi impilati in profondità
  $('.plate').insertAdjacentHTML('afterbegin', [0, .5, 1, 1.5, 2, 2.4].map(z => `<span style="transform:translateZ(${z}em)"></span>`).join(''));
  $$('.cyl').forEach(e => { const n = +e.dataset.h; e.innerHTML = Array.from({ length: n }, (_, i) => `<span class="${i === n - 1 ? 'ico' : ''}" style="transform:translateZ(${(i + 1) * .45}em)"></span>`).join(''); });
  $('.prev .ico').innerHTML = INDIETRO; $('.next .ico').innerHTML = AVANTI;

  // braccio a S; misure in em: p perno, c centro del piatto, L lunghezza, o/n raggio esterno/interno del solco
  const stretto = matchMedia('(max-width:700px)');
  let G;
  const braccio = () => {
    G = stretto.matches ? { p: [86, 12], c: [42, 43], L: 49, o: 35, n: 14.5, park: 91, w: 1.7 } : { p: [66, 12], c: [34, 27], L: 31, o: 22, n: 9.5, park: 94, w: 1 };
    const { L, w } = G, d = `M${-6 * w} 0H${L * .42}C${L * .72} 0 ${L * .72} ${-2.6 * w} ${L - 4 * w} ${-1.6 * w}`;
    const linea = (c, k, o = 0) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${k * w}" transform="translate(0 ${o * w})"/>`;
    const testina = (a, b, b2 = b) => `<g transform="translate(${L} 0) rotate(20) scale(${w})"><rect x="-5" y="-1.2" width="5.6" height="2.4" rx=".3" fill="${a}"/><rect x="-2" y="-1.2" width=".7" height="2.4" fill="${b}"/><rect x="-.6" y="-.9" width="1.4" height="1.8" rx=".2" fill="${b2}"/></g>`;
    const [ombra, vero] = $$('.tone');
    ombra.innerHTML = linea('#000', 1.6) + testina('#000', '#000');
    vero.innerHTML = `<rect x="${-10 * w}" y="${-1.8 * w}" width="${5.5 * w}" height="${3.6 * w}" rx="${.5 * w}" fill="#777c80"/><rect x="${-10 * w}" y="${-1.3 * w}" width="${5.5 * w}" height="${.9 * w}" fill="#e9ebec"/>` + linea('#5c6063', 1.7) + linea('#b9bdc0', 1.3) + linea('#fff', .45, -.25) + testina('#8f9497', '#e8261a', '#26282a') + `<circle r="${2.5 * w}" fill="#6f7478"/><circle r="${2 * w}" fill="#d9dcde"/><circle r="${.8 * w}" fill="#8b8f92"/>`;
    $$('.tone').forEach(e => { e.style.setProperty('--px', G.p[0] + 'em'); e.style.setProperty('--py', G.p[1] + 'em'); });
    mira();
  };
  // la puntina segue davvero il solco: dal bordo all'etichetta man mano che il brano avanza
  const mira = () => {
    const { p, c, L, o, n, park } = G, R = o + (n - o) * Player.quota(), x = c[0] - p[0], y = c[1] - p[1], k = Math.hypot(x, y);
    const a = Player.suona() ? Math.atan2(y, x) - Math.acos((L * L + k * k - R * R) / (2 * L * k)) : park / 57.2958;
    $$('.tone').forEach(e => e.style.setProperty('--r', a + 'rad'));
  };

  // display: forma d'onda precalcolata (onde.js), mai analisi dal vivo
  $('#wv').innerHTML = Array.from({ length: 19 }, (_, i) => `<rect x="${21.5 + i * 3.1}" y="49" width="1.7" height="2"/>`).join('');
  const barre = $$('#wv rect');
  let gira = false;
  const onda = () => {
    const on = Player.suona();
    barre.forEach((b, i) => { const s = Math.abs(i - 9), h = 2 + 26 * Player.livello(-s) * (1 - s / 13); b.setAttribute('height', h); b.setAttribute('y', 50 - h / 2); });
    if (on && !calmo.matches) requestAnimationFrame(onda); else gira = false;
  };

  // un disco vola fra lo scaffale e il piatto
  const vola = (i, da, a, easing) => {
    const A = da.getBoundingClientRect(), B = a.getBoundingClientRect(), D = Math.max(B.width, B.height), d = document.createElement('div');
    d.innerHTML = disco('vin', i, 'fly'); const e = d.firstChild;
    e.style.cssText = `left:${B.left + B.width / 2 - D / 2 + scrollX}px;top:${B.top + B.height / 2 - D / 2 + scrollY}px;width:${D}px`;
    document.body.append(e); voli.push(e);
    const x = A.left + A.width / 2 - B.left - B.width / 2, y = A.top + A.height / 2 - B.top - B.height / 2;
    const sx = A.width / D, sy = A.height / D, ex = B.width / D, ey = B.height / D;
    return e.animate([
      { transform: `translate(${x}px,${y}px) scale(${sx},${sy})`, opacity: 1 },
      { transform: `translate(${x * .45}px,${y * .45 - 50}px) scale(${(ex + sx) / 2 * 1.08},${(ey + sy) / 2 * 1.08})`, opacity: 1, offset: .55 },
      { transform: `scale(${ex},${ey})`, opacity: getComputedStyle(a.closest('button') || a).opacity }
    ], { duration: 750, easing, fill: 'both' }).finished.catch(() => {});
  };
  // il vinile scorre dietro la copertina: fuori dalla custodia o di nuovo dentro
  const FUORI = 'translateY(-104%)';
  const sfila = i => vinile(i).animate([{}, { transform: FUORI }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).finished.catch(() => {});
  const infila = i => { const e = vinile(i); e.style.transform = ''; e.animate([{ transform: FUORI }, {}], { duration: 380, easing: 'ease-out' }); };
  const sgombra = () => {
    voli.forEach(e => e.remove()); voli = [];
    tasti.forEach((_, i) => { const e = vinile(i); e.getAnimations().forEach(a => a.cancel()); e.style.transform = ''; });
  };
  const posa = i => { sgombra(); posato = i; piatto.innerHTML = disco('vin', i, 'spin') + '<span class="sheen"></span>'; };

  const anima = async (i, attivo) => {
    const vecchio = posato;
    sgombra(); stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await attesa(420); if (!attivo()) return; // il braccio si alza
    if (vecchio >= 0) {
      piatto.innerHTML = '';
      vinile(vecchio).style.transform = FUORI;
      const ritorno = vola(vecchio, mat, vinile(vecchio), 'ease-in-out');
      await attesa(250); if (!attivo()) return;
      ritorno.then(() => { if (!attivo()) return; voli.shift()?.remove(); tasto(vecchio).classList.remove('out'); infila(vecchio); });
    }
    await sfila(i); if (!attivo()) return;
    const volo = vola(i, vinile(i), mat, 'cubic-bezier(.3,.3,.3,1)'); tasto(i).classList.add('out');
    await volo; if (!attivo()) return;
    posa(i);
  };

  stretto.addEventListener('change', braccio);
  braccio();
  Player.avvia({
    pronto: i => i === posato, anima, posa, scelto: centra,
    disegna() {
      deck.classList.toggle('go', Player.suona()); mira();
      if (!gira) { gira = true; onda(); }
      tasti.forEach((b, i) => { b.classList.toggle('out', i === posato); if (i === Player.cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    },
    tempo() { if (!Player.busy) mira(); }
  });
}
