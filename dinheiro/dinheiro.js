// Stories: e-mail → nascimento → 3 cartões grátis → meta → oferta → plano de 30 dias. Respostas só neste aparelho.
import {natal, SIGN_NAMES} from '../membros/astro.js';
import {CAPITAIS} from '../experiencia/dados.js';
import {SIGNOS, METAS, plano} from './textos.js';

const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const CHAVE = 'va-dinheiro';
let s = JSON.parse(localStorage.getItem(CHAVE) || '{}');
s.feitos ||= [];
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(s));
const tela = document.getElementById('tela'), barras = document.getElementById('barras'), som = document.getElementById('som');
let ouvindo = false;

function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : k === 'class' ? el.className = v : v === false || v == null ? 0 : el.setAttribute(k, v === true ? '' : v);
  el.append(...filhos.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false).map(f => f.nodeType ? f : document.createTextNode(f)));
  return el;
}
function falar() {
  window.speechSynthesis?.cancel();
  if (!ouvindo || !window.speechSynthesis) return;
  const f = new SpeechSynthesisUtterance([...tela.querySelectorAll('h1,p')].map(n => n.textContent).join('. '));
  f.lang = 'pt-BR'; speechSynthesis.speak(f);
}
if (!('speechSynthesis' in window)) som.hidden = true;
som.onclick = () => { ouvindo = !ouvindo; som.textContent = ouvindo ? '🔊 Ouvindo' : '🔈 Ouvir'; som.setAttribute('aria-pressed', String(ouvindo)); falar(); };
function cartao(cor, passo, ...nos) {
  document.body.dataset.cor = cor;
  barras.replaceChildren(...[0, 1, 2, 3, 4, 5].map(i => h('i', {class: i <= passo ? 'on' : ''})));
  tela.replaceChildren(h('div', {style: 'display:contents'}, ...nos));
  tela.scrollTop = 0; falar();
}
const botao = (t, fazer, classe) => h('button', {type: 'button', class: classe, onclick: fazer}, t);
const seguir = (t, fazer) => h('div', {class: 'fim'}, botao(t, fazer, 'cheio'));
async function api(corpo) { try { const r = await fetch('/api/lead', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo)}); return r.ok ? await r.json() : null; } catch { return null; } }
const evento = step => { if (s.lead) api({id: s.lead, step}); };

