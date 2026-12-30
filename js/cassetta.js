'use strict';
// Mangianastri: la cassetta esce e rientra a ogni cambio, le bobine si passano il nastro mentre il brano avanza.
{
  const au = Player.au, META = Math.ceil(BRANI.length / 2), lato = i => i < META ? 'A' : 'B';
  const K = 92 / 232, banda = (dv, w, c) => `<path d="M${dv * 1.076 - 10 * K} 242L${92 + dv * (1.076 - K)} ${dv}H460" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const nome = ALBUM.titolo.toUpperCase(), corpo = Math.min(36, 250 / (nome.length * .66));
  const bobina = x => `<g transform="translate(${x} 163)"><circle class="nastro" fill="#3a2a22"/><circle r="17" fill="#fff"/><circle r="15" fill="#17181c"/><g class="mozzo">${[0, 60, 120, 180, 240, 300].map(a => `<path d="M-2.4-15h4.8v6h-4.8z" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r="8" fill="#fff"/></g></g>`;
  $('.mangia').innerHTML = `<defs><clipPath id="sagoma"><path d="M92 0H440V232H0z"/></clipPath><clipPath id="sportello"><path d="M150 88H418V214H100z"/></clipPath><clipPath id="finestrella"><rect x="188" y="141" width="172" height="44" rx="6"/></clipPath></defs>
<g clip-path="url(#sagoma)"><path d="M0 0H440V232H0z" fill="#17181c"/>${banda(9, 16, '#78aee6')}${banda(23, 9, '#e08fc6')}${banda(33, 7, '#6fd6cc')}
<path d="M138 14H418V62H132z" fill="#17181c"/><text x="278" y="${40 + corpo * .35}" text-anchor="middle" font-size="${corpo}" font-weight="900" letter-spacing="1" fill="#e4e8ea">${esc(nome)}</text>
<text transform="translate(71 217) rotate(-68.4)" font-size="25" font-weight="400" letter-spacing="1" fill="#6fd6cc">STEREO</text>
<path d="M236 74l13-8v4.500h22v7h-22v4.500z" fill="none" stroke="#e4e8ea" stroke-width="1.500"/>
<g clip-path="url(#sportello)"><path d="M100 88H418V214H100z" fill="#0b0c0e"/>
<g class="cass"><rect x="122" y="94" width="290" height="140" rx="7" fill="#2b2d33"/><rect class="tinta" x="132" y="101" width="270" height="96" rx="4"/><path d="M132 118H402M132 124H402M132 130H402" stroke="#fff" stroke-opacity=".5"/><rect x="132" y="101" width="270" height="22" fill="#fdfcf7"/><path d="M172 119H394" stroke="#a9c9dd"/>
<text class="lato" x="152" y="118" font-size="15" font-weight="800" fill="#17181c"></text><text class="tit" x="173" y="116.500" font-size="12" font-weight="600" fill="#17181c"></text>
<rect x="186" y="139" width="176" height="48" rx="7" fill="#fff"/><g clip-path="url(#finestrella)"><path d="M188 141h172v44H188z" fill="#c9cdd0"/>${bobina(214)}${bobina(334)}</g><rect x="243" y="150" width="62" height="26" fill="#17181c"/>
<path d="M176 234L186 203H350L360 234z" fill="#202227"/><circle cx="210" cy="211" r="3" fill="#0b0c0e"/><circle cx="326" cy="211" r="3" fill="#0b0c0e"/></g>
<path d="M150 88h70L166 214H100z" fill="#fff" opacity=".09"/></g><path d="M150 88H418V214H100z" fill="none" stroke="#33363d" stroke-width="2.500"/></g>`;
  const cass = $('.cass'), mozzi = $$('.mozzo'), nastri = $$('.nastro');

  $('.scheda').innerHTML = ['A', 'B'].map(l => `<section><h2>${l}</h2><ol>${BRANI.map((b, i) => lato(i) === l ? `<li><button data-i="${i}"><span>${esc(b.titolo)}</span><span>${b.onda ? minuti(b.onda.durata) : ''}</span></button></li>` : '').join('')}</ol></section>`).join('');
  $('.ctl').innerHTML = `<button data-a="tog"></button><button data-a="prev" aria-label="Precedente">${INDIETRO}</button><button data-a="next" aria-label="Successivo">${AVANTI}</button>`;

  let gira = false, dentro = -1;
  const bobine = () => {
    const p = Player.quota(), r = [Math.sqrt(324 + 1440 * (1 - p)), Math.sqrt(324 + 1440 * p)];
    nastri.forEach((n, i) => n.setAttribute('r', r[i])); mozzi.forEach((m, i) => m.setAttribute('transform', `rotate(${-au.currentTime * 2600 / r[i] % 360})`));
    if (Player.suona() && !calmo.matches) requestAnimationFrame(bobine); else gira = false;
  };
  const etichetta = i => { const t = BRANI[i].titolo; $('.tinta').setAttribute('fill', tinta(i)); $('.lato').textContent = lato(i); $('.tit').textContent = t.length > 32 ? t.slice(0, 31) + '…' : t; };
  const sposta = (da, a, ms) => cass.animate([{ transform: `translateX(${da}px)` }, { transform: `translateX(${a}px)` }], { duration: ms, easing: da ? 'cubic-bezier(.2,.9,.3,1)' : 'ease-in', fill: 'forwards' }).finished.catch(() => {});
  const ferma = () => cass.getAnimations().forEach(a => a.cancel());
  Player.avvia({
    pronto: i => i === dentro,
    posa(i) { ferma(); etichetta(i); dentro = i; },
    async anima(i, attivo) {
      ferma(); dentro = -1; await sposta(0, 320, 320); if (!attivo()) return;
      etichetta(i); bobine(); await sposta(320, 0, 480);
    },
    disegna() {
      if (!gira) { gira = true; bobine(); }
      $$('.scheda button').forEach((b, j) => { if (j === Player.cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    },
    tempo() { if (!gira) { gira = true; bobine(); } }
  });
  etichetta(0);
}
