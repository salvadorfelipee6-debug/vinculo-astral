// Cartas viradas: escolher → e-mail → data → três revelações → oferta da trilha.
// ?porta=voce ou ?porta=sumico escolhe a carta que abre no centro (um link por anúncio).
import {natal, SIGN_NAMES} from '../membros/astro.js';
import {CAPITAIS, SIGNOS} from '../experiencia/dados.js';
import {BARALHO, QUANDO_DEMORA, CARTAS, ORDEM, GANCHO_FINAL} from './textos.js';

const CHECKOUT = 'https://pay.kiwify.com.br/8oQROUY';
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const CHAVE = 'va-cartas', SAO_PAULO = 24;

let s = JSON.parse(localStorage.getItem(CHAVE) || '{}');
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(s));
const tela = document.getElementById('tela'), barras = document.getElementById('barras'), modal = document.getElementById('modal');

function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : k === 'class' ? el.className = v : v === false || v == null ? 0 : el.setAttribute(k, v === true ? '' : v);
  el.append(...filhos.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false).map(f => f.nodeType ? f : document.createTextNode(f)));
  return el;
}
let relogio;
function mostrar(passo, ...nos) {
  clearInterval(relogio);
  barras.replaceChildren(...(passo ? [1, 2, 3, 4, 5].map(n => h('i', {class: n <= passo ? 'on' : ''})) : []));
  tela.replaceChildren(h('div', {class: 'entra'}, ...nos));
  window.scrollTo(0, 0);
}
const principal = (texto, fazer) => h('button', {type: 'button', class: 'principal', onclick: fazer}, texto);

async function api(corpo) {
  try {
    const r = await fetch('/api/lead', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo)});
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
const evento = step => { if (s.lead) api({id: s.lead, step}); };

