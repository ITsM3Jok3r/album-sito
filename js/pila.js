'use strict';
// Pila di custodie viste di taglio, senza fine. Quella scelta ruota e mostra la copertina, le altre si spostano.
{
  const el = $('.pozzo'), N = BRANI.length, COPIE = N * 2;
  let W = 0, H = 0, s = 0, pos = 0, meta = 0, ap = 0, aperta = false, scelta = -1, raf = 0, ultimo = null, corsa = 0, v = 0, voluta = -1;
  $('.pila').innerHTML = Array.from({ length: COPIE }, (_, k) => { const i = k % N, c = tinta(i); return `<button data-i="${i}" style="--c:${c};--f:${scura(c) ? '#fff' : '#111'}"><span class="su">${copertina(i)}</span><span class="giu">${copertina(i)}</span><span class="dorso"><b>${esc(BRANI[i].titolo)}</b> ${esc(ALBUM.artista)}</span></button>`; }).join('');
  const pezzi = $$('.pila button').map(b => ({ b, su: $('.su', b), giu: $('.giu', b) }));
  const giro = a => a - COPIE * Math.round(a / COPIE);

  const metti = () => {
    const spinta = Math.max(0, W * .43 + 34 - s);
    pezzi.forEach((p, k) => {
      const r = giro(k - pos), a = k === scelta ? ap : 0, d = scelta < 0 ? 0 : giro(k - scelta);
      const y = r * s + (k === scelta ? 0 : Math.sign(d) * ap * spinta), vis = Math.abs(y) < H * 1.1;
      p.b.style.visibility = vis ? '' : 'hidden'; if (!vis) return;
      p.b.style.transform = `translate3d(0,${y}px,${a * W * .02}px) scale(${1 - .16 * a}) rotateZ(${-90 * a}deg) translateY(${a * W / 2}px) rotateX(${-90 * a}deg)`;
      p.su.style.visibility = a > 0 || y > 0 ? 'inherit' : 'hidden'; p.giu.style.visibility = a > 0 || y <= 0 ? 'inherit' : 'hidden';
      p.b.style.setProperty('--o', 1 - a);
      const vicina = Math.abs(r) <= N / 2 && r !== -N / 2; p.b.tabIndex = vicina ? 0 : -1; if (vicina) p.b.removeAttribute('aria-hidden'); else p.b.setAttribute('aria-hidden', 'true');
    });
  };
  const passo = () => {
    raf = 0; const e = calmo.matches ? 1 : ultimo !== null ? .5 : .13, m = aperta ? 1 : 0;
    pos += (meta - pos) * e; ap += (m - ap) * (calmo.matches ? 1 : .11);
    if (Math.abs(m - ap) < .002) ap = m; if (Math.abs(meta - pos) < .001) pos = meta;
    if (!ap && !aperta) scelta = -1;
    metti(); if (pos !== meta || ap !== m) muovi();
  };
  const muovi = () => raf ||= requestAnimationFrame(passo);
  const apri = i => {
    const k = voluta >= 0 && voluta % N === i ? voluta : [i, i + N].sort((a, b) => Math.abs(giro(a - pos)) - Math.abs(giro(b - pos)))[0];
    voluta = -1; if (k !== scelta) ap = 0; scelta = k; aperta = true; meta = pos + giro(k - pos); muovi();
  };
  const scorri = n => { aperta = false; meta += n; muovi(); };
  const misura = () => {
    W = Math.min(el.clientWidth * .82, 430, el.clientHeight * .66); H = el.clientHeight; if (!W) return;
    s = W * .265; el.style.setProperty('--w', W + 'px'); el.style.setProperty('--t', Math.max(20, W * .058) + 'px'); metti();
  };

  el.addEventListener('pointerdown', e => { if (!e.isPrimary) return; ultimo = e.clientY; corsa = v = 0; });
  el.addEventListener('pointermove', e => {
    if (ultimo === null || !e.isPrimary) return;
    const d = e.clientY - ultimo; ultimo = e.clientY; corsa += Math.abs(d); if (corsa < 8) return;
    if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    v = v * .6 + d * .4; scorri(-d / s);
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (ultimo === null) return; ultimo = null; if (corsa >= 8) { meta = Math.round(meta - v * 9 / s); muovi(); } });
  el.addEventListener('wheel', e => { e.preventDefault(); scorri((e.deltaMode ? e.deltaY * 30 : e.deltaY) / s / 2); }, { passive: false });
  el.addEventListener('click', e => { if (corsa >= 8) e.stopPropagation(); else voluta = pezzi.findIndex(p => p.b === e.target.closest('button')); corsa = 0; }, true);

  $('.ctl').innerHTML = `<button data-a="prev" aria-label="Precedente">${INDIETRO}</button><button class="big" data-a="tog"></button><button data-a="next" aria-label="Successivo">${AVANTI}</button>`;
  Player.avvia({ scelto: apri, tocco(i) { if (i !== Player.cur) Player.carica(i); else if (!aperta) apri(i); else Player.alterna(); } });
  // Chromium non assegna il tocco alla custodia ruotata di 90 gradi: lo riceve lo sfondo, quindi si guarda la posizione
  el.addEventListener('click', e => {
    if (!aperta || e.target.closest('button')) return;
    const b = el.getBoundingClientRect(), m = W * .43;
    if (Math.abs(e.clientX - b.left - b.width / 2) < m && Math.abs(e.clientY - b.top - b.height / 2) < m) Player.alterna();
  });
  new ResizeObserver(misura).observe(el);
}
