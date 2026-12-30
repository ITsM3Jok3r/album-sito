'use strict';
// Programma da computer anni '90: i menu funzionano, la finestra si trascina, i brani sono icone sulla scrivania.
{
  const win = $('#lettore'), onda = $('.onda'), info = $('.info');
  const totale = BRANI.reduce((s, b) => s + (b.onda?.durata || 0), 0), due = s => minuti(s).padStart(5, '0');
  $('#tot').textContent = `Totale: ${due(totale)} m:s`;
  $('.icone').innerHTML = BRANI.map((b, i) => `<button data-i="${i}">${copertina(i)}<span>${esc(b.titolo)}</span></button>`).join('');
  $('.fondo').setAttribute('d', 'M100 0V340M267 0V340M433 0V340M0 85H600M0 255H600');

  const vista = c => { win.classList.toggle('vcop', c); segni(); };
  const menu = [
    ['Disco', BRANI.map((b, i) => [`${i + 1}. ${b.titolo}`, `data-i="${i}"`])],
    ['Vista', [['Forma d\'onda', 'data-a="vonda"'], ['Copertina', 'data-a="vcop"']]],
    ['Opzioni', [['Ripeti il brano', 'data-a="ripeti"'], ['Brano a caso', 'data-a="caso"']]],
    ['Aiuto', [['Informazioni', 'data-a="info"']]]
  ];
  $('.menu').innerHTML = menu.map(([n, v]) => `<div><button aria-expanded="false" data-menu>${n}</button><div class="tendina" hidden>${v.map(([t, a]) => `<button ${a}>${esc(t)}</button>`).join('')}</div></div>`).join('');
  const segni = () => { const c = win.classList.contains('vcop'); for (const [a, si] of [['vonda', !c], ['vcop', c], ['ripeti', Player.au.loop]]) { const b = $(`.tendina [data-a=${a}]`); b.setAttribute('role', 'menuitemcheckbox'); b.setAttribute('aria-checked', si); } };
  const chiudi = tranne => $$('[data-menu]').forEach(b => { const si = b === tranne && b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', si); b.nextElementSibling.hidden = !si; });
  document.addEventListener('click', e => chiudi(e.target.closest('[data-menu]')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { chiudi(); info.hidden = true; } });

  // un tocco sull'onda sposta il brano
  const cerca = e => { const b = onda.getBoundingClientRect(); Player.vai((e.clientX - b.left) / b.width * Player.durata()); };
  let preme = false;
  onda.addEventListener('pointerdown', e => { preme = true; if (Player.cur >= 0) cerca(e); });
  onda.addEventListener('pointermove', e => { if (preme) cerca(e); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => preme = false);

  // finestra trascinabile dalla barra del titolo, senza farla uscire dallo schermo
  { const barra = $('.barra', win); let da = null, x = 0, y = 0;
    barra.addEventListener('pointerdown', e => { if (!e.isPrimary || e.target.closest('button,a')) return; const b = win.getBoundingClientRect(); da = { x: e.clientX - x, y: e.clientY - y, sx: x - b.left, dx: x + innerWidth - b.right, su: y - b.top, giu: y + innerHeight - b.top - 44 }; barra.setPointerCapture(e.pointerId); });
    barra.addEventListener('pointermove', e => { if (!da) return; x = Math.max(da.sx, Math.min(da.dx, e.clientX - da.x)); y = Math.max(da.su, Math.min(da.giu, e.clientY - da.y)); win.style.transform = `translate(${x}px,${y}px)`; });
    for (const n of ['pointerup', 'pointercancel']) barra.addEventListener(n, () => da = null);
    addEventListener('resize', () => { x = y = 0; win.style.transform = ''; }); }

  Player.avvia({
    azioni: {
      stop() { if (Player.suona()) Player.alterna(); Player.vai(0); },
      riduci: () => win.classList.toggle('ridotta'), ingrandisci: () => { win.style.transform = ''; document.body.classList.toggle('larga'); dispatchEvent(new Event('resize')); },
      vonda: () => vista(false), vcop: () => vista(true),
      ripeti() { Player.au.loop = !Player.au.loop; segni(); },
      caso() { const altri = BRANI.map((_, i) => i).filter(i => i !== Player.cur); Player.carica(altri[Math.floor(Math.random() * altri.length)]); },
      info() { info.hidden = false; $('.b', info).focus(); }, ok: () => info.hidden = true
    },
    scelto(i) {
      const n = 300, a = picchi(i, n).map((v, j) => 3 + v * 125 * (.82 + .18 * Math.sin(j * 12.9898) ** 2));
      $('.forma').setAttribute('d', 'M0 170' + a.map((v, j) => `L${j * 2} ${170 - v}L${j * 2 + 1} ${170 - v * .8}`).join('') + 'L600 170' + a.map((v, j) => `L${j * 2} ${170 + v * .92}L${j * 2 + 1} ${170 + v * .7}`).reverse().join('') + 'Z');
      $('.cop').innerHTML = copertina(i); win.classList.remove('ridotta');
    },
    disegna() { $$('.icone button').forEach((b, j) => { if (j === Player.cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); },
    tempo(p) { onda.style.setProperty('--x', p * 100 + '%'); $('#trk').textContent = `Brano: ${due(p * Player.durata())} m:s`; }
  });
  $('.forma').setAttribute('d', 'M0 168H600V172H0z'); segni();
}
