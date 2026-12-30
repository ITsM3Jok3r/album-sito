'use strict';
// Lettore disegnato a mano: il CD al posto della ghiera, gli auricolari L e R sono precedente e successivo.
{
  const au = Player.au, scena = $('.scena'), vetro = $('.vetro'), cd = $('.cd');
  const t = (d, w = 3, c = '#0e0c0b', f = 'none', x = '') => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const filo = d => t(d, 15, '#0e0c0b') + t(d, 10, '#dcd6cc') + t(d, 3, '#fffaf0', 'none', 'transform="translate(-2 -1)" opacity=".8"');

  $('.disegno').innerHTML = filo('M120-620C120-250 170-60 262-34 340-8 390 60 389 152') + t('M382 145l15-1 1 30-17 1z', 3, '#0e0c0b', '#dcd6cc') + t('M377 172q12-4 26 0l1 50h-28z', 3, '#0e0c0b', '#e8e3da') + t('M383 178v38', 3, '#fff')
    + filo('M45 520C62 550 58 580 52 612') + filo('M48 645C44 700 24 760-14 806-70 880-160 960-260 1100') + filo('M511 660C506 742 440 772 372 812 300 850 240 900 200 966 170 1020 150 1100 140 1300')
    + t('M31 612q18-4 34 0l1 34q-18 3-36 0z', 3, '#0e0c0b', '#e8e3da')
    + '<path d="M104 236h350v560q0 14-16 14H120z" fill="#0004" transform="translate(10 8)"/>'
    + t('M122 218q150-2 295 1 30 2 31 30 3 250 4 515 0 32-32 34-150 2-298 1-30-1-32-32-1-260 2-518 1-30 30-31z', 5, '#0e0c0b', '#1b1b1f') + t('M110 246q-2 240-3 512 2 22 18 26 150 4 300-1 13-4 12-26-1-250-5-508-4-14-20-15-140-2-284 0-16 2-18 12z', 2, '#0e0c0b', '#2f302b')
    + t('M119 243q150-3 300 1 3 130 4 252-2 8-10 8-146 1-288 0-7-1-8-9-1-130 2-252z', 3, '#0e0c0b', '#191a1f') + t('M130 252q140-2 280 1 1 104 1 214-140 2-282 0-1-110 1-215z', 2.5, '#0e0c0b', '#24221d')
    + t('M100 262q3-26 24-31M141 233q22-3 41-2', 2.5, '#cfcbc4') + t('M386 791q20 1 32-3 16-5 24-22', 2.5, '#cfcbc4') + t('M354 496l57-2', 2.5, '#cfcbc4')
    + t('M136 482h20M136 488h20M136 494h13', 2.5, '#cfcbc4')
    + '<circle cx="273" cy="622" r="108" fill="#24251f"/>' + t('M172 612q4-88 98-92 98 2 104 98 0 96-98 104-102-2-104-110z', 5, '#0e0c0b', '#111110') + t('M170 596q8-44 42-62', 2.5, '#cfcbc4');
  const aur = (lato, k) => `<g transform="${k < 0 ? 'translate(100 0) scale(-1 1)' : ''}">` + t('M7 44C8 14 30 4 52 6 82 9 92 30 91 48 89 72 70 84 50 87L56 190q-10 7-22 4L16 92Q4 70 7 44z', 3.5, '#0e0c0b', '#dcd6cc') + t('M52 6C82 9 92 30 91 48 89 72 70 84 50 87 74 66 74 28 52 6z', 0, '#0000', '#bfae94') + t('M16 40q4-22 26-26', 4, '#fff') + t('M27 100l12 82', 4, '#fff') + t('M37 34q12-6 22 0 2 8-1 11-11 5-21 0-3-6 0-11z', 2, '#0e0c0b', '#14110f') + t('M34 194q12 3 22-4l1 14q-10 6-20 4z', 3, '#0e0c0b', '#e8e3da') + `</g><text x="${k < 0 ? 18 : 82}" y="46" font-size="17" text-anchor="middle" fill="#14110f" font-weight="600">${lato}</text>`;
  $('.sx svg').innerHTML = aur('L', 1); $('.dx svg').innerHTML = aur('R', -1);
  $('.elenco').innerHTML = BRANI.map((b, i) => `<button data-i="${i}">${esc(b.titolo)}</button>`).join('');
  const mostra = si => vetro.classList.toggle('lista', si);

  // il CD: un tocco è play/pausa, girarlo sposta il brano
  let ultimo = null, corsa = 0, resto = 0;
  const angolo = e => { const b = cd.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 57.3; };
  cd.addEventListener('pointerdown', e => { if (!e.isPrimary) return; ultimo = angolo(e); corsa = resto = 0; });
  cd.addEventListener('pointermove', e => {
    if (ultimo === null || !e.isPrimary) return;
    const a = angolo(e), d = (a - ultimo + 540) % 360 - 180; ultimo = a; corsa += Math.abs(d); if (corsa < 14) return;
    if (!cd.hasPointerCapture(e.pointerId)) cd.setPointerCapture(e.pointerId);
    resto += d; const n = Math.trunc(resto / 9); if (n) { resto -= n * 9; Player.vai(au.currentTime + n * Player.durata() / 120); }
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => ultimo = null);
  cd.addEventListener('click', e => { if (corsa >= 14) { e.preventDefault(); e.stopPropagation(); } corsa = 0; });

  let messo = -2;
  Player.avvia({
    azioni: { elenco: () => mostra(!vetro.classList.contains('lista')) },
    scelto: () => mostra(false),
    disegna() {
      const i = Player.cur, k = Math.max(i, 0); scena.classList.toggle('go', Player.suona());
      if (!$('.spin', cd) || messo !== i) { messo = i; cd.innerHTML = `<span class="spin">${copertina(k)}</span><i class="r"></i>`; }
      if (i >= 0) { const c = tinta(i); vetro.style.setProperty('--c', c); vetro.style.setProperty('--f', scura(c) ? '#fff' : '#17110a'); }
      $('.stato').innerHTML = Player.suona() || Player.busy ? PAUSA : PLAY;
      $$('.elenco button').forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
  });
  mostra(true);
}