// Desenhos próprios das costas das cartas.
const raios = n => Array.from({length: n}, (_, i) => `<line x1="60" y1="6" x2="60" y2="${i % 2 ? 14 : 20}" transform="rotate(${i * 360 / n} 60 60)"/>`).join('');
const SIMBOLOS = {
  lua: '<path d="M70 34a28 28 0 1 0 0 52 22 22 0 1 1 0-52z" fill="#dcb76e" stroke="none"/><circle cx="82" cy="52" r="2.5" fill="#f1ebff"/>',
  sol: '<circle cx="60" cy="60" r="19" fill="#dcb76e" stroke="none"/><circle cx="60" cy="60" r="28"/>',
  olho: '<path d="M26 60q34-32 68 0q-34 32-68 0z"/><circle cx="60" cy="60" r="11" fill="#dcb76e" stroke="none"/>',
  flor: [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="60" cy="43" rx="9" ry="17" transform="rotate(${a} 60 60)"/>`).join('') + '<circle cx="60" cy="60" r="6" fill="#dcb76e"/>',
  no: '<circle cx="47" cy="60" r="21"/><circle cx="73" cy="60" r="21"/><circle cx="60" cy="60" r="3" fill="#dcb76e"/>'
};
function desenho(nome) {
  const caixa = h('span');
  caixa.innerHTML = `<svg viewBox="0 0 120 120" fill="none" stroke="#dcb76e" stroke-width="1.4" aria-hidden="true"><g class="gira" opacity=".7">${raios(24)}<circle cx="60" cy="60" r="40" stroke-dasharray="1 7"/></g>${SIMBOLOS[nome]}</svg>`;
  return caixa.firstChild;
}
const face = (arte, cima, meio, baixo) => h('span', {class: 'face'}, h('small', null, cima), desenho(arte), h('b', null, meio), h('em', null, baixo));

// ---------- 1. Leque ----------
function leque() {
  const n = BARALHO.length, porta = new URLSearchParams(location.search).get('porta');
  let ativo = Math.max(0, BARALHO.findIndex(c => c.porta === porta));
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cartas = BARALHO.map((c, i) => h('button', {type: 'button', class: 'carta', onclick: () => { if (arrastou) return; i === ativo ? escolher(i) : ir(i); }}, face(c.arte, c.rotulo, c.pergunta, 'toque para virar')));
  const pontos = BARALHO.map(() => h('i'));
  function posicionar() {
    cartas.forEach((el, i) => {
      const d = ((i - ativo + n + 2) % n) - 2, a = Math.abs(d);
      el.style.transform = `translateX(${d * 34}%) translateY(${a * a * 9}px) rotate(${d * 7}deg) scale(${1 - a * .11})`;
      el.style.zIndex = 5 - a;
      el.style.opacity = a === 0 ? 1 : a === 1 ? .75 : .4;
      el.style.filter = a ? `blur(${a * 1.5}px)` : 'none';
      el.classList.toggle('sel', !a);
      el.tabIndex = a ? -1 : 0;
    });
    pontos.forEach((p, i) => p.className = i === ativo ? 'on' : '');
  }
  const ir = i => { ativo = (i + n) % n; posicionar(); girar(); };
  const parar = () => clearInterval(relogio);
  const girar = () => { parar(); if (!parado) relogio = setInterval(() => { if (!document.hidden && !modal.open) { ativo = (ativo + 1) % n; posicionar(); } }, 3800); };
  let x = null, arrastou = false;
  const palco = h('div', {class: 'leque', 'aria-label': 'Cartas viradas', role: 'group',
    onpointerdown: e => { x = e.clientX; arrastou = false; parar(); },
    onpointerup: e => { const d = e.clientX - (x ?? e.clientX); x = null; if (Math.abs(d) > 40) { arrastou = true; ir(ativo + (d < 0 ? 1 : -1)); } else girar(); },
    onpointercancel: girar,
    onkeydown: e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { ir(ativo + (e.key === 'ArrowRight' ? 1 : -1)); cartas[ativo].focus(); } }
  }, cartas);
  // Parar ao chegar no botão evita que a carta troque na hora do toque.
  const virar = principal('Virar esta carta', () => escolher(ativo));
  virar.addEventListener('pointerenter', parar); virar.addEventListener('pointerdown', parar); virar.addEventListener('focus', parar);
  mostrar(0, h('h1', null, 'Uma dessas cartas é a sua hoje'), h('p', {class: 'suave'}, 'Elas passam sozinhas. Pare na que te deu um aperto.'),
    palco, h('div', {class: 'pontos'}, pontos), virar);
  posicionar();
  porta && !parado ? (relogio = setTimeout(girar, 4000)) : girar();
}
function escolher(i) {
  s.carta = i; s.porta = BARALHO[i].porta; salvar(); evento('porta' + s.porta);
  s.entrou ? data() : email();
}

// ---------- 2. E-mail, data e uma pergunta ----------
function email() {
  const campo = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'seu@email.com'});
  const idade = h('input', {type: 'checkbox', required: true});
  const aviso = h('p', {class: 'suave', role: 'alert'});
  mostrar(1, h('h1', null, 'Sua carta está separada'), h('p', {class: 'suave'}, `“${BARALHO[s.carta].pergunta}”`),
    h('form', {onsubmit: async e => {
      e.preventDefault();
      const r = await api({email: campo.value, entrada: 'cartas'});
      if (!r && !LOCAL) { aviso.textContent = 'Não consegui registrar agora. Tente de novo em instantes.'; return; }
      s.entrou = true; s.lead = r?.id || null; salvar(); evento('porta' + s.porta); data();
    }},
      h('label', null, 'Seu e-mail', campo), h('label', null, idade, 'Tenho 18 anos ou mais'),
      h('button', {class: 'principal'}, 'Continuar'), aviso,
      h('p', {class: 'suave'}, 'Sem senha. Guardamos o e-mail para falar sobre o Vínculo Astral; o resto fica só neste aparelho.')));
}
function data() {
  if (s.data && s.demora != null) return revelar(s.vista || 0);
  const campo = h('input', {type: 'date', required: true, value: s.data, min: '1920-01-01', max: new Date().toISOString().slice(0, 10)});
  mostrar(2, h('h1', null, 'Quando você nasceu?'), h('p', {class: 'suave'}, 'A carta se abre pelo céu daquele dia.'),
    h('form', {onsubmit: e => { e.preventDefault(); s.data = campo.value; salvar(); evento('mapa'); demora(); }},
      h('label', null, 'Data de nascimento', campo), h('button', {class: 'principal'}, 'Continuar')));
}
function demora() {
  mostrar(2, h('h1', null, 'Quando ele demora, o que você faz primeiro?'),
    QUANDO_DEMORA.map(([o], i) => h('button', {type: 'button', class: 'opcao', onclick: () => { s.demora = i; salvar(); revelar(0); }}, o)));
}

// ---------- 3. Revelações ----------
function revelar(n) {
  s.vista = n; salvar();
  const tipo = ORDEM[s.porta][n], carta = CARTAS[tipo], cidade = CAPITAIS[SAO_PAULO];
  const planeta = {acorda: 'moon', aceita: 'venus', inteiro: 'sun'}[tipo];
  const idx = natal(s.data, '', cidade)[planeta].idx;
  // Sem hora, a Lua pode ter mudado de signo no meio do dia; dizer isso em vez de fingir certeza.
  const incerta = planeta === 'moon' && natal(s.data, '00:01', cidade).moon.idx !== natal(s.data, '23:59', cidade).moon.idx;
  const gancho = n === 2 ? GANCHO_FINAL : carta.gancho;
  const seguir = principal(n < 2 ? 'Virar a próxima carta' : 'Ver o que vem depois', () => n < 2 ? revelar(n + 1) : oferta());
  seguir.hidden = true;
  const verso = h('div', {class: 'verso', tabindex: -1},
    h('h2', null, carta.titulo),
    h('p', null, h('b', null, carta.elemento[idx % 4])),
    h('p', null, `${carta.inicio} ${SIGNOS[idx][carta.signo]}. É o que diz ${carta.abre} em ${SIGN_NAMES[idx]}.`),
    incerta && h('p', {class: 'suave', style: 'color:#5d4a86'}, 'Neste dia a Lua mudou de signo. Sem a hora, leia como aproximação.'),
    n === 0 && h('p', null, QUANDO_DEMORA[s.demora][1]),
    h('p', {class: 'gancho'}, gancho));
  const virar = h('div', {class: 'virar'}, h('div', {class: 'miolo'},
    h('button', {type: 'button', onclick: e => { virar.classList.add('aberta'); e.currentTarget.tabIndex = -1; e.currentTarget.setAttribute('aria-hidden', 'true'); verso.removeAttribute('inert'); verso.focus({preventScroll: true}); seguir.hidden = false; }},
      face(BARALHO[s.carta].arte, `Carta ${n + 1} de 3`, carta.titulo, 'toque para revelar')),
    verso));
  verso.setAttribute('inert', '');
  mostrar(n + 3, virar, seguir);
}

// ---------- 4. O que vem depois ----------
function levarParaTrilha() {
  // A trilha continua daqui sem pedir e-mail e data de novo; o que já estava lá é mantido.
  const t = JSON.parse(localStorage.getItem('va-experiencia') || '{}');
  localStorage.setItem('va-experiencia', JSON.stringify({data: s.data, hora: '', cidade: SAO_PAULO, lead: s.lead, ...t, entrou: true}));
}
function oferta() {
  evento('oferta');
  levarParaTrilha();
  const fechada = (arte, titulo, texto) => h('div', {class: 'virar fosca'}, h('span', {class: 'face'}, h('small', null, '🔒 ainda virada'), h('b', null, titulo), h('em', null, texto)));
  mostrar(5, h('h1', null, 'Você viu o que se passa em você'), h('p', null, 'Falta o que fazer com isso quando ele esfriar de novo.'),
    fechada('olho', 'Antes da próxima mensagem', 'Separar o que ele fez do que você concluiu, e um pedido pronto para falar com ele.'),
    fechada('no', 'O seu critério', 'O que você aceita, o que não aceita e o seu relatório no 7º passo.'),
    h('p', null, h('b', null, 'R$ 27,90, uma vez só.'), ' 7 dias para pedir reembolso.'),
    principal('Virar as cartas que faltam', () => { evento('checkout'); location.href = CHECKOUT; }),
    h('p', {class: 'suave'}, 'Para quem ainda tem contato com ele. Não é terapia. Depois de pagar, entre com o mesmo e-mail pelo link que você receber.'),
    LOCAL && principal('[teste local] simular pagamento', () => {
      const t = JSON.parse(localStorage.getItem('va-experiencia')); t.pagoTeste = true;
      localStorage.setItem('va-experiencia', JSON.stringify(t)); location.href = '../experiencia/';
    }),
    h('button', {type: 'button', class: 'opcao', onclick: () => { localStorage.removeItem(CHAVE); s = {}; leque(); }}, 'Apagar e tirar outra carta'));
}

document.getElementById('ajuda').onclick = () => {
  modal.replaceChildren(h('h2', null, 'Ajuda'), h('p', null, 'Ligue 180: violência contra a mulher.'), h('p', null, 'Ligue 190: perigo agora.'), h('p', null, 'CVV 188: conversar, de graça, a qualquer hora.'), principal('Fechar', () => modal.close()));
  modal.showModal();
};

s.vista != null && s.data ? revelar(s.vista) : leque();
