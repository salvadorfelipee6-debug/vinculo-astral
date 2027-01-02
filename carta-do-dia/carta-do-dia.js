// Carta do dia: uma por dia e por aparelho, a mesma até a meia-noite.
import {h, estado, guardar} from '../experiencia/base.js';
import {iso} from '../experiencia/ceu.js';
import {casca, temEmail, portao, ofertaCurta} from '../astro/casca.js';
import {peca, estrela, fio} from '../astro/icones.js';
import {ARCANOS} from './arcanos.js';

const tela = document.getElementById('tela');
const semente = () => { let s = estado().semente; if (!s) guardar({semente: s = Math.floor(Math.random() * 1e9) + 1}); return s; };
function sorteio(dia) {
  let x = semente();
  for (const c of dia) x = (x * 31 + c.charCodeAt(0)) % 2147483647;
  return ARCANOS[x % ARCANOS.length];
}
const svg = (caixa, conteudo) => { const el = h('span', {'aria-hidden': 'true'}); el.innerHTML = `<svg viewBox="${caixa}" fill="none" stroke="#dcb76e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${conteudo}</svg>`; return el; };

// Enfeites nas medidas do desenho aprovado (1152 px de largura).
const brilhos = () => peca('brilhos', '0 0 826 911', [[52, 285, 24], [754, 308, 20], [718, 143, 11], [720, 88, 9], [135, 37, 7], [-57, 198, 11], [113, 466, 6], [770, 640, 6], [84, 790, 7], [-12, 640, 5], [846, 480, 5]].map(p => estrela(...p)).join(''));
const LUA = '<path d="M222 26A170 170 0 1 0 306 318 158 158 0 0 1 222 26z" fill="#c98f55" fill-opacity=".16" stroke="none"/><path d="M222 26A170 170 0 0 0 86 286" stroke="#e0a860" stroke-opacity=".5" stroke-width="5"/>';
const CONSTELACAO = '<path d="M35 45L78 97 178 150 185 242 227 336 206 422M78 97L252 14M178 150L252 210" stroke-width="1.3" opacity=".6"/>' + [[35, 45, 8], [78, 97, 10], [178, 150, 8], [185, 242, 6], [227, 336, 8], [206, 422, 7]].map(p => estrela(...p)).join('');
const MAO = '<path d="M20 30V9a4 4 0 0 1 8 0v16l11 3c3 1 4 3 4 6l-2 15H22L9 34c-3-4 2-8 6-4l5 5M12 14a13 13 0 0 1 24-4"/>';
const ARO = '<circle cx="100" cy="100" r="92" stroke-width="3.2" stroke-dasharray=".1 7.5"/><circle cx="100" cy="100" r="84" stroke-width=".7" opacity=".5"/>' + [[100, 22, 6], [178, 100, 5], [100, 178, 6], [22, 100, 5]].map(p => estrela(...p)).join('');

function desenhar(virada) {
  const hoje = iso(new Date()), [num, nome, leitura, pergunta, arte] = sorteio(hoje);
  const virar = () => {
    if (virada || carta.classList.contains('virada')) return;
    carta.classList.add('virada'); guardar({cartaVirada: hoje}); setTimeout(() => desenhar(true), 950);
  };
  const carta = h('button', {type: 'button', class: virada ? 'tarot virada' : 'tarot', 'aria-label': virada ? `Sua carta: ${nome}` : 'Virar a carta do dia', onclick: virar}, h('span', null,
    h('span', {class: 'lado dorso'}),
    h('span', {class: 'lado frente'}, h('small', null, num), h('span', {class: 'figura'}, peca('aro', '0 0 200 200', ARO, 2), svg('0 0 100 120', arte)), h('b', null, nome))));
  const data = h('p', {class: 'data'}, new Date().toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'}));
  const enfeites = [peca('enfeite lua', '0 0 360 380', LUA), peca('enfeite ceu-estrelas', '0 0 252 440', CONSTELACAO)];
  if (!virada) return tela.replaceChildren(h('div', {class: 'cena entra'}, ...enfeites, data, fio(),
    // A palavra "hoje" com o risco é a do próprio desenho.
    h('h1', {class: 'titulo'}, h('span', null, 'Sua carta de'), ' ', h('img', {src: 'hoje.webp', alt: 'hoje', width: 408, height: 199})),
    h('p', {class: 'frase'}, 'Respire, pense em como você está', h('br'), 'e toque na carta.'),
    h('div', {class: 'mesa-carta'}, brilhos(), carta),
    h('button', {type: 'button', class: 'virar-botao', onclick: virar}, peca('mao', '0 0 48 52', MAO, 2), 'Toque para virar'),
    fio('baixo')));
  tela.replaceChildren(h('div', {class: 'cena aberta'}, ...enfeites, data, h('h1', null, nome), h('div', {class: 'mesa-carta'}, brilhos(), carta),
    h('div', {class: 'cartao'}, h('p', null, leitura)),
    temEmail() ? [h('div', {class: 'cartao'}, h('h2', null, 'Para você pensar'), h('p', null, pergunta), h('p', {class: 'suave'}, 'Amanhã tem outra carta.')), ofertaCurta()]
      : portao('Ver a pergunta da sua carta', ['A pergunta de hoje', 'Horóscopo completo e "bateu?"', 'Calendário e mapa de lugares'], () => desenhar(true)),
    h('p', {class: 'suave'}, 'Carta para refletir. Não prevê o que vai acontecer.')));
}
casca('carta-do-dia');
desenhar(estado().cartaVirada === iso(new Date()));