function entrada() {
  const email = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'seu@email.com', 'aria-label': 'Seu e-mail'});
  const idade = h('input', {type: 'checkbox', required: true});
  const aviso = h('p', {class: 'menor', role: 'alert'});
  cartao('verde', 0, h('h1', null, 'Por que o seu dinheiro não sobra?'), h('p', {class: 'grande'}, 'Veja em 2 minutos o seu jeito de ganhar, gastar e travar, pelo seu mapa.'),
    h('form', {class: 'fim', onsubmit: async e => {
      e.preventDefault();
      const r = await api({email: email.value, entrada: 'dinheiro'});
      if (!r && !LOCAL) { aviso.textContent = 'Não consegui registrar agora. Tente de novo.'; return; }
      s.lead = r?.id || null; s.entrou = true; salvar(); nascimento();
    }}, email, h('label', {class: 'marca'}, idade, 'Tenho 18 anos ou mais'), aviso, h('button', {class: 'cheio'}, 'Ver o meu, de graça'), h('p', {class: 'menor'}, 'Sem senha. Guardamos só o e-mail; o resto fica no seu aparelho.')));
}
function nascimento() {
  const data = h('input', {type: 'date', required: true, max: new Date().toISOString().slice(0, 10), value: s.data});
  const cidade = h('select', null, CAPITAIS.map((c, i) => h('option', {value: i, selected: i === (s.cidade ?? 24)}, c.name)));
  cartao('papel', 0, h('h1', null, 'Quando você nasceu?'), h('form', {onsubmit: e => { e.preventDefault(); s.data = data.value; if (Number(cidade.value) !== s.cidade) s.local = null; s.cidade = Number(cidade.value); salvar(); gratis(0); }},
    h('label', null, 'Data'), data, h('label', null, 'Capital mais próxima'), cidade, h('button', {class: 'cheio'}, 'Continuar')));
}
const mapa = () => natal(s.data, '', CAPITAIS[s.cidade]);
function gratis(i) {
  const n = mapa();
  const itens = [['lima', 'Seu talento', n.sun.idx, 0, 'Você rende quando pode'], ['coral', 'Seu jeito de gastar', n.venus.idx, 1, 'Quando o assunto é gastar, você'], ['lilas', 'Onde você trava', n.mars.idx, 2, 'O que costuma te segurar: você']];
  if (i === 0) evento('mapa');
  const [cor, nome, idx, campo, comeco] = itens[i];
  cartao(cor, i + 1, h('p', null, `${nome} · ${SIGN_NAMES[idx]}`), h('h1', null, `${comeco} ${SIGNOS[idx][campo]}.`), h('p', {class: 'menor'}, 'Leitura astrológica, para refletir. Parece com você?'),
    seguir(i < 2 ? 'Próximo' : 'E o que eu faço com isso?', () => i < 2 ? gratis(i + 1) : meta()));
}
function meta() {
  cartao('papel', 4, h('h1', null, 'O que você mais quer mudar?'), METAS.map(([k, t]) => botao(t, () => { s.meta = k; salvar(); oferta(); })));
}
function oferta() {
  evento('oferta');
  cartao('verde', 5, h('h1', null, '30 dias, 5 minutos por dia'), h('p', {class: 'grande'}, `Plano para: ${METAS.find(m => m[0] === s.meta)[1].toLowerCase()}.`), h('p', null, 'Dia 1: ' + plano(s.meta)[0]), h('p', null, 'Uma tarefa por dia, em texto ou áudio. R$ 19,90, uma vez.'), h('p', {class: 'menor'}, 'Não promete dinheiro e não indica investimento.'),
    seguir('Quero o meu plano', () => { evento('checkout'); if (LOCAL) { s.pago = true; salvar(); dia(); } else aviso(); }),
    botao('Salvar meu cartão', salvarImagem), botao('Mudar minha meta', meta));
}
// Ainda não existe o produto de R$ 19,90: em vez de cobrar, registra o interesse (é o que o teste mede).
function aviso() {
  cartao('lima', 5, h('h1', null, 'Seu interesse ficou anotado'), h('p', {class: 'grande'}, 'O plano de 30 dias abre em breve. Nada foi cobrado.'), seguir('Ver meu cartão de novo', oferta));
}
function salvarImagem() {
  const n = mapa(), c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
  const g = c.getContext('2d'); g.fillStyle = '#d8f26a'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = '#14231c';
  const escrever = (texto, y, tam) => { g.font = `700 ${tam}px Trebuchet MS, sans-serif`; let linha = ''; for (const p of texto.split(' ')) { if (g.measureText(linha + p).width > 900) { g.fillText(linha, 90, y); y += tam * 1.25; linha = ''; } linha += p + ' '; } g.fillText(linha, 90, y); return y + tam * 2; };
  let y = escrever('Meu jeito com o dinheiro', 240, 84);
  y = escrever('Talento: ' + SIGNOS[n.sun.idx][0], y, 52); y = escrever('No gasto: ' + SIGNOS[n.venus.idx][1], y, 52); escrever('Onde travo: ' + SIGNOS[n.mars.idx][2], y, 52);
  escrever('vinculoastral.pages.dev/dinheiro', 1800, 40);
  c.toBlob(b => { const a = h('a', {href: URL.createObjectURL(b), download: 'meu-jeito-com-dinheiro.png'}); document.body.append(a); a.click(); a.remove(); });
}
function dia() {
  const lista = plano(s.meta), i = s.feitos.length;
  if (i >= lista.length) return cartao('lima', 5, h('h1', null, '30 dias feitos'), h('p', {class: 'grande'}, 'Você terminou o plano.'), seguir('Ver o que fiz', historico));
  const hoje = new Date().toDateString(), fez = s.feitos.at(-1) && new Date(s.feitos.at(-1)).toDateString() === hoje;
  cartao(['lima', 'coral', 'lilas', 'verde'][i % 4], Math.floor(i / 5), h('p', null, `Dia ${i + 1} de 30`), h('h1', null, lista[i]), fez && h('p', {class: 'menor'}, 'Você já fez uma hoje. Pode parar ou seguir.'),
    seguir('Fiz', () => { s.feitos.push(Date.now()); salvar(); if (s.feitos.length === 1) evento('passo1'); if (s.feitos.length === 7) evento('passo7'); feito(); }), i > 0 && botao('Ver o que fiz', historico));
}
function feito() {
  cartao('papel', 5, h('h1', null, `${s.feitos.length} ${s.feitos.length === 1 ? 'dia feito' : 'dias feitos'}`), h('p', {class: 'grande'}, 'A próxima tarefa já está esperando.'), seguir('Voltar', dia));
}
function historico() {
  cartao('papel', 5, h('h1', null, 'O que você já fez'), plano(s.meta).slice(0, s.feitos.length).map((t, i) => h('p', null, `Dia ${i + 1}: ${t}`)), seguir('Voltar', dia), botao('Apagar tudo deste aparelho', () => { if (confirm('Apagar seus dados deste aparelho?')) { localStorage.removeItem(CHAVE); location.reload(); } }));
}
!s.entrou ? entrada() : !s.data ? nascimento() : s.pago && LOCAL ? dia() : s.meta ? oferta() : gratis(0);
