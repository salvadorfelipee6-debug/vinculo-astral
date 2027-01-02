// Calendário astral: fases da Lua e mudanças de signo (abertos) e os melhores dias dela (trilha).
import {completo, natal, SIGN_NAMES} from '../membros/astro.js';
import * as ceu from '../experiencia/ceu.js';
import {h, estado, planoAtual} from '../experiencia/base.js';
import {casca, temEmail, portao, ofertaCurta, formNascimento} from '../astro/casca.js';

const PLANETAS = [['sun', 'Sol', 'o clima geral muda'], ['mercury', 'Mercúrio', 'o jeito de conversar muda'], ['venus', 'Vênus', 'o jeito de dar e receber afeto muda'], ['mars', 'Marte', 'o jeito de agir muda']];
const tela = document.getElementById('tela');
let plano = 0, passo = 0;

function mudancas(primeiro, total) {
  const ceuDe = d => completo(ceu.iso(d), '12:00');
  let antes = ceuDe(ceu.somar(primeiro, -1));
  const out = [];
  for (let i = 0; i < total; i++) {
    const data = ceu.somar(primeiro, i), agora = ceuDe(data);
    for (const [k, nome, efeito] of PLANETAS) if (agora[k].idx !== antes[k].idx) out.push({data, texto: `${nome} entra em ${SIGN_NAMES[agora[k].idx]}: ${efeito}.`});
    antes = agora;
  }
  return out;
}

function desenhar() {
  const s = estado(), hoje = new Date();
  const primeiro = new Date(hoje.getFullYear(), hoje.getMonth() + passo, 1, 12), total = new Date(primeiro.getFullYear(), primeiro.getMonth() + 1, 0).getDate();
  const eventos = [...ceu.viradas(primeiro, total).map(v => ({data: v.data, texto: `${v.nome}: bom para ${v.para}.`})), ...mudancas(primeiro, total)].sort((a, b) => a.data - b.data);
  const signo = s.data ? natal(s.data, '12:00').sun.idx : null;
  const meus = plano >= 1 && signo != null;
  const info = h('p', {class: 'suave', role: 'status'}, 'Toque em um dia.');
  const grade = h('div', {class: 'calendario'}, ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => h('small', null, x)), Array.from({length: primeiro.getDay()}, () => h('span')),
    Array.from({length: total}, (_, i) => {
      const data = ceu.somar(primeiro, i), dele = eventos.filter(e => e.data.getDate() === i + 1), d = meus ? ceu.dia(data, signo) : null;
      const classe = ['d', d?.tipo, dele.length && 'tem', ceu.iso(data) === ceu.iso(hoje) && 'hoje'].filter(Boolean).join(' ');
      return h('button', {type: 'button', class: classe, onclick: () => { info.textContent = `Dia ${i + 1}, Lua em ${SIGN_NAMES[natal(ceu.iso(data), '12:00').moon.idx]}. ${d ? `${d.titulo}: ${ceu.ROTULO[d.tipo]}. ` : ''}${dele.map(e => e.texto).join(' ')}`; }}, String(i + 1));
    }));
  const nav = (rotulo, nome, para, desligado) => h('button', {type: 'button', 'aria-label': nome, disabled: desligado, onclick: () => { passo = para; desenhar(); }}, rotulo);
  tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'Calendário astral'),
    h('div', {class: 'mes-nav'}, nav('‹', 'Mês anterior', passo - 1, passo <= 0), h('h1', null, primeiro.toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'})), nav('›', 'Próximo mês', passo + 1, passo >= (temEmail() ? 11 : 0))),
    h('p', {class: 'suave'}, 'A cada mudança no céu, o clima muda um pouco. Veja o que vem e para que serve.'), grade, info, meus && h('p', {class: 'legenda'}, h('span', {class: 'bom'}, 'conversar'), h('span', {class: 'calmo'}, 'esperar')),
    h('ul', {class: 'eventos'}, eventos.map(e => h('li', null, h('b', null, e.data.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})), h('span', null, e.texto)))),
    !temEmail() ? portao('Ver os próximos meses', ['O ano inteiro pela frente', 'Fases da Lua e mudanças de signo', 'Tudo de graça'], desenhar)
      : plano < 1 ? ofertaCurta('Quer ver os seus melhores dias para conversar?', 'Com a trilha, o calendário pinta os dias bons para falar com ele e os de esperar, pelo seu signo. ')
        : signo == null && formNascimento(desenhar, {chamada: 'Pintar meus dias', comHora: false})));
}
casca('calendario');
planoAtual().then(p => { plano = p; desenhar(); });
