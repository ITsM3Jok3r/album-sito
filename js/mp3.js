'use strict';
{
  const au = Player.au, pad = $('.pad'), menu = $('.mid'), ascolto = $('.np');
  let sel = 0, coperta = -1;
  $('.list').innerHTML = BRANI.map((b, i) => `<button data-i="${i}"><span>${esc(b.titolo)}</span><span aria-hidden="true"></span></button>`).join('');
  $('.pad .l').innerHTML = INDIETRO; $('.pad .r').innerHTML = AVANTI;
  const righe = $$('.list button');

  const punta = i => { i = Math.max(0, Math.min(BRANI.length - 1, i)); if (i !== sel || !$('.pv').firstChild) $('.pv').innerHTML = copertina(i); sel = i; righe.forEach((b, j) => b.classList.toggle('on', j === sel)); };
  const mostra = si => { ascolto.hidden = !si; menu.hidden = si; $('#hd').textContent = si ? 'In ascolto' : ALBUM.titolo; };
  const scegli = i => { if (i !== Player.cur) Player.carica(i); else if (au.paused) Player.alterna(); mostra(true); };

  // ghiera: ruotando si scorre la lista, o il brano se è in ascolto
  let ultimo = null, resto = 0, corsa = 0;
  const angolo = e => { const b = pad.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 57.3; };
  pad.addEventListener('pointerdown', e => { if (!e.isPrimary) return; corsa = resto = 0; ultimo = e.target.closest('.k') ? null : angolo(e); });
  pad.addEventListener('pointermove', e => {
    if (ultimo === null || !e.isPrimary) return;
    const a = angolo(e), d = (a - ultimo + 540) % 360 - 180; ultimo = a; resto += d; corsa += Math.abs(d);
    if (corsa <= 12) return;
    if (!pad.hasPointerCapture(e.pointerId)) pad.setPointerCapture(e.pointerId);
    const n = Math.trunc(resto / 26); if (!n) return; resto -= n * 26;
    if (menu.hidden) Player.vai(au.currentTime + n * Player.durata() / 40); else punta(sel + n);
  });
  for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => ultimo = null);
  pad.addEventListener('click', e => { if (corsa > 12) e.stopPropagation(); corsa = 0; }, true);

  Player.avvia({
    tocco: scegli, scelto: punta,
    azioni: { menu: () => mostra(false), ok: () => menu.hidden ? Player.alterna() : scegli(sel) },
    disegna() {
      const i = Player.cur, suona = Player.suona();
      righe.forEach((b, j) => b.classList.toggle('now', j === i));
      $('.mp3').classList.toggle('play', suona);
      $('#st').innerHTML = i < 0 ? '' : suona ? PLAY : PAUSA;
      $('#nn').textContent = i < 0 ? '' : `${i + 1} di ${BRANI.length}`;
      if (i >= 0 && i !== coperta) { $('.cv').innerHTML = copertina(i); coperta = i; }
    }
  });
  punta(0); mostra(false);
}


// circuiti a vista del lettore trasparente
{const ci=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,st=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const G='#2fa577',D='#1f8460',K='#3a3d47',q=(x,y,w,h,c,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/>`,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const chip=(x,y,w,h)=>rep(Math.floor(w/7),i=>q(x+3+i*7,y-4,3,h+8,'#e8ecec'))+rep(Math.floor(h/7),i=>q(x-4,y+3+i*7,w+8,3,'#e8ecec'))+q(x,y,w,h,K,1)+q(x+4,y+4,w-8,h-8,'#4c505c')+ci(x+7,y+7,1.8,'#e8ecec');
const cap=(x,y,r=7)=>ci(x+1.5,y+2,r,D)+ci(x,y,r,'#f4f6f6')+`<path d="M${x-r*.7} ${y+r*.7}A${r} ${r} 0 0 0 ${x+r*.7} ${y-r*.7}z" fill="#c5cccd"/>`,res=(x,y,w,h,c='#ffc627',c2='#d99a22')=>q(x+2,y+2,w,h,D)+q(x,y,w,h,c)+q(x+w*.25,y+h*.2,w*.5,h*.6,c2);
const vite=(x,y)=>ci(x,y,7,'#aeb7bb')+ci(x,y,5.5,'#e6ebed')+st(`M${x-3} ${y}h6M${x} ${y-3}v6`,'#6d777c',1.4);
const tr=['M8 318H66L84 336V352','M304 330H262L246 346','M8 470H34L52 488V540L70 558H120','M304 455H280L262 473V530L246 546H200','M30 590V566L44 552','M282 594V570L268 556','M130 300V318H180V300'];
$('.pcb').innerHTML=`<svg viewBox="0 0 312 608" preserveAspectRatio="none" aria-hidden="true">`+q(0,0,312,300,'#c3cacd')+q(0,0,312,16,'#aab3b7')+q(18,2,46,12,'#2b2d33',3)+q(24,5,34,6,'#6d717c',2)+q(226,1,62,14,'#e9edee',3)+q(232,4,24,8,'#ff8a2b',2)
+q(0,280,312,328,G)+tr.map(d=>st(d,D,3.5)).join('')
+rep(5,i=>st(`M${96+i*7} 302v${18+i*3}l-10 10`,D,2))
+q(66,276,180,26,'#e39a2d')+rep(17,i=>q(72+i*10,276,5,26,'#ffcb57'))+q(56,298,200,9,'#f4f6f6',2)+q(62,301,188,3,'#8b9499')
+chip(18,328,44,30)+chip(250,322,40,40)+res(14,374,14,26)+res(34,372,10,18,'#fff','#c5cccd')+cap(20,418)+cap(20,438)+res(290,376,12,28)+res(272,372,10,16,'#fff','#c5cccd')+cap(294,420)+cap(294,440)
+rep(3,i=>res(4,456+i*17,22,10,i%2?'#ffc627':'#f6b796',i%2?'#d99a22':'#e58f5f'))+rep(4,i=>res(288,458+i*14,18,8,'#fff','#c5cccd'))
+chip(16,526,42,42)+chip(256,528,40,28)+cap(74,570,6)+cap(90,576,6)+cap(226,574,6)+cap(242,568,6)+res(74,534,9,14,'#fff','#c5cccd')+res(252,506,12,9)
+q(96,584,120,24,'#8b9499',3)+q(100,588,112,20,'#dfe5e7',2)+rep(13,i=>q(105+i*8,594,4,14,'#ffc627'))+chip(252,574,34,14)+q(16,582,58,16,K,2)+rep(6,i=>q(21+i*9,586,5,8,'#ffc627'))
+tr.map((d,i)=>`<path class="sig" pathLength="100" style="animation-delay:${-i*.37}s" d="${d}" fill="none" stroke="#eaffb0" stroke-width="3.5"/>`).join('')
+`<circle class="led" cx="78" cy="322" r="4"/>`+[[10,288],[302,288],[10,598],[302,598]].map(a=>vite(...a)).join('')+'</svg>'}
