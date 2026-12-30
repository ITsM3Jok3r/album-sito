'use strict';
// dischi sparsi: nido d'ape senza fine (gli 8 dischi si ripetono), rimpicciolito verso i bordi
{
  const N = 8, SFALSO = [0, 4, 6, 2, 4, 0, 2, 6], K = 1.45, el = $('.sky');
  const f = { x: 0, y: 0 }, t = { x: 0, y: 0 }, v = { x: 0, y: 0 }; // posizione, bersaglio, velocità
  let W = 0, H = 0, D = 0, S = 0, h = 0, raf = 0, ultimo = null, corsa = 0, voluto = null;
  const celle = Array.from({ length: N * N }, (_, n) => { const r = Math.floor(n / N), c = n % N; return { r, c, i: (c + SFALSO[r]) % N % BRANI.length }; });
  el.innerHTML = celle.map(({ i }) => `<button data-i="${i}"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="none" stroke="#fff5" stroke-width="2"/><circle class="arc" cx="50" cy="50" r="48" fill="none" stroke="#fff" stroke-width="2" pathLength="100" stroke-dasharray="0 100"/></svg>${disco('pic', i, 'spin')}<span class="n">${esc(BRANI[i].titolo)}</span></button>`).join('');
  celle.forEach((c, n) => { c.b = el.children[n]; c.n = c.b.lastChild; });

  const giro = (a, m) => a - m * Math.round(a / m);
  const metti = () => {
    const vicini = {};
    for (const c of celle) {
      const x = c.x = giro((c.c + (c.r % 2) / 2) * S - f.x, N * S), y = c.y = giro(c.r * h - f.y, N * h);
      const q = c.q = (x / W * K) ** 2 + (y / H * K) ** 2, m = 1 / Math.sqrt(1 + q), k = (1 + q) ** -1.25;
      const visibile = k > .09 && Math.abs(x * m) < W / 2 + D * k && Math.abs(y * m) < H / 2 + D * k + 90;
      if (!vicini[c.i] || q < vicini[c.i].q) vicini[c.i] = c;
      c.b.style.visibility = visibile ? '' : 'hidden'; if (!visibile) continue;
      c.b.style.transform = `translate(${x * m}px,${y * m}px) scale(${k})`; c.b.style.zIndex = Math.floor(k * 20);
      c.n.style.opacity = Math.max(0, Math.min(1, (k - .5) * 9)); c.n.style.width = D * k + 'px'; c.n.style.transform = `translate(-50%,-50%) scale(${1 / k})`;
    }
    // solo la copia più centrale di ogni disco è raggiungibile da tastiera e lettori di schermo
    for (const c of celle) { const o = vicini[c.i] === c; c.b.classList.toggle('near', o); c.b.tabIndex = o ? 0 : -1; if (o) c.b.removeAttribute('aria-hidden'); else c.b.setAttribute('aria-hidden', 'true'); }
  };
  const passo = () => { raf = 0; const e = calmo.matches ? 1 : ultimo ? .5 : .13; f.x += (t.x - f.x) * e; f.y += (t.y - f.y) * e; metti(); if (Math.abs(t.x - f.x) + Math.abs(t.y - f.y) > .3) muovi(); };
  const muovi = () => raf ||= requestAnimationFrame(passo);
  const centra = i => {
    if (!W) return; metti();
    const c = voluto?.i === i ? voluto : celle.filter(c => c.i === i).sort((a, b) => a.q - b.q)[0];
    voluto = null; t.x = f.x + c.x; t.y = f.y + c.y; muovi();
  };
  const misura = () => {
    W = el.clientWidth; H = el.clientHeight; if (!W) return;
    D = Math.min(W * .42, H * .42); S = D * 1.22; h = S * .88; el.style.setProperty('--d', D + 'px');
    f.x = f.y = t.x = t.y = 0; centra(Math.max(Player.cur, 0)); f.x = t.x; f.y = t.y; metti();
  };

  // sotto gli 8 px è un tocco, oltre è un trascinamento (e il clic va ignorato)
  el.addEventListener('pointerdown', e => { if (!e.isPrimary) return; ultimo = [e.clientX, e.clientY]; corsa = v.x = v.y = 0; });
  el.addEventListener('pointermove', e => {
    if (!ultimo || !e.isPrimary) return;
    const x = e.clientX - ultimo[0], y = e.clientY - ultimo[1]; ultimo = [e.clientX, e.clientY]; corsa += Math.hypot(x, y);
    if (corsa < 8) return;
    if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    v.x = v.x * .6 + x * .4; v.y = v.y * .6 + y * .4; t.x -= x * 1.15; t.y -= y * 1.15; muovi();
  });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { if (!ultimo || !e.isPrimary) return; ultimo = null; if (corsa >= 8) { t.x -= v.x * 9; t.y -= v.y * 9; muovi(); } });
  // se il puntatore esce dall'area prima della cattura, "pointerup" arriva altrove
  addEventListener('pointerup', () => ultimo = null);
  el.addEventListener('click', e => { if (corsa >= 8) e.stopPropagation(); else voluto = celle.find(c => c.b === e.target.closest('button')) || null; corsa = 0; }, true);

  $('.ctl').innerHTML = `<button data-a="prev" aria-label="Precedente">${INDIETRO}</button><button class="big" data-a="tog"></button><button data-a="next" aria-label="Successivo">${AVANTI}</button>`;
  Player.avvia({
    scelto: centra,
    disegna() { celle.forEach(c => { const o = c.i === Player.cur; c.b.classList.toggle('on', o); c.b.classList.toggle('go', o && Player.suona()); }); },
    tempo(p) { $$('.near.on .arc').forEach(a => a.setAttribute('stroke-dasharray', p * 100 + ' 100')); }
  });
  new ResizeObserver(misura).observe(el);
}
