// Os desenhos de "Vocês dois": medalhões dos signos, fio dourado, anel da sintonia e a mistura em ouro.
import {h} from '../experiencia/base.js';
import {SIGNO, estrela} from '../astro/icones.js';

const OURO = `<linearGradient id="ouro-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0cf"/><stop offset=".35" stop-color="#eab566"/><stop offset=".62" stop-color="#b87a3c"/><stop offset="1" stop-color="#ffe2a8"/></linearGradient>
  <linearGradient id="ouro-g" gradientUnits="userSpaceOnUse" x1="3" y1="2" x2="20" y2="23"><stop offset="0" stop-color="#ffe7bd"/><stop offset=".5" stop-color="#e9b268"/><stop offset="1" stop-color="#c98445"/></linearGradient>
  <radialGradient id="fundo-m" cx=".36" cy=".34" r=".8"><stop offset="0" stop-color="#4a3bb4"/><stop offset=".5" stop-color="#1d1767"/><stop offset="1" stop-color="#0a0834"/></radialGradient>
  <radialGradient id="brilho-c"><stop offset="0" stop-color="#fff6de"/><stop offset=".3" stop-color="#ffcf80" stop-opacity=".75"/><stop offset="1" stop-color="#f0a850" stop-opacity="0"/></radialGradient>`;
// As estrelas de cada constelação, simplificadas, numa caixa de 100.
const ESTRELAS = [
  [[[12, 62], [48, 40], [72, 46], [80, 57]]], [[[12, 18], [46, 50], [54, 60], [64, 52], [86, 14]], [[54, 60], [44, 74], [30, 84]]], [[[24, 12], [28, 40], [22, 70], [14, 88]], [[62, 10], [60, 38], [64, 68], [60, 90]], [[28, 40], [60, 38]]],
  [[[50, 8], [48, 42], [20, 84]], [[48, 42], [82, 74]]], [[[62, 12], [48, 14], [42, 28], [50, 42], [44, 58], [86, 66], [70, 44], [50, 42]]], [[[14, 26], [36, 40], [54, 36], [70, 14]], [[54, 36], [60, 62], [86, 74]], [[36, 40], [30, 68], [44, 90]]],
  [[[30, 78], [22, 42], [50, 12], [78, 40], [72, 76]], [[22, 42], [78, 40]]], [[[82, 10], [74, 24], [78, 40]], [[74, 24], [58, 38], [48, 56], [46, 74], [56, 88], [72, 90], [82, 80], [78, 70]]], [[[22, 60], [38, 46], [56, 44], [66, 60], [60, 76], [34, 76], [22, 60]], [[38, 46], [48, 28], [56, 44]], [[66, 60], [82, 46]]],
  [[[28, 34], [10, 28]], [[28, 34], [52, 52], [86, 30], [70, 66], [46, 80], [28, 34]]], [[[10, 34], [30, 26], [46, 36], [60, 28], [72, 44], [60, 62], [78, 84]], [[46, 36], [38, 62]]], [[[14, 12], [22, 36], [40, 74], [52, 88], [70, 62], [88, 40], [92, 28], [82, 24], [80, 36], [88, 40]]]
];
function medalhao(i, x, y, r) {
  const k = r / 155, p = ([a, b]) => [(a - 50) * 2.5, (b - 50) * 2.5].map(n => n.toFixed(0));
  const ceu = ESTRELAS[i].map(l => `<path d="M${l.map(c => p(c).join(' ')).join('L')}" stroke="#d9b98a" stroke-width="1.2" opacity=".5"/>${l.map(c => { const [a, b] = p(c); return `<circle cx="${a}" cy="${b}" r="3" fill="#ffe3b0" stroke="none" opacity=".85"/>`; }).join('')}`).join('');
  return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})"><circle r="150" fill="url(#fundo-m)" stroke="none"/><g>${ceu}</g>
    <circle r="151" stroke="url(#ouro-l)" stroke-width="9"/><circle r="139" stroke="url(#ouro-l)" stroke-width="2.2"/><circle r="130" stroke="#d9a866" stroke-width="1" stroke-dasharray="1 6" opacity=".8"/>
    <g transform="translate(-85 -85) scale(7.08)" stroke="url(#ouro-g)" stroke-width="1.35">${SIGNO[i].replace(/stroke="none"/g, '')}</g>${estrela(0, -151, 13)}${estrela(0, 151, 10)}</g>`;
}
const svg = (classe, caixa, conteudo) => { const el = h('div', {class: classe, 'aria-hidden': 'true'}); el.innerHTML = `<svg viewBox="${caixa}" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${OURO}</defs>${conteudo}</svg>`; return el; };

// Os dois signos ligados pelo fio, nas medidas do desenho aprovado (1152 de largura).
const FIO = ['M388 96C470 78 520 140 576 176 632 212 690 268 764 252', 'M388 258C470 272 520 212 576 176 632 140 690 80 764 98', 'M372 78C476 52 524 128 576 176 628 224 684 300 780 268', 'M372 276C476 300 524 224 576 176 628 128 684 50 780 84'];
const PO = [[455, 110, 7], [662, 92, 8], [625, 60, 6], [700, 210, 7], [430, 236, 9], [520, 268, 6], [576, 108, 8], [650, 262, 6], [486, 70, 5], [730, 150, 5], [420, 170, 5], [576, 250, 6]];
export const medalhoes = (a, b) => svg('medalhoes', '60 -10 1032 372', `${FIO.map((d, k) => `<path d="${d}" stroke="#eab566" stroke-width="${k < 2 ? 3 : 1.2}" opacity="${k < 2 ? .8 : .45}"/>`).join('')}
  ${FIO.slice(0, 2).map((d, k) => `<path class="luz-fio l${k}" d="${d}" pathLength="100" stroke="#fff4d8" stroke-width="5"/>`).join('')}${medalhao(a, 237, 176, 155)}${medalhao(b, 915, 176, 155)}
  <g class="coracao"><circle cx="576" cy="176" r="86" fill="url(#brilho-c)" opacity=".55"/><path d="M576 222S530 192 530 158A24 24 0 0 1 576 148 24 24 0 0 1 622 158C622 192 576 222 576 222z" fill="url(#ouro-l)" stroke="#fff0cf" stroke-width="2"/>${estrela(576, 176, 26, '#fffaf0')}</g>${PO.map(p => estrela(...p)).join('')}`);

// O anel enche até o número. Devolve o elemento e a função que o anima.
export function anel(valor, rotulo, calmo) {
  const el = svg('anel', '-20 -20 400 330', `<path d="M49 311A185 185 0 1 1 311 311" stroke="#e9b26855" stroke-width="1.5"/><path d="M61.200 298.800A168 168 0 1 1 298.800 298.800" stroke="#ffffff1f" stroke-width="18"/>
    <path class="cheio" d="M61.200 298.800A168 168 0 1 1 298.800 298.800" pathLength="100" stroke="url(#ouro-l)" stroke-width="18" stroke-dasharray="0 200"/><g class="ponta">${estrela(0, 0, 34, '#fff6de')}</g>`);
  const num = h('b', null, '0'), cheio = el.querySelector('.cheio'), ponta = el.querySelector('.ponta');
  el.removeAttribute('aria-hidden'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${valor}% de ${rotulo}`);
  el.append(h('p', {'aria-hidden': 'true'}, h('span', null, num, h('small', null, '%')), h('em', null, rotulo)));
  const por = v => { const a = (135 + 2.7 * v) * Math.PI / 180; num.textContent = Math.round(v); cheio.setAttribute('stroke-dasharray', `${v} 200`); ponta.setAttribute('transform', `translate(${(180 + 168 * Math.cos(a)).toFixed(1)} ${(180 + 168 * Math.sin(a)).toFixed(1)})`); };
  el.encher = () => {
    if (calmo || document.hidden) return por(valor);
    const t0 = performance.now(), passo = t => { const k = Math.min(1, (t - t0) / 1500); por(valor * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(passo); };
    requestAnimationFrame(passo); setTimeout(() => por(valor), 1700);
  };
  por(calmo ? valor : 0);
  return el;
}

