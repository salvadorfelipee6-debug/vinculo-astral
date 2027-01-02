// Mapa de lugares (astrocartografia): onde, na Terra, cada planeta do nascimento estava
// nascendo, se pondo, no alto ou no fundo do céu.
import {completo, julian} from '../membros/astro.js';
import {h, estado, guardar} from '../experiencia/base.js';
import {cidadeDe} from '../experiencia/cidades.js';
import {casca, temEmail, portao, ofertaCurta, formNascimento} from '../astro/casca.js';
import {PLANETAS, linhas, perto} from './linhas.js';

// Contorno bem simplificado dos continentes, [longitude, latitude].
const TERRAS = [
  [[-168,66],[-156,71],[-125,70],[-95,72],[-80,73],[-60,60],[-52,47],[-66,44],[-75,35],[-81,25],[-90,30],[-97,26],[-97,18],[-87,21],[-83,9],[-95,16],[-106,23],[-117,32],[-124,40],[-124,49],[-135,58],[-152,60],[-166,55]],
  [[-81,9],[-72,12],[-60,10],[-50,0],[-35,-6],[-39,-14],[-48,-25],[-53,-34],[-58,-39],[-65,-42],[-69,-52],[-75,-50],[-71,-30],[-70,-18],[-81,-5],[-77,7]],
  [[-17,15],[-16,28],[-6,36],[10,37],[20,32],[33,31],[43,12],[51,12],[40,-2],[40,-15],[35,-25],[28,-33],[18,-35],[12,-18],[9,4],[-8,4],[-17,12]],
  [[-10,36],[-9,43],[-2,44],[-5,48],[5,53],[8,58],[5,62],[15,69],[28,71],[40,67],[60,69],[75,73],[105,78],[140,72],[180,69],[180,65],[160,60],[142,54],[135,43],[127,39],[122,30],[108,20],[105,9],[98,8],[95,16],[80,7],[72,20],[57,25],[48,30],[36,36],[27,37],[22,37],[12,44],[3,43],[-2,37]],
  [[34,28],[43,13],[52,16],[60,22],[55,26],[48,30],[35,32]],
  [[113,-22],[122,-18],[131,-12],[142,-11],[153,-26],[150,-37],[140,-38],[132,-32],[115,-34]],
  [[-55,60],[-43,60],[-20,70],[-18,77],[-30,83],[-60,82],[-70,77]],
  [[-6,50],[2,51],[-2,59],[-7,58]], [[129,31],[141,35],[143,44],[139,42],[130,34]], [[43,-25],[50,-16],[48,-12],[43,-22]], [[95,5],[106,-6],[116,-8],[102,-3]], [[166,-47],[178,-38],[173,-34]]
];
const W = 720, H = 360, x = lon => (lon + 180) * 2, y = lat => (90 - lat) * 2;
function dentro(lon, lat, p) {
  let d = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > lat) !== (p[j][1] > lat) && lon < (p[j][0] - p[i][0]) * (lat - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d;
  return d;
}
let pontos = '';
for (let lat = 82; lat > -58; lat -= 3.5) for (let lon = -178; lon < 180; lon += 3.5) if (TERRAS.some(p => dentro(lon, lat, p))) pontos += `<circle cx="${x(lon).toFixed(1)}" cy="${y(lat).toFixed(1)}" r="2.1"/>`;

function mapa(ls, casa) {
  let svg = `<g class="terra">${pontos}</g>`;
  for (const l of ls) {
    let d = '', antes = null;
    for (const [lat, lon] of l.pontos) { d += `${antes == null || Math.abs(lon - antes) > 180 ? 'M' : 'L'}${x(lon).toFixed(1)} ${y(lat).toFixed(1)}`; antes = lon; }
    svg += `<path class="l" stroke="${PLANETAS[l.planeta].cor}" ${l.angulo === 'nasce' || l.angulo === 'poe' ? 'stroke-dasharray="5 4"' : ''} d="${d}"/>`;
  }
  svg += `<circle class="eu" cx="${x(casa.lon)}" cy="${y(casa.lat)}" r="5"/>`;
  const el = document.createElement('div');
  el.innerHTML = `<svg class="mundo" viewBox="0 30 ${W} 280" role="img" aria-label="Mapa do mundo com as linhas dos seus planetas">${svg}</svg>`;
  return el.firstChild;
}

const tela = document.getElementById('tela');
function desenhar() {
  const s = estado();
  if (!s.data || !s.hora) return tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'De graça'), h('h1', null, 'Seu mapa de lugares'),
    h('p', {class: 'suave'}, s.data ? 'Aqui a hora é necessária: cada quatro minutos deslocam as linhas cerca de 100 km.' : 'Onde no mundo os seus planetas ficam mais fortes. Precisa da hora de nascimento.'), formNascimento(desenhar, {chamada: 'Ver meus lugares'})));
  const casaN = cidadeDe(s), ls = linhas(completo(s.data, s.hora, casaN), julian(s.data, s.hora, casaN));
  const lista = perto(ls), liberado = temEmail();
  const item = l => h('div', {class: 'cartao'}, h('h2', null, l.cidade), h('p', null, l.texto), h('p', {class: 'suave'}, `A sua linha de ${PLANETAS[l.planeta].nome} (${l.nomeAngulo}) passa a ${l.km} km de lá.`));
  tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'Por curiosidade'), h('h1', null, 'Seu mapa de lugares'), h('p', null, 'Cidades do mundo onde um lado seu tende a aparecer mais. Serve para imaginar uma viagem ou uma mudança, sem pressa.'), mapa(ls, casaN),
    h('p', {class: 'chaves'}, Object.values(PLANETAS).map(p => h('span', {style: `--c:${p.cor}`}, p.nome))),
    h('p', {class: 'suave'}, 'Linha cheia: no alto ou no fundo do céu. Tracejada: nascendo ou se pondo. O ponto claro é onde você nasceu.'),
    lista.slice(0, liberado ? 8 : 2).map(item),
    !lista.length && h('p', null, 'Nenhuma cidade da lista fica perto das suas linhas.'),
    liberado ? ofertaCurta() : portao('Ver os outros lugares', ['Até 8 cidades perto das suas linhas', 'Afeto, trabalho, casa e coragem', 'O que cada linha pede de você'], desenhar),
    h('p', {class: 'suave'}, 'Cálculo aproximado e leitura simbólica. Não é motivo para mudar de cidade.'),
    h('p', null, h('button', {type: 'button', onclick: () => { guardar({hora: ''}); desenhar(); }}, 'Corrigir meus dados'))));
}
casca('lugares');
desenhar();
