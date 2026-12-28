// Carta do dia: uma por dia e por aparelho, a mesma até a meia-noite.
import {h, estado, guardar} from '../experiencia/base.js';
import {iso} from '../experiencia/ceu.js';
import {casca, temEmail, portao, ofertas} from '../astro/casca.js';
import {ARCANOS} from './arcanos.js';

const tela = document.getElementById('tela');
const semente = () => { let s = estado().semente; if (!s) guardar({semente: s = Math.floor(Math.random() * 1e9) + 1}); return s; };
function sorteio(dia) {
  let x = semente();
  for (const c of dia) x = (x * 31 + c.charCodeAt(0)) % 2147483647;
  return ARCANOS[x % ARCANOS.length];
}
const svg = (caixa, conteudo) => { const el = h('span', {'aria-hidden': 'true'}); el.innerHTML = `<svg viewBox="${caixa}" fill="none" stroke="#dcb76e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${conteudo}</svg>`; return el; };

function desenhar(virada) {
  const hoje = iso(new Date()), [num, nome, leitura, pergunta, arte] = sorteio(hoje);
  const carta = h('button', {type: 'button', class: virada ? 'tarot virada' : 'tarot', 'aria-label': virada ? `Sua carta: ${nome}` : 'Virar a carta do dia', onclick: () => {
    if (virada || carta.classList.contains('virada')) return;
    carta.classList.add('virada'); guardar({cartaVirada: hoje}); setTimeout(() => desenhar(true), 950);
  }}, h('span', null,
    h('span', {class: 'lado'}, svg('0 0 100 100', '<circle cx="50" cy="50" r="40" stroke-dasharray="2 6"/><path d="M62 24a28 28 0 1 0 0 52 22 22 0 1 1 0-52z" fill="#dcb76e"/>'), h('b', null, 'Toque para virar')),
    h('span', {class: 'lado frente'}, h('small', null, num), svg('0 0 100 120', arte), h('b', null, nome))));
  tela.replaceChildren(h('div', {class: virada ? 'estreito' : 'entra estreito'}, h('p', {class: 'rotulo'}, new Date().toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'})),
    h('h1', null, virada ? nome : 'Sua carta de hoje'), !virada && h('p', {class: 'suave'}, 'Respire, pense em como você está e toque na carta.'), carta,
    virada && [h('div', {class: 'cartao'}, h('p', null, leitura)),
      temEmail() ? [h('div', {class: 'cartao'}, h('h2', null, 'Para você pensar'), h('p', null, pergunta), h('p', {class: 'suave'}, 'Amanhã tem outra carta.')), ofertas()]
        : portao('Ver a pergunta da sua carta', ['A pergunta de hoje', 'Horóscopo completo e "bateu?"', 'Calendário e mapa de lugares'], () => desenhar(true)),
      h('p', {class: 'suave'}, 'Carta para refletir. Não prevê o que vai acontecer.')]));
}
casca('carta-do-dia');
desenhar(estado().cartaVirada === iso(new Date()));