// A mistura: os dois signos giram, viram pó de ouro e se juntam. Dura 2,6 s e um toque pula.
export function misturar(tela, a, b, depois) {
  const pano = h('canvas', {'aria-hidden': 'true'}), cena = h('div', {class: 'mistura', role: 'status'}, pano,
    svg('girando', '-400 -400 800 800', `<g class="gira"><g class="lado-a"><g>${medalhao(a, 0, 0, 120)}</g></g><g class="lado-b"><g>${medalhao(b, 0, 0, 120)}</g></g></g><circle class="clarao" r="260" fill="url(#brilho-c)"/>`),
    h('p', null, 'Misturando os dois céus'));
  tela.replaceChildren(cena); window.scrollTo(0, 0);
  let acabou = false;
  const fim = () => { if (acabou) return; acabou = true; clearTimeout(relogio); depois(); };
  const relogio = setTimeout(fim, 2600);
  cena.addEventListener('click', fim);
  const c = pano.getContext('2d'), L = pano.width = cena.clientWidth, A = pano.height = cena.clientHeight, t0 = performance.now(), raio = Math.min(L, A) * .62;
  const graos = Array.from({length: 190}, () => ({a: Math.random() * 6.283, r: raio * (.35 + Math.random() * .75), v: .7 + Math.random() * 1.3, t: .6 + Math.random() * 1.9, cor: ['#ffe9bd', '#f2bd6c', '#d98f45'][Math.floor(Math.random() * 3)]}));
  const passo = agora => {
    if (acabou || !cena.isConnected) return;
    const s = (agora - t0) / 1000, perto = Math.min(1, s / 1.9) ** 1.6, explode = Math.max(0, s - 1.95);
    c.clearRect(0, 0, L, A); c.globalCompositeOperation = 'lighter';
    for (const g of graos) {
      const r = explode ? g.r * .1 + explode * raio * 2.2 * g.v : g.r * (1 - perto * .92), ang = g.a + s * g.v * (1.4 + perto * 5);
      c.globalAlpha = explode ? Math.max(0, 1 - explode * 1.7) : .35 + .6 * Math.abs(Math.sin(s * 3 * g.v + g.a)); c.fillStyle = g.cor;
      c.beginPath(); c.arc(L / 2 + Math.cos(ang) * r, A / 2 + Math.sin(ang) * r, g.t, 0, 7); c.fill();
    }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
