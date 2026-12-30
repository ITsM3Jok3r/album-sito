'use strict';
// Registratore da tavolo: la forma d'onda scorre sotto l'ago rosso e si trascina, le barrette seguono il volume del brano.
{
  const au = Player.au, PX = 9, app = $('.apparecchio'), str = $('.striscia'), onda = $('.onda'), cifre = $$('.cifre b'), metri = $$('.metro');
  const due = n => String(Math.floor(n)).padStart(2, '0');

  const nastro = i => {
    const d = i < 0 ? 0 : BRANI[i].onda?.durata || Player.durata(), n = Math.round(d * 3);
    const f = n ? picchi(i, n).map((v, j) => `M${j * 3 + 1.5} ${41 - 1 - v * 25}v${2 + v * 50}`).join('') : '';
    let t = '', s = '';
    for (let x = 0; x <= Math.max(d, 60) + 15; x += 15) { s += `<text x="${x * PX}" y="92" text-anchor="middle">${due(x / 60)}:${due(x % 60)}</text>`; for (let k = 5; k <= 10; k++) t += `M${(x + k) * PX} ${k % 5 ? 85 : 83}V${k % 5 ? 90 : 92}`; }
    onda.innerHTML = `<path class="t" d="${t}"/><path class="f" d="${f}"/>${s}`;
  };

  let gira = false, max = 0;
  const db = v => v > 0 ? 20 * Math.log10(v) : -99;
  const misura = (m, v) => { const x = db(v); m.children[1].style.setProperty('--l', Math.max(0, Math.min(100, (x + 40) * 2.5)) + '%'); m.children[2].textContent = x < -40 ? '-∞ dB' : Math.round(x) + ' dB'; };
  const mostra = () => {
    const s = Player.quota() * Player.durata(), l = Player.livello(), va = Player.suona();
    onda.style.transform = `translateX(${-s * PX}px)`;
    [s / 60, s % 60, s * 100 % 100].forEach((v, i) => cifre[i].textContent = due(v));
    max = va ? Math.max(l, max * .992) : 0; misura(metri[0], l); misura(metri[1], max);
  };
  const passo = () => { mostra(); if (Player.suona() && !calmo.matches) requestAnimationFrame(passo); else gira = false; };
  const muovi = () => { if (!gira) { gira = true; passo(); } };

  // trascinare la striscia sposta il brano
  let da = null;
  str.addEventListener('pointerdown', e => { if (!e.isPrimary || Player.cur < 0) return; da = { x: e.clientX, t: au.currentTime }; str.setPointerCapture(e.pointerId); });
  str.addEventListener('pointermove', e => { if (da && e.isPrimary) Player.vai(da.t - (e.clientX - da.x) / PX); });
  for (const n of ['pointerup', 'pointercancel']) str.addEventListener(n, () => da = null);

  $('.brani').innerHTML = BRANI.map((b, i) => `<button data-i="${i}">${copertina(i)}<span>${esc(b.titolo)}<small>${b.onda ? minuti(b.onda.durata) : ''}</small></span></button>`).join('');
  Player.avvia({
    azioni: {
      meno: () => Player.vai(au.currentTime - 10), piu: () => Player.vai(au.currentTime + 10), capo: () => Player.vai(0),
      stop() { if (Player.suona()) Player.alterna(); Player.vai(0); },
      bis() { au.loop = !au.loop; $('[data-a=bis]').setAttribute('aria-pressed', au.loop); },
      caso() { const altri = BRANI.map((_, i) => i).filter(i => i !== Player.cur); Player.carica(altri[Math.floor(Math.random() * altri.length)]); },
      cop() { $('[data-a=cop]').setAttribute('aria-pressed', $('.schermo').classList.toggle('foto')); }
    },
    scelto(i) { da = null; max = 0; nastro(i); $('.schermo .cop').innerHTML = copertina(i); },
    disegna() {
      const i = Player.cur, va = Player.suona(); app.classList.toggle('va', va);
      $('.modo').textContent = va ? 'PLAY' : i >= 0 && au.currentTime > 0 ? 'PAUSA' : 'STOP';
      $('.num').textContent = `${Math.max(i, 0) + 1}/${BRANI.length}`; $('.dur').textContent = i < 0 ? `${BRANI.length} brani` : minuti(Player.durata());
      $$('.brani button').forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    },
    tempo: () => { if (!gira) muovi(); }
  });
  nastro(-1); $('.schermo .cop').innerHTML = copertina(0);
}
