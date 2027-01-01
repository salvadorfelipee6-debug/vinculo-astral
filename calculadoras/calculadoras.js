// Calculadoras grátis: signo, ascendente, Lua, Vênus e Marte. Sem cadastro.
import {natal, SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import {h, estado} from '../experiencia/base.js';
import {SIGNOS} from '../experiencia/dados.js';
import {cidadeDe} from '../experiencia/cidades.js';
import {casca, formNascimento} from '../astro/casca.js';

const CALCS = {
  signo: ['sun', 'Signo solar', 'O seu jeito de se mostrar.', i => `No jeito de se mostrar, você é ${SIGNOS[i][0]}.`],
  ascendente: ['asc', 'Ascendente', 'Como você chega. Precisa da hora.', i => `Quem acaba de te conhecer te vê ${SIGNOS[i][0]}.`],
  lua: ['moon', 'Signo da Lua', 'O que você sente por dentro.', i => `Por dentro, você ${SIGNOS[i][1]}.`],
  venus: ['venus', 'Signo de Vênus', 'Como você ama.', i => `No amor, você ${SIGNOS[i][2]}.`],
  marte: ['mars', 'Signo de Marte', 'Como você age quando aperta.', i => `Quando algo aperta, você ${SIGNOS[i][3]}.`]
};
const tela = document.getElementById('tela');
let atual = CALCS[location.hash.slice(1)] ? location.hash.slice(1) : 'ascendente';

function desenhar(calcular) {
  const [ponto, nome, sobre, frase] = CALCS[atual], s = estado();
  const saida = h('div', {role: 'status'});
  if (calcular && s.data) {
    const p = natal(s.data, s.hora, cidadeDe(s))[ponto];
    saida.append(p ? h('div', {class: 'cartao'}, h('p', {class: 'signo-grande'}, SIGN_GLYPHS[p.idx]), h('h2', null, `${nome}: ${SIGN_NAMES[p.idx]}`), h('p', null, frase(p.idx)),
      !s.hora && ponto === 'moon' && h('p', {class: 'suave'}, 'Sem a hora, confira: a Lua muda de signo a cada dois dias e meio.'), h('a', {class: 'principal', href: '../mapa/'}, 'Ver meu mapa completo'))
      : h('div', {class: 'cartao'}, h('h2', null, 'Falta a hora'), h('p', null, 'O ascendente muda a cada duas horas. A hora está na certidão de nascimento.')));
  }
  tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'Grátis, sem cadastro'), h('h1', null, nome), h('p', {class: 'suave'}, sobre),
    h('div', {class: 'atalhos-calc', role: 'group', 'aria-label': 'Calculadoras'}, Object.entries(CALCS).map(([k, c]) => h('button', {type: 'button', 'aria-pressed': String(k === atual), onclick: () => { atual = k; history.replaceState(null, '', '#' + k); desenhar(!!estado().data); }}, c[1]))),
    formNascimento(() => desenhar(true)), saida));
  if (calcular) saida.scrollIntoView({behavior: 'smooth', block: 'nearest'});
}
casca('calculadoras');
desenhar(!!estado().data);
