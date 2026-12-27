// Seu signo e os outros: a órbita para escolher com quem, e o dia, a semana, o mês e o ano.
// A órbita adapta a ideia do "AI Orchestration Orbit" (21st.dev, @limck2888) sem React.
import {natal, SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import * as ceu from '../experiencia/ceu.js';
import {h, estado, guardar, planoAtual, ceuDeFundo} from '../experiencia/base.js';
import {combinar, SLUG, ELEMENTO} from './dados.js';
import {blocoAreas} from './areas.js';

const tela = document.getElementById('tela'), q = new URLSearchParams(location.search);
const g = i => SIGN_GLYPHS[i];
const fmt = (d, o = {day: '2-digit', month: '2-digit'}) => new Date(d).toLocaleDateString('pt-BR', o);
const salvo = estado();
let eu = SLUG.indexOf(q.get('eu'));
if (eu < 0) eu = salvo.data ? natal(salvo.data, '12:00').sun.idx : null;
let com = SLUG.indexOf(q.get('com'));
let periodo = 'hoje', plano = 0;

const endereco = () => history.replaceState(null, '', `?eu=${SLUG[eu]}${com >= 0 ? `&com=${SLUG[com]}` : ''}`);
function escolher() {
  tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'De graça'), h('h1', null, 'Qual é o seu signo?'),
    h('p', {class: 'suave'}, 'Depois você vê com quem combina e como está o seu dia.'),
    h('div', {class: 'signos-grade'}, SIGN_NAMES.map((n, i) => h('button', {type: 'button', class: 'modulo', onclick: () => { eu = i; com = -1; endereco(); tudo(); }}, h('span', {class: 'icone', 'aria-hidden': 'true'}, g(i)), h('b', null, n)))),
    h('p', null, h('a', {href: '../mapa/'}, 'Não sei o meu: calcular pelo nascimento'))));
}

function orbita(tocar) {
  const botoes = SIGN_NAMES.map((n, i) => h('button', {type: 'button', class: 'no', style: `--a:${i * 30}deg`, 'aria-label': `${SIGN_NAMES[eu]} com ${n}`, 'aria-pressed': String(i === com), onclick: () => tocar(i)},
    h('span', null, h('i', {'aria-hidden': 'true'}, g(i)), h('small', null, n))));
  return h('div', {class: 'orbita', role: 'group', 'aria-label': 'Escolha o outro signo'},
    h('div', {class: 'trilhas', 'aria-hidden': 'true'}), h('div', {class: 'giro'}, botoes),
    h('button', {type: 'button', class: 'nucleo', 'aria-label': 'Trocar o meu signo', onclick: () => escolher()}, h('i', {'aria-hidden': 'true'}, g(eu)), h('b', null, SIGN_NAMES[eu]), h('small', null, 'trocar')));
}

function detalhe() {
  if (com < 0) return h('div', {class: 'bloco convite-toque'}, h('h2', null, 'Toque em um signo'), h('p', {class: 'suave'}, `Veja o que acontece entre ${SIGN_NAMES[eu]} e cada um dos doze.`));
  const c = combinar(eu, com), volta = combinar(com, eu);
  return [blocoAreas(h, eu, com, plano >= 1, () => { location.href = '../experiencia/'; }), h('article', {class: 'cartao combina'}, h('p', {class: 'rotulo'}, `${g(eu)} ${SIGN_NAMES[eu]} com ${g(com)} ${SIGN_NAMES[com]}`),
    h('h2', null, c.titulo), h('p', {class: 'grande'}, c.resumo),
    h('h3', null, 'O que puxa'), h('p', null, c.puxa), h('h3', null, 'Onde pega'), h('p', null, c.pega),
    h('h3', null, `Como se aproximar de ${SIGN_NAMES[com]}`), h('p', null, c.chegar),
    h('h3', null, 'Quando se afasta'), h('p', null, c.afasta),
    h('h3', null, 'E do outro lado'), h('p', null, c.ve), h('p', null, `Para se aproximar de você, ajuda saber: ${volta.chegar}`),
    eu !== com && h('button', {type: 'button', onclick: () => { [eu, com] = [com, eu]; endereco(); tudo(); }}, `Ver pelo lado de ${SIGN_NAMES[com]}`),
    h('button', {type: 'button', onclick: async e => { const url = location.href, texto = `${SIGN_NAMES[eu]} com ${SIGN_NAMES[com]}: ${c.titulo}. ${c.resumo}`;
      try { if (navigator.share) await navigator.share({text: texto, url}); else { await navigator.clipboard.writeText(`${texto} ${url}`); e.target.textContent = 'Copiado'; } } catch {} }}, 'Mandar para uma amiga'))];
}

