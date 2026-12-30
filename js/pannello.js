'use strict';
// Pannello a riquadri: levette, tempo a barrette e un pomello che sceglie il brano.
{
  const au = Player.au, N = BRANI.length, TACCHE = 72, pomo = $('.pomo'), barre = $('.barre'), leva = $('[data-a=leva]'), bis = $('[data-a=bis]');
  const due = n => String(n).padStart(2, '0');
  $('.barre>i').innerHTML = '<u></u>'.repeat(TACCHE); const tacche = $$('.barre u');
  $('.lista').innerHTML = BRANI.map((b, i) => `<button data-i="${i}"><small>${due(i + 1)}</small><span>${esc(b.titolo)}</span><small>${b.onda ? minuti(b.onda.durata) : ''}</small></button>`).join('');
  pomo.setAttribute('aria-valuemax', N);

  // il pomello va da -135 a +135 gradi, una posizione per brano
  const PASSO = 270 / Math.max(1, N - 1), punto = (g, r) => { const a = (g - 90) / 57.2958; return `${130 + r * Math.cos(a)} ${130 + r * Math.sin(a)}`; };
  let messo = -1;
  const gira = x => {
    const g = x * PASSO - 135, i = Math.round(x);
    $('.tacca').setAttribute('transform', `rotate(${g} 130 130)`);
    $('.arco').setAttribute('d', `M${punto(-150, 119)}A119 119 0 ${g + 150 > 180 ? 1 : 0} 1 ${punto(g, 119)}L${punto(g, 129)}`);
    if (messo === i) return; messo = i;
    pomo.setAttribute('aria-valuenow', i + 1); pomo.setAttribute('aria-valuetext', BRANI[i].titolo);
    $('.brano .num').textContent = due(i + 1); $('.tit').textContent = BRANI[i].titolo; $('.grande').textContent = i + 1; $('.brano .cop').innerHTML = copertina(i);
    $('.des').textContent = ALBUM.artista + (BRANI[i].onda ? `, ${minuti(BRANI[i].onda.durata)}` : '');
  };
  let ultimo = null, x = 0, corsa = 0;
  const fermo = () => gira(Math.max(Player.cur, 0));
  const angolo = e => { const b = pomo.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 57.2958; };
  pomo.addEventListener('pointerdown', e => { if (!e.isPrimary) return; Player.sblocca(); ultimo = angolo(e); x = messo; corsa = 0; pomo.setPointerCapture(e.pointerId); });
  pomo.addEventListener('pointermove', e => {
    if (ultimo === null || !e.isPrimary) return;
    const a = angolo(e), d = (a - ultimo + 540) % 360 - 180; ultimo = a; corsa += Math.abs(d);
    x = Math.max(0, Math.min(N - 1, x + d / PASSO)); if (corsa >= 8) gira(x);
  });
  pomo.addEventListener('pointercancel', () => { ultimo = null; fermo(); });
  // girato: si carica al rilascio
  pomo.addEventListener('pointerup', () => {
    if (ultimo === null) return;
    ultimo = null; if (corsa < 8) return;
    if (messo !== Player.cur) Player.carica(messo); else fermo();
  });
  // toccato senza girarlo: play o pausa
  pomo.addEventListener('click', () => { if (corsa < 8) Player.alterna(); corsa = 0; });
  pomo.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (d) { e.preventDefault(); const i = messo + d; if (i >= 0 && i < N) Player.carica(i); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); Player.alterna(); }
  });

  // le barrette si toccano e si trascinano
  let preme = false;
  const cerca = e => { const b = barre.getBoundingClientRect(); Player.vai((e.clientX - b.left) / b.width * Player.durata()); };
  barre.addEventListener('pointerdown', e => { if (!e.isPrimary) return; preme = true; barre.setPointerCapture(e.pointerId); cerca(e); });
  barre.addEventListener('pointermove', e => { if (preme && e.isPrimary) cerca(e); });
  for (const n of ['pointerup', 'pointercancel']) barre.addEventListener(n, () => preme = false);

  let resta = false;
  const levetta = (b, si) => { b.classList.toggle('su', si); b.setAttribute('aria-pressed', si); };
  Player.avvia({
    azioni: {
      leva: Player.alterna,
      bis() { au.loop = !au.loop; levetta(bis, au.loop); },
      resta() { resta = !resta; $('[data-a=resta]').setAttribute('aria-pressed', resta); ore(Player.quota()); },
      lista() { const l = $('.lista'); l.hidden = !l.hidden; $('.righe').setAttribute('aria-expanded', !l.hidden); },
      caso() { const altri = BRANI.map((_, i) => i).filter(i => i !== Player.cur); Player.carica(altri[Math.floor(Math.random() * altri.length)]); }
    },
    scelto: fermo,
    disegna() {
      const va = Player.suona(), i = Player.cur; document.body.classList.toggle('go', va);
      levetta(leva, va); $('span', leva).textContent = va ? 'Play' : 'Pausa'; leva.setAttribute('aria-label', 'Riproduci');
      $('.stato').innerHTML = va ? 'FERMO <b>IN ONDA</b>' : '<b>FERMO</b> IN ONDA';
      $$('.lista button').forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    },
    tempo: p => ore(p)
  });
  function ore(p) {
    const d = Player.durata(), s = Math.floor(resta ? Math.ceil(d - p * d) : p * d), [m, sec] = $$('.ore b');
    m.textContent = due(Math.floor(s / 60)); sec.textContent = due(s % 60); $('[data-a=resta] span').textContent = resta ? 'Tempo rimasto' : 'Tempo trascorso';
    const n = p > 0 ? Math.max(1, Math.round(p * TACCHE)) : 0; tacche.forEach((t, j) => t.classList.toggle('si', j < n));
  }
  fermo();
}
