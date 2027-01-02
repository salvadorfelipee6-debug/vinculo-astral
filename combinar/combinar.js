// Vocês dois. Três momentos: os dados, a mistura em ouro e o resultado, que é uma tela própria.
// Grátis: signos, número, veredito e duas das três barras. Com e-mail: tudo o que sai das datas. Na trilha: os capítulos.
// O convite leva só signos depois do #, que não chega ao servidor. As datas não saem do aparelho.
import {SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import {h, estado, guardar, planoAtual, campoData, isoDe} from '../experiencia/base.js';
import {casca, temEmail, portao, evento, confianca, ofertaAnual, irAoPainel, CHECKOUT} from '../astro/casca.js';
import {comOrigem} from '../experiencia/origem.js';
import {icone, voluta, constelacao, fio} from '../astro/icones.js';
import {janelaMandar} from '../astro/mandar.js';
import {curtos, curto} from '../astro/curtos.js';
import {ARCANOS} from '../carta-do-dia/arcanos.js';
import {ceuDe, soSigno, escreverCeu, lerCeu, sintonia, faixa} from './calculo.js';
import {veredito, DATAS, puxa, pega, lerLua, lerVenus, CASAL, cartaDoCasal} from './textos.js';
import {VAIVEM} from './vaivem.js';
import {capitulos} from './capitulos.js';
import {medalhoes, anel, misturar} from './arte.js';

const tela = document.getElementById('tela'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let plano = 0, comMistura = false;
const nomeCurto = t => (t || '').trim().slice(0, 24);
const link = (de, nome, com, nomeDele) => `${location.origin}/combinar/#${new URLSearchParams({de: escreverCeu(de), ...(nome && {n: nome}), ...(com && {com: escreverCeu(com)}), ...(nomeDele && {m: nomeDele})})}`;
const convidar = (eu, nome) => janelaMandar({titulo: 'Mandar para ele', explica: 'Ele abre, coloca a data dele e vê a combinação. Vão só os seus signos, nunca a sua data.', texto: 'Fiz a nossa combinação de signos. Coloca a sua data aqui para ver:', url: link(eu, nome)});
const ceuDela = s => ceuDe(s.data), ceuDele = s => s.dataDele ? ceuDe(s.dataDele) : soSigno(s.signoDele);
const temOsDois = s => s.data && (s.dataDele || s.signoDele != null);

// ---------- o que aparece de graça: signos, número e veredito ----------
function abertura(eu, ele, r, {voltar, mandar}) {
  const nomes = [SIGN_NAMES[eu.sun], SIGN_NAMES[ele.sun]], roda = anel(r.total, 'compatibilidade', calmo), lado = (i, k) => h('p', {class: 'dono ' + k}, h('b', null, SIGN_NAMES[i]), h('small', null, DATAS[i]));
  const melhor = [['na atração', r.atracao], ['na conversa', r.conversa], ['no ritmo emocional', r.ritmo]].sort((a, b) => b[1] - a[1])[0][0];
  setTimeout(roda.encher, 350);
  return [
    constelacao(0, 'c1'), constelacao(1, 'c2'),
    h('div', {class: 'topo-dois'}, voltar ? h('button', {type: 'button', class: 'redondo', 'aria-label': 'Voltar e mudar os dados', onclick: voltar}, icone('voltar')) : h('span'),
      h('p', {class: 'sobre'}, h('span', {'aria-hidden': 'true'}, '✦'), 'Compatibilidade', h('span', {'aria-hidden': 'true'}, '✦')),
      mandar ? h('button', {type: 'button', class: 'redondo', 'aria-label': 'Mandar para ele', onclick: mandar}, icone('encontro')) : h('span')),
    h('h1', null, 'Vocês dois'), voluta(), h('p', {class: 'par'}, `${nomes[0]} + ${nomes[1]}`), h('p', {class: 'veredito'}, veredito(eu.sun, ele.sun)),
    medalhoes(eu.sun, ele.sun),
    h('div', {class: 'numero'}, lado(eu.sun, 'ela'), roda, lado(ele.sun, 'ele')),
    h('p', {class: 'faixa'}, h('b', null, faixa(r.total)), `O ponto mais forte de vocês está ${melhor}.`)
  ];
}
// Uma linha com ícone, texto e barra. Trancada, mostra a barra borrada e diz o que abre.
function linha(ic, titulo, sub, valor, texto, trancada) {
  return h('div', {class: trancada ? 'vidro linha-dois trancada' : 'vidro linha-dois'}, icone(ic, 'bola', 1.4),
    h('div', null, h('h3', null, titulo), h('p', {class: 'sub'}, sub)),
    h('div', {class: 'medida', role: 'img', 'aria-label': trancada ? 'Trancado' : `${valor}%`}, trancada ? icone('cadeado') : h('b', null, valor, h('small', null, '%')), h('i', null, h('u', {style: `width:${trancada ? 68 : valor}%`}))), texto && h('p', {class: 'texto'}, texto));
}
const SUB = {atracao: v => v >= 74 ? 'Puxa forte' : v >= 62 ? 'Puxa, com calma' : 'Cresce aos poucos', conversa: v => v >= 74 ? 'Flui fácil' : v >= 62 ? 'Flui com atenção' : 'Pede tradução', ritmo: v => v >= 74 ? 'Batem parecido' : v >= 62 ? 'Batem perto' : 'Tempos diferentes'};
const barras = (r, aberta) => h('section', {class: 'tres-barras', 'aria-label': 'Três medidas de vocês'},
  linha('amor', 'Atração', SUB.atracao(r.atracao), r.atracao), linha('fala', 'Conversa', SUB.conversa(r.conversa), r.conversa),
  aberta ? linha('moon', 'Ritmo emocional', SUB.ritmo(r.ritmo), r.ritmo) : linha('moon', 'Ritmo emocional', 'Abre com e-mail', 0, '', true));

// ---------- com o e-mail: o que sai das datas ----------
function cartaDeVoces(eu, ele) {
  const n = cartaDoCasal(eu, ele), [num, nome, , , arte] = ARCANOS[n], virada = estado().cartaCasal === `${eu.sun}.${ele.sun}.${n}`;
  const texto = h('p', {class: 'carta-diz', role: 'status'}, virada ? [h('b', null, nome), CASAL[n]] : 'Toque na carta para virar.');
  const desenho = h('span', {class: 'arte', 'aria-hidden': 'true'}); desenho.innerHTML = `<svg viewBox="0 0 100 120" fill="none" stroke="#dcb76e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${arte}</svg>`;
  const carta = h('button', {type: 'button', class: virada ? 'carta-casal virada' : 'carta-casal', 'aria-label': virada ? `A carta de vocês: ${nome}` : 'Virar a carta de vocês', onclick: () => {
    if (carta.classList.contains('virada')) return;
    carta.classList.add('virada'); carta.setAttribute('aria-label', `A carta de vocês: ${nome}`); guardar({cartaCasal: `${eu.sun}.${ele.sun}.${n}`}); texto.replaceChildren(h('b', null, nome), CASAL[n]);
  }}, h('span', {class: 'giro-carta'}, h('span', {class: 'verso'}), h('span', {class: 'rosto'}, h('small', null, num), desenho, h('b', null, nome))));
  return h('section', {class: 'vidro ouro bloco-carta'}, h('h2', null, 'A carta de vocês'), carta, texto);
}
function comEmail(eu, ele, r) {
  const lista = (ic, titulo, sub, itens) => h('div', {class: 'vidro ouro lado'}, h('header', null, icone(ic, 'bola', 1.4), h('div', null, h('h3', null, titulo), h('p', {class: 'sub'}, sub))), h('ul', null, itens.map(t => h('li', null, t))));
  const [nome, quando, porque, depois] = VAIVEM[ele.moon ?? ele.sun];
  return [
    h('div', {class: 'lados', id: 'resto'}, lista('amor', 'O que puxa', 'Atração', puxa(eu, ele)), lista('noite', 'Onde pega', 'Pontos de atenção', pega(eu, ele))),
    ele.moon != null ? [linha('moon', 'Lua', `Conexão emocional: ${SIGN_NAMES[eu.moon]} e ${SIGN_NAMES[ele.moon]}`, r.lua, lerLua(eu.moon, ele.moon)), linha('venus', 'Vênus', `Romance: ${SIGN_NAMES[eu.venus]} e ${SIGN_NAMES[ele.venus]}`, r.venus, lerVenus(eu.venus, ele.venus))]
      : h('div', {class: 'vidro falta-data'}, h('p', null, 'Com a data dele aparecem também a Lua e a Vênus dos dois, e o número fica mais certeiro.'), curtos(curto('Colocar a data dele', () => { location.hash = 'dados'; }))),
    h('section', {class: 'vidro vaivem'}, h('p', {class: 'sobre'}, 'O vai e volta entre vocês'), h('h2', null, nome), h('p', {class: 'sub'}, `${ele.moon != null ? `Pela Lua dele em ${SIGN_NAMES[ele.moon]}` : `Pelo signo dele, ${SIGN_NAMES[ele.sun]}`}`),
      h('dl', null, [['Quando ele esfria', quando], ['Por quê', porque], ['O que costuma vir depois', depois]].flatMap(([t, d]) => [h('dt', null, t), h('dd', null, d)])),
      h('p', {class: 'miudo'}, 'É tendência do signo, não desculpa. Conta mais o que ele faz e o que vocês combinam.')),
    cartaDeVoces(eu, ele)
  ];
}

const copiar = texto => { const b = h('button', {type: 'button', class: 'copiar', onclick: async () => { try { await navigator.clipboard.writeText(texto); b.textContent = 'Copiada'; } catch { b.textContent = 'Segure no texto para copiar'; } }}, 'Copiar a mensagem'); return b; };

// ---------- os capítulos: prévia de verdade para quem ainda não tem a trilha ----------
function capitulosDeVoces(eu, ele) {
  const aberto = plano >= 1;
  return h('section', {class: 'capitulos'}, h('h2', null, 'Os capítulos de vocês'), h('p', {class: 'suave'}, aberto ? 'Tudo aberto para você.' : 'A primeira linha de cada um já é a de vocês.'),
    capitulos(eu.sun, ele.sun).map((c, i) => h('article', {class: aberto ? 'vidro capitulo' : 'vidro capitulo fechado'}, icone(c.arte, 'bola', 1.4), h('div', null, h('p', {class: 'sub'}, `Capítulo ${i + 1}`), h('h3', null, c.titulo),
      h('p', null, aberto ? c.inteiro : /[.!?]$/.test(c.previa) ? c.previa : c.previa + '…'),
      aberto ? h('dl', null, c.partes.flatMap(([t, d]) => [h('dt', null, t), h('dd', null, d, t === 'Uma mensagem possível' && copiar(d))])) : [h('span', {class: 'borrado', 'aria-hidden': 'true'}, h('i'), h('i')), h('p', {class: 'dentro'}, c.dentro)]), !aberto && icone('cadeado', 'tranca'))),
    aberto ? h('a', {class: 'principal', href: '../experiencia/'}, 'Voltar ao início', icone('casa')) : [
      h('a', {class: 'principal pulsa dupla', href: comOrigem(CHECKOUT), onclick: () => evento('checkout')}, h('span', null, 'Desbloquear a combinação completa + trilha de 7 passos'), h('small', null, 'R$ 27,90 · você paga uma vez só')),
      h('p', {class: 'suave'}, 'A trilha são 7 passos para entender o vai e volta entre vocês, com ajuda para responder as mensagens dele.'),
      confianca(), h('details', {class: 'vidro reler'}, h('summary', null, 'Plano anual: 12 meses de acesso', icone('abrir')), ofertaAnual()),
      h('p', {class: 'ja-comprou'}, 'Já comprou? ', h('a', {href: '../experiencia/?comprei'}, 'Entrar com o meu e-mail'))]);
}

function resultado(eu, ele, acoes, abriuAgora) {
  const r = sintonia(eu, ele), aberta = temEmail() || plano >= 1;
  if (aberta && plano < 1) evento('oferta');
  // O painel usa isto para saber o que ela já viu. O link de outra pessoa não conta.
  if (acoes.meu) guardar({visto: {...estado().visto, dois: Date.now(), ...(plano >= 1 && {compat: Date.now()})}});
  const nota = h('details', {class: 'conta'}, h('summary', null, 'Como chego nesse número'), h('p', null, ele.moon != null ? 'Comparo Sol, Lua, Mercúrio, Vênus e Marte dos dois, pela distância entre os signos. Sem a hora de nascimento, a Lua é aproximada.' : 'Comparo os seus planetas com o Sol dele, pela distância entre os signos. Com a data dele entram a Lua, Mercúrio, Vênus e Marte.', ' O número mede quanto os dois mapas combinam. Não mede o que ele sente e não prevê o que vai acontecer.'));
  tela.replaceChildren(h('div', {class: abriuAgora ? 'dois' : 'dois entra'}, abertura(eu, ele, r, acoes), barras(r, aberta), nota,
    aberta ? [comEmail(eu, ele, r), irAoPainel(), capitulosDeVoces(eu, ele)]
      : portao(`O que há por trás dos ${r.total}%`, ['O ritmo emocional de vocês', 'O que puxa e onde pega', ele.moon != null && 'A Lua e a Vênus dos dois', 'O vai e volta: quando ele esfria e o que costuma vir depois', 'A carta de tarô de vocês'].filter(Boolean), () => resultado(eu, ele, acoes, true)),
    curtos(acoes.mandar && curto('Mandar para ele', acoes.mandar, 'enviar'), acoes.voltar && curto(acoes.nomeVoltar || 'Mudar os dados', acoes.voltar))));
  const parar = abriuAgora ? '.tres-barras' : location.hash === '#capitulos' ? '.capitulos' : null, alvo = parar && tela.querySelector(parar);
  if (alvo) requestAnimationFrame(() => alvo.scrollIntoView({behavior: abriuAgora && !calmo ? 'smooth' : 'auto', block: 'start'})); else window.scrollTo(0, 0);
}
const revelar = (eu, ele, depois) => calmo ? depois() : misturar(tela, eu.sun, ele.sun, depois);

// ---------- quem abriu o link que ela mandou ----------
function convidado(de, nome) {
  const quem = nome || 'Alguém', meu = campoData('', {required: true}), apelido = h('input', {maxlength: 24, placeholder: 'Se quiser', autocomplete: 'given-name'});
  tela.replaceChildren(h('div', {class: 'entra estreito'}, fio(), h('p', {class: 'rotulo'}, 'Convite'), h('h1', null, `${quem} quer ver a combinação de vocês`),
    h('p', {class: 'suave'}, 'Coloque a sua data. Ela não é enviada: o link de volta leva só os seus signos.'),
    h('form', {class: 'cartao', onsubmit: e => {
      e.preventDefault();
      const eu = ceuDe(isoDe(meu.value)), meuNome = nomeCurto(apelido.value), r = sintonia(de, eu);
      const mandar = () => janelaMandar({titulo: `Mandar de volta para ${quem}`, explica: 'Vão só os signos de vocês. A sua data fica aqui.', texto: 'Olha a nossa combinação:', url: link(de, nome, eu, meuNome)});
      revelar(de, eu, () => { tela.replaceChildren(h('div', {class: 'dois entra'}, abertura(de, eu, r, {mandar}), linha('amor', 'Atração', SUB.atracao(r.atracao), r.atracao), linha('fala', 'Conversa', SUB.conversa(r.conversa), r.conversa),
        h('button', {type: 'button', class: 'principal pulsa', onclick: mandar}, `Mandar de volta para ${quem}`, icone('seta')), curtos(curto('Ver o meu mapa astral', '../mapa/')))); window.scrollTo(0, 0); });
    }}, h('label', {class: 'campo'}, 'Sua data de nascimento', meu), h('label', {class: 'campo'}, 'Seu nome', apelido), h('button', {class: 'principal'}, 'Ver a combinação', icone('encontro')))));
}

// ---------- os dados de vocês ----------
function formulario() {
  const s = estado(), meu = campoData(s.data, {required: true}), dele = campoData(s.dataDele, {'aria-label': 'Data de nascimento dele'});
  const nome = h('input', {maxlength: 24, value: s.nome, placeholder: 'Se quiser', autocomplete: 'given-name'});
  const signoDele = h('select', null, h('option', {value: ''}, 'Escolher o signo'), SIGN_NAMES.map((n, i) => h('option', {value: i, selected: !s.dataDele && s.signoDele === i}, `${SIGN_GLYPHS[i]}\uFE0E ${n}`)));
  dele.addEventListener('input', () => dele.setCustomValidity(!dele.value || isoDe(dele.value) ? '' : 'Escreva dia, mês e ano, como 05/09/1994.'));
  signoDele.addEventListener('change', () => { if (!dele.value) dele.setCustomValidity(''); });
  tela.replaceChildren(h('div', {class: 'entra estreito dados-dois'}, fio(), h('p', {class: 'rotulo'}, 'De graça, sem cadastro'), h('h1', null, 'Vocês dois'),
    h('p', {class: 'suave'}, 'Veja quanto os dois mapas combinam, o que puxa e onde pega.'),
    h('form', {class: 'vidro', onsubmit: e => {
      e.preventDefault();
      const signo = signoDele.value === '' ? null : Number(signoDele.value);
      if (!isoDe(dele.value) && (dele.value || signo == null)) { dele.setCustomValidity('Escreva a data dele ou escolha o signo.'); dele.reportValidity(); return; }
      guardar({data: isoDe(meu.value), dataDele: isoDe(dele.value) || '', signoDele: isoDe(dele.value) ? ceuDe(isoDe(dele.value)).sun : signo, nome: nomeCurto(nome.value)});
      // O voltar do navegador cai no formulário, e não no mesmo resultado.
      comMistura = true; if (location.hash !== '#dados') history.replaceState(null, '', '#dados'); location.hash = 'resultado';
    }}, h('fieldset', null, h('legend', null, 'Você'), h('label', {class: 'campo'}, 'Seu nome', nome), h('label', {class: 'campo'}, 'Sua data de nascimento', meu)),
      h('fieldset', null, h('legend', null, 'Ele'), h('label', {class: 'campo'}, 'A data de nascimento dele', dele), h('p', {class: 'ou'}, 'ou, se você não sabe a data'), h('label', {class: 'campo'}, 'O signo dele', signoDele)),
      h('button', {class: 'principal'}, 'Ver a combinação', icone('encontro'))),
    h('p', {class: 'convite'}, 'Não sabe nenhum dos dois? ', h('button', {type: 'button', class: 'link', onclick: () => {
      if (!isoDe(meu.value)) { meu.reportValidity(); meu.focus(); return; }
      guardar({data: isoDe(meu.value), nome: nomeCurto(nome.value)}); convidar(ceuDe(isoDe(meu.value)), nomeCurto(nome.value));
    }}, 'Mandar um convite para ele preencher'))));
  window.scrollTo(0, 0);
}

function desenhar() {
  document.querySelector('.janela')?.close();
  const q = new URLSearchParams(location.hash.slice(1)), de = lerCeu(q.get('de')), com = lerCeu(q.get('com')), s = estado();
  if (de && !com) return convidado(de, nomeCurto(q.get('n')));
  if (de && com) return resultado(de, com, {nomeVoltar: 'Fazer outra combinação', voltar: () => { history.replaceState(null, '', location.pathname + '#dados'); desenhar(); }});
  if (location.hash === '#dados' || !temOsDois(s)) return formulario();
  const eu = ceuDela(s), ele = ceuDele(s), mostrar = () => resultado(eu, ele, {meu: true, voltar: () => { location.hash = 'dados'; }, mandar: () => convidar(eu, s.nome)});
  if (comMistura) { comMistura = false; revelar(eu, ele, mostrar); } else mostrar();
}
casca('combinar');
window.addEventListener('hashchange', desenhar);
// O formulário não depende do plano e aparece na hora. O resultado espera, para não mostrar trancado o que já é dela.
const comResultado = () => new URLSearchParams(location.hash.slice(1)).has('com') || (!/^#(dados|de=)/.test(location.hash) && temOsDois(estado()));
let desenhado = false;
const primeira = () => { if (!desenhado) { desenhado = true; desenhar(); } };
if (comResultado()) setTimeout(primeira, 1500); else primeira(); // internet lenta não deixa a tela em branco
planoAtual().then(p => { plano = p; if (!desenhado) primeira(); else if (p && tela.querySelector('.dois')) desenhar(); });
