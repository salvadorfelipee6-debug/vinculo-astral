// A roda do céu de nascimento, em SVG com as cores dentro dela: serve para a tela e para a imagem que ela guarda.
import {SIGN_NAMES} from '../membros/astro.js';
import {SIGNO, PLANETA, estrela} from '../astro/icones.js';
import {PLANETAS} from './paginas.js';

const C = 450, NOMES = Object.keys(PLANETAS);
const COR = {sun: '#ffb45e', venus: '#f3a37c', mars: '#f0855f', moon: '#a9b8ff', mercury: '#8fa6ff', jupiter: '#ffcf87', saturn: '#c79bff', uranus: '#8fc4ff', neptune: '#a679ee', pluto: '#b06be0'};
export const tom = a => a.tipo === 'quadratura' || a.tipo === 'oposição' ? 'tenso' : a.tipo === 'conjunção' ? 'junto' : 'facil';

// Afasta os que caem muito perto, sem trocar a ordem, para nenhum cobrir o outro.
export function espalhar(pontos, folga) {
  const p = pontos.map(x => ({...x, em: x.lon})).sort((a, b) => a.lon - b.lon);
  for (let volta = 0; volta < 60; volta++) {
    let mexeu = false;
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length]; if (a === b) return;
      const vao = b.em - a.em + (i === p.length - 1 ? 360 : 0);
      if (vao < folga - .01) { const d = (folga - vao) / 2; a.em -= d; b.em += d; mexeu = true; }
    });
    if (!mexeu) break;
  }
  return p;
}