const linhaDia = d => h('li', {class: d.tipo}, h('b', null, fmt(d.data, {weekday: 'short', day: '2-digit', month: '2-digit'})), h('em', null, d.titulo), h('small', null, ceu.ROTULO[d.tipo]));
function previsao() {
  const agora = new Date(), fechado = p => plano < 1 && p !== 'hoje';
  const abas = h('div', {class: 'abas'}, [['hoje', 'Hoje'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']].map(([k, t]) => h('button', {type: 'button', 'aria-pressed': String(k === periodo), onclick: () => { periodo = k; document.getElementById('previsao').replaceWith(previsao()); }}, fechado(k) ? `🔒 ${t}` : t)));
  let corpo;
  if (fechado(periodo)) {
    corpo = h('div', {class: 'cartao'}, h('h2', null, `A ${periodo === 'ano' ? 'previsão do ano' : periodo === 'mes' ? 'previsão do mês' : 'sua semana'} de ${SIGN_NAMES[eu]}`),
      h('p', null, periodo === 'semana' ? 'Os sete dias, com os melhores para conversar.' : periodo === 'mes' ? 'O calendário do afeto, dia a dia, e as viradas da Lua.' : 'O tema do ano, as temporadas de Vênus no seu signo e as luas cheias.'),
      h('p', {class: 'suave'}, 'Faz parte da trilha: R$ 27,90, uma vez só.'), h('a', {class: 'principal', href: '../experiencia/'}, 'Liberar no painel'));
  } else if (periodo === 'hoje') {
    const d = ceu.dia(agora, eu);
    corpo = h('div', {class: 'cartao'}, h('p', {class: 'selo-dia ' + d.tipo}, ceu.ROTULO[d.tipo]), h('h2', null, d.titulo), h('p', null, d.texto), h('p', null, h('b', null, 'Para hoje: '), d.fazer), h('p', {class: 'suave'}, `${d.fase.name}, Lua em ${d.lua}.`));
  } else if (periodo === 'semana') {
    corpo = h('ul', {class: 'dias'}, ceu.semana(agora, eu).map(linhaDia));
  } else if (periodo === 'mes') {
    const m = ceu.mes(agora, eu), info = h('p', {class: 'suave', role: 'status'}, 'Toque em um dia.');
    corpo = h('div', null, h('div', {class: 'cartao'}, h('h2', null, `Afeto em ${fmt(agora, {month: 'long'})}`), h('p', null, m.tema[1])),
      h('div', {class: 'calendario'}, ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => h('small', null, x)), Array.from({length: m.inicio}, () => h('span')),
        m.dias.map(d => h('button', {type: 'button', class: d.tipo + (d.data.getDate() === agora.getDate() ? ' hoje' : ''), onclick: () => info.textContent = `${fmt(d.data)}: ${d.titulo}, ${ceu.ROTULO[d.tipo]}`}, String(d.data.getDate())))),
      info, m.viradas.map(v => h('p', null, h('b', null, `${fmt(v.data)} · ${v.nome}: `), `bom para ${v.para}.`)));
  } else {
    const ano = agora.getMonth() === 11 ? agora.getFullYear() + 1 : agora.getFullYear(), a = ceu.ano(ano, eu);
    corpo = h('div', {class: 'cartao'}, h('p', {class: 'rotulo'}, `${SIGN_NAMES[eu]} em ${ano}`), h('h2', null, a.tema[0]), h('p', null, a.tema[1]),
      h('h3', null, 'Temporadas de afeto'), a.temporadas.length ? a.temporadas.map(t => h('p', null, `De ${fmt(t.de)} a ${fmt(t.ate)}`)) : h('p', null, 'Neste ano Vênus não passa pelo seu signo.'),
      h('h3', null, 'Luas cheias'), h('p', null, a.cheias.map(v => fmt(v.data)).join(' · ')));
  }
  return h('section', {id: 'previsao'}, h('h2', null, `Como está para ${SIGN_NAMES[eu]}`), abas, corpo);
}

function tudo() {
  if (eu == null) return escolher();
  const area = h('div', {id: 'detalhe'}, detalhe());
  const orb = orbita(i => {
    com = i; endereco(); area.replaceChildren(...[detalhe()].flat());
    orb.querySelectorAll('.no').forEach((b, k) => b.setAttribute('aria-pressed', String(k === com)));
    if (innerWidth < 900) area.scrollIntoView({behavior: 'smooth', block: 'start'});
  });
  tela.replaceChildren(h('div', {class: 'entra'}, h('p', {class: 'rotulo'}, `${ELEMENTO(eu)} · de graça`), h('h1', null, `${SIGN_NAMES[eu]} e os outros signos`),
    h('div', {class: 'signo-grade'}, h('div', {class: 'col-orbita'}, orb), area),
    h('h2', null, 'Todos de uma vez'),
    h('div', {class: 'todos'}, SIGN_NAMES.map((n, i) => { const c = combinar(eu, i); return h('button', {type: 'button', class: `linha-signo ${c.tom}`, onclick: () => { com = i; endereco(); tudo(); document.getElementById('detalhe').scrollIntoView({block: 'start'}); }}, h('span', {'aria-hidden': 'true'}, g(i)), h('b', null, n), h('small', null, c.titulo)); })),
    previsao(),
    h('div', {class: 'cartao destino'}, h('h2', null, 'Signo é o começo'), h('p', null, 'O mapa mostra a sua Lua, a sua Vênus e o ascendente.'), h('a', {class: 'principal', href: '../mapa/'}, 'Fazer meu mapa completo'), h('a', {class: 'secundario', href: '../experiencia/'}, 'Acessar meu painel'))));
}
ceuDeFundo();
planoAtual().then(p => { plano = p; if (eu != null) guardar({visto: {...estado().visto, signo: Date.now()}}); tudo(); });
