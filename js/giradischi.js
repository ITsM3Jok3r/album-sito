'use strict';
{
  const au = Player.au, piatto = $('#piatto'), mat = $('.mat'), deck = $('.deck'), stage = $('.stage');
  const meta = Math.ceil(BRANI.length / 2), codice = i => (i < meta ? 'A' : 'B') + (i % meta + 1); // lato e traccia, come su un LP
  let posato = -1, voli = [];

  $('.shelf').innerHTML = BRANI.map((b, i) => `<button data-i="${i}"><span class="slot">${disco('vin', i)}</span><b>${codice(i)}</b>${esc(b.titolo)}</button>`).join('');
  const tasto = i => $(`.shelf [data-i="${i}"]`), posto = i => $('.slot', tasto(i));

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

  // display: tacche di avanzamento e forma d'onda precalcolata (onde.js), mai analisi dal vivo
  $('#tk').innerHTML = Array.from({ length: 48 }, (_, i) => `<rect x="49" y="4" width="2" height="6" fill="#fff" transform="rotate(${i * 7.5} 50 50)"/>`).join('');
  $('#wv').innerHTML = Array.from({ length: 19 }, (_, i) => `<rect x="${21.5 + i * 3.1}" y="49" width="1.7" height="2"/>`).join('');
  const tacche = $$('#tk rect'), barre = $$('#wv rect');
  let gira = false;
  const onda = () => {
    const on = Player.suona(), l = BRANI[Player.cur]?.onda?.livelli, t = Math.floor(au.currentTime * 25);
    barre.forEach((b, i) => { const s = Math.abs(i - 9), h = on && l ? 2 + 26 * (parseInt(l[Math.max(0, t - s)] || '0', 36) / 35) * (1 - s / 13) : 2; b.setAttribute('height', h); b.setAttribute('y', 50 - h / 2); });
    if (on && !calmo.matches) requestAnimationFrame(onda); else gira = false;
  };

  // un disco vola fra lo scaffale e il piatto
  const vola = (i, da, a) => {
    const A = da.getBoundingClientRect(), B = a.getBoundingClientRect(), d = document.createElement('div');
    d.innerHTML = disco('vin', i, 'fly'); const e = d.firstChild;
    e.style.cssText = `left:${B.left + scrollX}px;top:${B.top + scrollY}px;width:${B.width}px`;
    document.body.append(e); voli.push(e);
    const x = A.left - B.left, y = A.top - B.top, s = A.width / B.width, sy = A.height / B.width, ey = B.height / B.width;
    return e.animate([
      { transform: `translate(${x}px,${y}px) scale(${s},${sy})` },
      { transform: `translate(${x * .45}px,${y * .45 - 50}px) scale(${(1 + s) / 2 * 1.08},${(ey + sy) / 2 * 1.08})`, offset: .55 },
      { transform: `scale(1,${ey})` }
    ], { duration: 750, easing: 'ease-in-out', fill: 'both' }).finished.catch(() => {});
  };
  const sgombra = () => { voli.forEach(e => e.remove()); voli = []; };
  const posa = i => { sgombra(); posato = i; piatto.innerHTML = disco('vin', i, 'spin') + '<span class="sheen"></span>'; };

  const anima = async (i, attivo) => {
    const vecchio = posato;
    sgombra(); stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await attesa(420); if (!attivo()) return; // il braccio si alza
    if (vecchio >= 0) {
      piatto.innerHTML = '';
      const ritorno = vola(vecchio, mat, posto(vecchio));
      await attesa(250); if (!attivo()) return;
      ritorno.then(() => { if (attivo()) tasto(vecchio).classList.remove('out'); });
    }
    tasto(i).classList.add('out');
    await vola(i, posto(i), mat); if (!attivo()) return;
    if (vecchio >= 0) { await attesa(260); if (!attivo()) return; }
    posa(i);
  };

  stretto.addEventListener('change', braccio);
  braccio();
  Player.avvia({
    pronto: i => i === posato, anima, posa,
    disegna() {
      deck.classList.toggle('go', Player.suona()); mira();
      if (!gira) { gira = true; onda(); }
      $('#cd').textContent = Player.cur < 0 ? '--' : codice(Player.cur);
      $$('.shelf button').forEach((b, i) => { b.classList.toggle('out', i === posato); if (i === Player.cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    },
    tempo(p) { if (!Player.busy) mira(); tacche.forEach((b, j) => b.setAttribute('opacity', j < p * 48 ? 1 : .28)); }
  });
}