export function roda(m, lista, nebulosa = '../astro/nebulosa.webp') {
  // Com a hora, o ascendente fica à esquerda, como em todo mapa. Sem ela, Áries começa ali.
  const base = m.asc ? m.asc.lon : 0;
  const ang = lon => (180 - (lon - base)) * Math.PI / 180;
  const xy = (lon, r) => [+(C + r * Math.cos(ang(lon))).toFixed(1), +(C + r * Math.sin(ang(lon))).toFixed(1)];
  const risca = (lon, de, ate, extra = '') => { const [a, b] = xy(lon, de), [c, d] = xy(lon, ate); return `<path d="M${a} ${b}L${c} ${d}" ${extra}/>`; };
  const glifo = (desenho, x, y, t, extra = '') => `<g transform="translate(${(x - t / 2).toFixed(1)} ${(y - t / 2).toFixed(1)}) scale(${(t / 24).toFixed(3)})" ${extra}>${desenho}</g>`;
  const anel = (r, extra = '') => `<circle cx="${C}" cy="${C}" r="${r}" ${extra}/>`;

  let defs = '', faixa = '', nomes = '';
  for (let i = 0; i < 12; i++) {
    const ini = i * 30; faixa += risca(ini, 246, 412, 'stroke-width="1.4" opacity=".62"');
    const [gx, gy] = xy(ini + 5.4, 383); faixa += glifo(SIGNO[i], gx, gy, 33, 'stroke="#f6d49a" stroke-width="1.5"');
    // Na metade de baixo o nome corre ao contrário, para nunca ficar de cabeça para baixo.
    const meio = ini + 18.6, baixo = Math.sin(ang(meio)) > .05, r = baixo ? 392 : 374, [de, ate] = baixo ? [ini + 7, ini + 30] : [ini + 30, ini + 7];
    const [x1, y1] = xy(de, r), [x2, y2] = xy(ate, r);
    defs += `<path id="arco${i}" d="M${x1} ${y1}A${r} ${r} 0 0 ${baixo ? 0 : 1} ${x2} ${y2}"/>`;
    nomes += `<text><textPath href="#arco${i}" startOffset="50%">${SIGN_NAMES[i]}</textPath></text>`;
  }
  let marcas = ''; for (let g = 0; g < 360; g += 5) marcas += risca(base + g, g % 30 ? 241 : 238, 247, 'stroke-width="1" opacity=".7"');
  let pontinhos = ''; for (let g = 0; g < 360; g += 3) { const [x, y] = xy(g, 354); pontinhos += `<circle cx="${x}" cy="${y}" r=".9" fill="#e9b96e" stroke="none" opacity=".7"/>`; }
  let casas = ''; if (m.asc) for (let i = 0; i < 12; i++) { const [x, y] = xy((m.asc.idx + i) * 30 + 15, 227); casas += `<text x="${x}" y="${y + 6}" class="casa">${i + 1}</text>`; }

  const linhas = lista.filter(a => a.tipo !== 'conjunção').map(a => { const [x1, y1] = xy(m[a.a].lon, 210), [x2, y2] = xy(m[a.b].lon, 210); return `<path class="asp ${tom(a)}" data-a="${a.a}" data-b="${a.b}" d="M${x1} ${y1}L${x2} ${y2}"/>`; }).join('');
  const nos = NOMES.map(n => { const [x, y] = xy(m[n].lon, 210); return `<circle cx="${x}" cy="${y}" r="15" fill="${COR[n]}" opacity=".22" stroke="none"/><circle cx="${x}" cy="${y}" r="7" fill="${COR[n]}" stroke="#fff3da" stroke-width="1"/>`; }).join('');

  const todos = espalhar([...NOMES.map(n => ({n, lon: m[n].lon})), ...(m.asc ? [{n: 'asc', lon: m.asc.lon}] : [])], 11.6);
  const planetas = todos.map(({n, lon, em}) => {
    const [x, y] = xy(em, 300), fio = `<path d="M${xy(lon, 248).join(' ')}L${xy(em, 272).join(' ')}" stroke="${n === 'asc' ? '#ffd68c' : COR[n]}" stroke-width="1.6" opacity=".8"/>`;
    if (n === 'asc') return `${risca(lon, 246, 352, 'stroke="#ffd68c" stroke-width="3"')}${risca(lon, 414, 436, 'stroke="#ffd68c" stroke-width="4"')}<circle cx="${x}" cy="${y}" r="25" fill="#0b0936" stroke="#ffd68c" stroke-width="1.5"/><text x="${x}" y="${y + 9}" class="as">AS</text>${estrela(...xy(lon, 246), 13)}`;
    const miolo = n === 'sun' ? `<circle cx="${x}" cy="${y}" r="44" fill="url(#luzsol)" stroke="none"/><circle cx="${x}" cy="${y}" r="27" fill="#3a1c1a" stroke="#ffb45e" stroke-width="1.2"/>${glifo(PLANETA.sun, x, y, 50, 'stroke="#ffe0ab" color="#ffe0ab" stroke-width="1.7"')}`
      : n === 'moon' ? `<circle cx="${x}" cy="${y}" r="40" fill="url(#luzlua)" stroke="none"/>${glifo(PLANETA.moon, x, y, 46, 'stroke="#eef0ff" stroke-width="1" fill="#c6cdf5"')}`
      : glifo(PLANETA[n], x, y, 42, 'stroke="#f3dcb6" stroke-width="1.7"');
    return `${fio}<g class="ponto" data-p="${n}" role="button" tabindex="0" aria-label="${PLANETAS[n][0]} em ${SIGN_NAMES[m[n].idx]}"><circle class="alvo" cx="${x}" cy="${y}" r="30"/>${miolo}</g>`;
  }).join('');
  const pontas = [[C, 12], [C, 888], [12, C], [888, C]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="url(#luzsol)" stroke="none"/>${estrela(x, y, 26, '#ffe6b5')}`).join('');
  const renda = lado => `<path d="M${C} 905C${C + lado * 120} 903 ${C + lado * 230} 880 ${C + lado * 300} 838 ${C + lado * 352} 806 ${C + lado * 356} 772 ${C + lado * 318} 770 ${C + lado * 286} 770 ${C + lado * 268} 800 ${C + lado * 230} 826M${C} 896C${C + lado * 140} 892 ${C + lado * 250} 858 ${C + lado * 330} 790M${C + lado * 40} 908C${C + lado * 150} 912 ${C + lado * 260} 884 ${C + lado * 322} 832"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-18 -18 936 940" fill="none" stroke="#dca864" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="group" aria-label="Roda do seu céu de nascimento">
<defs>${defs}<radialGradient id="luzsol"><stop offset="0" stop-color="#ffb45e" stop-opacity=".75"/><stop offset="1" stop-color="#ffb45e" stop-opacity="0"/></radialGradient><radialGradient id="luzlua"><stop offset="0" stop-color="#a9b8ff" stop-opacity=".55"/><stop offset="1" stop-color="#a9b8ff" stop-opacity="0"/></radialGradient><radialGradient id="fundo"><stop offset=".3" stop-color="#1c1160"/><stop offset="1" stop-color="#0b0836"/></radialGradient><clipPath id="centro"><circle cx="${C}" cy="${C}" r="212"/></clipPath>
<style>text{font-family:Newsreader,Georgia,serif;text-anchor:middle;stroke:none;fill:#f6dcb0;font-size:28px}.casa{font-size:17px;fill:#a892dd}.as{font-size:24px;fill:#ffe0ab}.asp{stroke-width:1.7;opacity:.72;stroke:#e6ae68}.asp.tenso{stroke:#a87cf0}.alvo{fill:transparent;stroke:none}</style></defs>
<circle cx="${C}" cy="${C}" r="434" fill="url(#fundo)" fill-opacity=".62" stroke="none"/>
<g opacity=".28" stroke-width="7">${anel(436)}</g>${anel(437, 'stroke-width="2.6" stroke="#f0c17c"')}${anel(428, 'stroke-width="1"')}${anel(421, 'stroke-width="1.6"')}${anel(412, 'stroke-width=".8"')}${anel(358, 'stroke-width="1.2"')}${pontinhos}
<g stroke="#c3925c" opacity=".75" stroke-width="1.3">${renda(1)}${renda(-1)}</g>
${faixa}${nomes}
<image href="${nebulosa}" x="238" y="238" width="424" height="424" clip-path="url(#centro)" preserveAspectRatio="xMidYMid slice"/>
${anel(248, 'stroke-width="2"')}${anel(238, 'stroke-width="1"')}${anel(213, 'stroke-width="1.4"')}${marcas}${casas}
<g class="aspectos">${linhas}</g>${nos}${planetas}${pontas}</svg>`;
}
