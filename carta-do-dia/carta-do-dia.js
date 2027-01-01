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

// Enfeites e ícones desta página, desenhados aqui para ficarem nítidos em qualquer tela.
const peca = (classe, caixa, conteudo, traco = 'currentColor') => {
  const el = h('span', {class: classe, 'aria-hidden': 'true'});
  el.innerHTML = `<svg viewBox="${caixa}" fill="none" stroke="${traco}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${conteudo}</svg>`;
  return el;
};
const estrela = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="#ffd68c" stroke="none"/>`;
const fio = classe => peca('fio ' + classe, '0 0 470 30', `<path d="M4 15H190M280 15H466" stroke-width="1.2" opacity=".7"/><circle cx="198" cy="15" r="3" fill="#ecbb6c"/><circle cx="272" cy="15" r="3" fill="#ecbb6c"/>${estrela(235, 15, 15)}`, '#ecbb6c');
const risco = () => peca('risco', '0 0 400 40', `<path d="M4 34C90 14 200 10 330 14M60 26C170 12 260 14 372 8" stroke-width="2.4"/>${estrela(386, 16, 14)}`, '#ecbb6c');
const brilhos = () => peca('brilhos', '0 0 826 911', [[40, 240, 20], [792, 262, 17], [748, 72, 11], [84, 790, 7], [770, 640, 6], [112, 40, 6], [52, 520, 4], [800, 470, 4], [130, 340, 3], [704, 120, 3], [712, 820, 5], [413, 890, 14]].map(p => estrela(...p)).join(''));
const LUA = '<path d="M200 20a130 130 0 1 0 0 250 105 105 0 1 1 0-250z" fill="#ecbb6c" stroke="none"/>';
const CONSTELACAO = '<path d="M20 120L90 180 170 150 250 230 232 330 262 420M90 180L150 20" stroke-width="1.2"/>' + [[20, 120, 9], [90, 180, 12], [170, 150, 7], [250, 230, 10], [232, 330, 7], [262, 420, 8], [150, 20, 6]].map(p => estrela(...p)).join('');
const MAO = '<path d="M20 30V9a4 4 0 0 1 8 0v16l11 3c3 1 4 3 4 6l-2 15H22L9 34c-3-4 2-8 6-4l5 5M12 14a13 13 0 0 1 24-4"/>';
// Na mesma ordem das abas: mapa, hoje, nós dois, calendário, lugares e carta.
const ICONES = [
  '<path d="M6 16l11-5 14 6 11-5v26l-11 5-14-6-11 5zM17 11v26M31 24v19"/><path d="M33 4a8 8 0 0 0-8 8c0 6 8 13 8 13s8-7 8-13a8 8 0 0 0-8-8z" fill="#14133e"/><circle cx="33" cy="12" r="2.6"/>',
  '<circle cx="24" cy="24" r="9"/><path d="M24 3v8M24 37v8M3 24h8M37 24h8M9 9l6 6M33 33l6 6M39 9l-6 6M15 33l-6 6"/>',
  '<circle cx="15" cy="13" r="7"/><circle cx="33" cy="13" r="7"/><path d="M4 38c0-9 5-14 11-14M44 38c0-9-5-14-11-14M24 43s-9-5-9-11a4.6 4.6 0 0 1 9-2 4.6 4.6 0 0 1 9 2c0 6-9 11-9 11z"/>',
  '<rect x="6" y="10" width="36" height="32" rx="4"/><path d="M6 20h36M15 5v9M33 5v9M14 28h2M23 28h2M32 28h2M14 35h2M23 35h2M32 35h2"/>',
  '<path d="M24 4a15 15 0 0 0-15 15c0 11 15 25 15 25s15-14 15-25A15 15 0 0 0 24 4z"/><circle cx="24" cy="19" r="6"/>',
  '<g transform="rotate(8 24 24)"><rect x="11" y="4" width="26" height="40" rx="4"/><path d="M24 11l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" transform="translate(6 3) scale(.75)"/><path d="M27 31a7 7 0 1 0 0 9 6 6 0 0 1 0-9z"/></g>'
];

function desenhar(virada) {
  const hoje = iso(new Date()), [num, nome, leitura, pergunta, arte] = sorteio(hoje);
  const virar = () => {
    if (virada || carta.classList.contains('virada')) return;
    carta.classList.add('virada'); guardar({cartaVirada: hoje}); setTimeout(() => desenhar(true), 950);
  };
  const carta = h('button', {type: 'button', class: virada ? 'tarot virada' : 'tarot', 'aria-label': virada ? `Sua carta: ${nome}` : 'Virar a carta do dia', onclick: virar}, h('span', null,
    h('span', {class: 'lado dorso'}),
    h('span', {class: 'lado frente'}, h('small', null, num), svg('0 0 100 120', arte), h('b', null, nome))));
  const data = h('p', {class: 'data'}, new Date().toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'}));
  const enfeites = [peca('enfeite lua', '0 0 300 300', LUA), peca('enfeite ceu-estrelas', '0 0 280 440', CONSTELACAO, '#ecbb6c')];
  if (!virada) return tela.replaceChildren(h('div', {class: 'cena entra'}, ...enfeites, data, fio(''),
    h('h1', {class: 'titulo'}, h('span', null, 'Sua carta de'), ' ', h('em', null, 'hoje')), risco(),
    h('p', {class: 'frase'}, 'Respire, pense em como você está', h('br'), 'e toque na carta.'),
    h('div', {class: 'mesa-carta'}, brilhos(), carta),
    h('button', {type: 'button', class: 'virar-botao', onclick: virar}, peca('mao', '0 0 48 52', MAO), 'Toque para virar'),
    fio('baixo')));
  tela.replaceChildren(h('div', {class: 'cena aberta'}, ...enfeites, data, h('h1', null, nome), h('div', {class: 'mesa-carta'}, carta),
    h('div', {class: 'cartao'}, h('p', null, leitura)),
    temEmail() ? [h('div', {class: 'cartao'}, h('h2', null, 'Para você pensar'), h('p', null, pergunta), h('p', {class: 'suave'}, 'Amanhã tem outra carta.')), ofertas()]
      : portao('Ver a pergunta da sua carta', ['A pergunta de hoje', 'Horóscopo completo e "bateu?"', 'Calendário e mapa de lugares'], () => desenhar(true)),
    h('p', {class: 'suave'}, 'Carta para refletir. Não prevê o que vai acontecer.')));
}
casca('carta-do-dia');
document.querySelectorAll('.barra-astro i').forEach((el, i) => el.replaceChildren(peca('icone', '0 0 48 48', ICONES[i])));
desenhar(estado().cartaVirada === iso(new Date()));
