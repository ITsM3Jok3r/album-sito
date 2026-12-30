'use strict';
// Giradischi portatile che incide: il braccio di sinistra scava i solchi, poi quello di destra li legge.
{
  const stage = $('.stage'), lp = $('.lp');
  const Y = .407; // schiacciamento del piano del disco
  let posato = -1;

  const parole = ALBUM.titolo.split(' '), meta = Math.floor(parole.length / 2);
  if (meta) $('h1').innerHTML = `<span>${esc(parole.slice(0, meta).join(' '))}</span> ${esc(parole.slice(meta).join(' '))}`;

  const el = (cx, cy, rx, ry, c, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" ${x}/>`, pa = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
  const re = (x, y, w, h, r, c, y2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${y2}/>`, linea = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const grad = (id, a, x = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${x}>${a.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;

  // corpo: guscio bianco sotto, coperchio arancione sopra, griglia dell'altoparlante che segue la musica
  const FESSURE = 11, alte = i => 86 * Math.sqrt(1 - ((i - 5) / 5.7) ** 2);
  $('.corpo').innerHTML = `<defs>${grad('piano', [[0, '#ff8354'], [1, '#ee5a24']])}${grad('fronte', [[0, '#e85320'], [1, '#d94714']])}${grad('guscio', [[0, '#f6f5f3'], [1, '#d8d5d1']])}<radialGradient id="ombra"><stop offset=".55" stop-color="#6b5b4a" stop-opacity=".5"/><stop offset="1" stop-color="#6b5b4a" stop-opacity="0"/></radialGradient></defs>`
    + el(500, 838, 570, 60, 'url(#ombra)')
    + pa('M32 610H968L974 640V800Q970 850 922 850H78Q30 850 26 800V640z', 'url(#fronte)')
    + pa('M26 642Q30 634 40 634H330C392 634 376 726 446 726H974V800Q970 850 922 850H78Q30 850 26 800z', 'url(#guscio)') + linea('M28 640Q32 634 40 634H330C392 634 376 726 446 726H972', '#fff', 4)
    + pa('M178 330H842Q868 330 874 350L968 604Q974 626 950 626H50Q26 626 32 604L126 350Q132 330 158 330z', 'url(#piano)') + linea('M46 622H954', '#ff9a73', 4)
    + Array.from({ length: FESSURE }, (_, i) => re(134 + i * 16, 742 - alte(i), 8, alte(i) * 2, 4, '#1c1b1a', 'class="fes"')).join('')
    + el(480, 474, 306, 125, '#c23f10') + el(480, 466, 300, 122, '#0c0c0d') + el(480, 452, 296, 120, '#1f1f21')
    + re(60, 334, 0, 0, 0, '#000') + re(150, 334, 190, 16, 8, '#1d1d1f') // rotaia
    + el(890, 372, 46, 20, '#c23f10') + re(850, 346, 80, 26, 6, '#e85320') + el(890, 346, 40, 17, '#ff8354')
    + el(800, 588, 62, 32, '#c23f10') + pa('M744 562V580Q744 608 800 608T856 580V562z', '#cfcac3') + Array.from({ length: 13 }, (_, i) => linea(`M${747 + i * 8.8} ${570 + 17 * Math.sqrt(1 - ((i - 6) / 6.6) ** 2)}v18`, '#f7f5f2', 4)).join('') + el(800, 560, 56, 28, '#f7f5f2') + el(800, 558, 40, 19, '#fff')
    + el(906, 596, 9, 5, '#7a2708', 'class="spia"');
  const fessure = $$('.fes');
  $('.perno').innerHTML = el(480, 440, 34, 14, '#c23f10') + el(480, 435, 34, 14, '#ff7a49') + pa('M462 400V432Q480 442 498 432V400z', '#e85320') + el(480, 400, 18, 7.5, '#ff9a73');

  // carrello e testa che incide
  $('.piede').innerHTML = pa('M112 296H168L186 356H94z', '#1d1d1f') + re(84, 350, 112, 14, 5, '#34353a');
  $('.taglia').innerHTML = linea('M140 300H300', '#1d1d1f', 74) + linea('M140 300H300', '#2d2e32', 62)
    + [278, 292, 306].map((y, i) => [0, 1, 2].map(j => linea(`M${150 + j * 32 + i * 6} ${y}h14`, '#e4dfd8', 6)).join('')).join('')
    + re(150, 322, 92, 26, 6, '#e9e6e2') + re(238, 327, 26, 16, 4, '#fff') + re(262, 331, 22, 8, 3, '#ee5a24')
    + `<circle cx="310" cy="300" r="82" fill="#1d1d1f"/><circle cx="310" cy="300" r="74" fill="#2d2e32"/><circle cx="310" cy="300" r="54" fill="#111"/><circle cx="310" cy="300" r="47" fill="#3b2a22"/><circle cx="310" cy="300" r="34" fill="#17120f"/>`
    + [45, 135, 225, 315].map(a => `<circle cx="${310 + 64 * Math.cos(a / 57.3)}" cy="${300 + 64 * Math.sin(a / 57.3)}" r="5" fill="#0c0c0d"/>`).join('')
    + pa('M388 286l52-16 26 2-2 14-24-2-48 24z', '#1d1d1f') + linea('M310 300V400', '#c9c6c2', 7) + re(294, 384, 32, 16, 6, '#fff') + linea('M310 400V424', '#8d8a86', 4)
    + `<circle cx="140" cy="300" r="15" fill="#d8d5d1"/>`;

  // braccio di lettura, visto dall'alto e steso lungo x dal perno
  const braccio = (c, c2) => `<svg viewBox="-80 -80 600 160">` + pa('M-46-30H30L262-26 372-10V34L250 24 20 32H-46Q-58 32-58 1T-46-30z', c) + re(362, -26, 84, 68, 8, c2) + re(388, -58, 14, 40, 6, c2) + (c2 === '#4b4c52' ? re(384, -10, 40, 34, 4, '#1d1d1f') + `<circle r="17" fill="#6a6b72"/>` : '') + '</svg>';
  $('.b0').innerHTML = $('.b1').innerHTML = braccio('#1d1d1f', '#1d1d1f'); $('.b2').innerHTML = braccio('#3b3c41', '#4b4c52');
  const L = 410, dx = 480 - 890, dy = (440 - 345) / Y, k = Math.hypot(dx, dy);
  const mira = () => {
    const R = 268 + (134 - 268) * Player.quota(), a = Player.suona() ? Math.atan2(dy, dx) - Math.acos((L * L + k * k - R * R) / (2 * L * k)) : Math.PI / 2;
    stage.style.setProperty('--r', a + 'rad');
  };

  $('.buste').innerHTML = BRANI.map((b, i) => `<button data-i="${i}"><span class="busta"><i></i>${copertina(i)}</span>${esc(b.titolo)}</button>`).join('');
  const buste = $$('.buste button'), [prec, , succ] = $$('.ctl button'); prec.innerHTML = INDIETRO; succ.innerHTML = AVANTI;

  let batte = false;
  const griglia = () => {
    fessure.forEach((f, i) => { const v = Player.livello(-Math.abs(i - 5)), h = alte(i) * (Player.suona() ? .35 + .65 * v : 1); f.setAttribute('y', 742 - h); f.setAttribute('height', h * 2); });
    if (Player.suona() && !calmo.matches) requestAnimationFrame(griglia); else batte = false;
  };
  const vinile = i => `<i class="liscio"></i><i class="etich">${copertina(i)}</i>`;
  const pulisci = () => { stage.classList.remove('giu', 'incide', 'nuovo', 'timbro'); stage.style.removeProperty('--cx'); $$('.truciolo').forEach(e => e.remove()); lp.getAnimations().filter(a => !a.animationName).forEach(a => a.cancel()); };
  const truciolo = n => {
    const e = document.createElement('span'); e.className = 'truciolo'; stage.append(e);
    const x = 22 + n * 1.3; e.style.cssText = `left:${x}em;top:42em`;
    e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${-4 - n % 3 * 3}em,${-9 - n % 4 * 2}em) rotate(${200 + n * 40}deg)`, offset: .45 }, { transform: `translate(${-8 - n % 3 * 5}em,${14 + n % 4 * 3}em) rotate(${500 + n * 60}deg)`, opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'both' }).finished.then(() => e.remove(), () => {});
  };

  Player.avvia({
    pronto: i => i === posato,
    posa(i) { pulisci(); if (posato !== i || !lp.firstChild || lp.dataset.i !== String(i)) lp.innerHTML = vinile(i); lp.dataset.i = i; posato = i; },
    async anima(i, attivo) {
      pulisci(); stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const passo = async ms => { await attesa(ms); return attivo(); };
      if (lp.firstChild) { lp.style.animationPlayState = 'paused'; lp.animate({ opacity: [1, 0] }, { duration: 260, fill: 'forwards' }); }
      posato = -1; stage.style.setProperty('--cx', '-9em');
      buste.forEach((b, j) => b.classList.toggle('out', j === i));
      if (!await passo(300)) { lp.style.animationPlayState = ''; return; }
      pulisci(); lp.style.animationPlayState = ''; stage.style.setProperty('--cx', '-9em');
      stage.classList.add('nuovo'); lp.innerHTML = vinile(i); lp.dataset.i = i;
      lp.animate({ opacity: [0, 1], translate: ['0 -40em', '0 0'] }, { duration: 300, easing: 'ease-in' });
      if (!await passo(280)) return;
      stage.classList.add('giu'); if (!await passo(430)) return; // la testa scende
      stage.classList.add('incide'); stage.style.setProperty('--cx', '3em');
      for (let n = 0; n < 9; n++) { truciolo(n); if (!await passo(105)) return; }
      stage.classList.remove('giu'); stage.classList.add('timbro'); // si alza e compare l'etichetta
      await attesa(380);
    },
    disegna() {
      stage.classList.toggle('go', Player.suona()); mira();
      if (!batte) { batte = true; griglia(); }
      $('.spia').setAttribute('fill', Player.suona() ? '#fff3b0' : '#7a2708');
      buste.forEach((b, j) => { b.classList.toggle('out', j === Player.cur); if (j === Player.cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    },
    tempo() { if (!Player.busy) mira(); }
  });
}
