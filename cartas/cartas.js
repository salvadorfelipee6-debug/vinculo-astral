// Cartas viradas: escolher → perguntas → padrão + nome e data → três revelações → como agir → oferta.
// Outras ordens, para comparar: ?fluxo=b (um dado por tela, depois das perguntas) e ?fluxo=a (dados antes).
// ?porta=voce ou ?porta=sumico escolhe a carta que abre no centro (um link por anúncio).
import {natal, SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import {CAPITAIS, SIGNOS} from '../experiencia/dados.js';
import {BARALHO, PERGUNTAS, PADROES, AO_VOLTAR, OBJETIVO, ELE, ELE_OPCOES, CARTAS, ORDEM, GANCHO_FINAL, IMPULSO, COM_CALMA} from './textos.js';
import {desenho} from './arte.js';
import {campoData, isoDe} from '../experiencia/base.js';
import {blocoAreas} from '../signos/areas.js';

const CHECKOUT = 'https://pay.kiwify.com.br/8oQROUY';
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const CHAVE = 'va-cartas', SAO_PAULO = 24;
const FLUXO = new URLSearchParams(location.search).get('fluxo') || 'd';
const DADOS_ANTES = FLUXO === 'a', CURTO = !DADOS_ANTES && FLUXO !== 'b';

let s = JSON.parse(localStorage.getItem(CHAVE) || '{}');
// Link curto de divulgação (/dele/leao): já chega com o signo dele marcado.
const vindo = ['aries', 'touro', 'gemeos', 'cancer', 'leao', 'virgem', 'libra', 'escorpiao', 'sagitario', 'capricornio', 'aquario', 'peixes'].indexOf(new URLSearchParams(location.search).get('dele'));
if (vindo >= 0) { s.dele = vindo; localStorage.setItem(CHAVE, JSON.stringify(s)); }
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(s));
const tela = document.getElementById('tela'), barras = document.getElementById('barras'), modal = document.getElementById('modal');

function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : k === 'class' ? el.className = v : v === false || v == null ? 0 : el.setAttribute(k, v === true ? '' : v);
  el.append(...filhos.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false).map(f => f.nodeType ? f : document.createTextNode(f)));
  return el;
}
let relogio, espera;
// Posições fixas no caminho: 6 dados, 5 perguntas, 3 cartas e o conselho.
const TOTAL = 15;
const cheio = h('i');
barras.append(cheio);
function mostrar(passo, ...nos) {
  clearInterval(relogio); clearTimeout(espera);
  barras.hidden = !passo;
  const pct = Math.round(100 * Math.sqrt(Math.min(passo, TOTAL) / TOTAL));
  requestAnimationFrame(() => cheio.style.width = pct + '%');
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

const face = (arte, cima, meio, baixo) => h('span', {class: 'face'}, h('small', null, cima), desenho(arte), h('b', null, meio), h('em', null, baixo));

// ---------- 1. Leque ----------
function espalhar(cartas, ativo) {
  const n = cartas.length, meio = Math.floor(n / 2);
  cartas.forEach((el, i) => {
    const d = ((i - ativo + n + meio) % n) - meio, a = Math.abs(d);
    // A carta que dá a volta troca de lado sem atravessar a frente das outras.
    el.style.transition = el.dataset.d !== undefined && Math.abs(d - el.dataset.d) > 1 ? 'none' : '';
    el.dataset.d = d;
    el.style.transform = `translateX(${d * 34}%) translateY(${a * a * 9}px) rotate(${d * 7}deg) scale(${1 - a * .11})`;
    el.style.zIndex = 5 - a;
    el.style.opacity = a === 0 ? 1 : a === 1 ? .75 : a === 2 ? .4 : 0;
    el.style.filter = a ? `blur(${a * 1.5}px)` : 'none';
    el.classList.toggle('sel', !a);
    el.tabIndex = a ? -1 : 0;
  });
}
function leque() {
  const n = BARALHO.length, porta = new URLSearchParams(location.search).get('porta');
  let ativo = Math.max(0, BARALHO.findIndex(c => c.porta === porta));
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cartas = BARALHO.map((c, i) => h('button', {type: 'button', class: 'carta', onclick: () => { if (arrastou) return; i === ativo ? escolher(i) : ir(i); }}, face(c.arte, c.rotulo, c.pergunta, 'toque para virar')));
  const pontos = BARALHO.map(() => h('i')), conta = h('span');
  function posicionar() {
    espalhar(cartas, ativo);
    pontos.forEach((p, i) => p.className = i === ativo ? 'on' : '');
    conta.textContent = `${ativo + 1} de ${n} · deslize`;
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
  mostrar(0, h('h1', null, 'Uma dessas cartas é a sua hoje'), h('p', null, 'Não sabemos o motivo exato de ele ter esfriado ou mudado. O que dá para ver é se vocês combinam, o que os astros dizem e se o seu comportamento pode ter pesado.'),
    h('button', {type: 'button', class: 'atalho-par', onclick: compatibilidade}, '♡ Quer descobrir a compatibilidade do sexo dele com o seu?'),
    h('ol', {class: 'passos'}, h('li', null, 'Escolha uma carta'), h('li', null, DADOS_ANTES ? 'Conte um pouco de você' : 'Responda 4 perguntas'), h('li', null, DADOS_ANTES ? 'Veja como agir' : CURTO ? 'Vire suas 3 cartas' : 'Veja seu signo e como agir')),
    palco, h('div', {class: 'escolha'},
      h('button', {type: 'button', 'aria-label': 'Carta anterior', onclick: () => ir(ativo - 1)}, '‹ Anterior'), conta,
      h('button', {type: 'button', 'aria-label': 'Próxima carta', onclick: () => ir(ativo + 1)}, 'Próxima ›')),
    h('div', {class: 'pontos'}, pontos), virar,
    h('p', {class: 'suave'}, 'Grátis: 4 perguntas e 3 cartas. A trilha completa é paga, e só se você quiser.'));
  posicionar();
  porta && !parado ? (relogio = setTimeout(girar, 4000)) : girar();
}
function escolher(i) {
  s.carta = i; s.porta = BARALHO[i].porta; salvar(); evento('porta' + s.porta);
  DADOS_ANTES ? campo(0) : comecar();
}

// ---------- 2. Um dado por tela ----------
let voltaAsc = false; // ela saiu da leitura só para completar o ascendente
const descobrirAsc = () => { voltaAsc = true; CURTO ? ficha(true) : campo(2); };
// Três cartinhas do céu: o Sol abre com a data, a Lua fica para a leitura e o ascendente pisca.
function ceu() {
  let sol = '🔒';
  if (s.data) {
    const de = natal(s.data, '00:01', CAPITAIS[SAO_PAULO]).sun.idx, ate = natal(s.data, '23:59', CAPITAIS[SAO_PAULO]).sun.idx;
    sol = de === ate ? SIGN_NAMES[de] : 'na leitura';
  }
  const comAsc = s.hora && s.cidade != null;
  const mini = (nome, valor, classe, fazer) => h(fazer ? 'button' : 'div', {class: 'mini ' + classe, type: fazer && 'button', onclick: fazer}, h('small', null, nome), h('b', null, valor));
  return [h('div', {class: 'ceu'},
    mini('Sol', sol, s.data ? 'aberta' : ''),
    mini('Lua', s.data ? '🔒 na leitura' : '🔒', ''),
    mini('Ascendente', comAsc ? '🔒 pronto' : s.data ? 'falta a hora' : '🔒', 'pisca', !comAsc && s.data ? descobrirAsc : null)),
    !s.data && h('p', {class: 'libera'}, '🔒 Bloqueado por enquanto. Libera quando você colocar a data em que nasceu.')];
}
// A pergunta é a carta da frente do mesmo leque da chegada; as outras ficam foscas dos lados.
function carta(arte, ...c) {
  const inicio = BARALHO.findIndex(b => b.arte === arte);
  const lados = [-2, -1, 1, 2].map(d => {
    const b = BARALHO[(inicio + d + BARALHO.length) % BARALHO.length];
    return h('div', {class: 'fantasma', 'data-d': d, 'aria-hidden': 'true'}, face(b.arte, b.rotulo, b.pergunta, ''));
  });
  return h('div', {class: 'palco'}, lados, h('div', {class: 'passo'}, h('span', {class: 'selo'}, desenho(arte)), ...c));
}
const primeiroNome = () => (s.nome || '').trim().split(/\s+/)[0];
const hoje = () => new Date().toISOString().slice(0, 10);

function tela1(i, titulo, porque, ...conteudo) {
  mostrar(DADOS_ANTES ? i + 1 : i + 5, carta(['flor', 'sol', 'lua', 'no', 'olho', 'flor'][i], h('h1', null, titulo), h('p', {class: 'porque'}, porque), ...conteudo),
    ceu(), h('button', {type: 'button', class: 'opcao volta', onclick: () => voltar(i)}, i || !DADOS_ANTES ? 'Voltar' : 'Trocar de carta'));
}
// A cidade só importa para o ascendente, então é pulada quando ela não sabe a hora.
const voltar = i => voltaAsc && i === 2 ? (voltaAsc = false, revelar(s.vista || 0)) : !i ? (DADOS_ANTES ? leque() : pergunta(PERGUNTAS.length - 1)) : campo(i === 4 && !s.hora ? 2 : i - 1);

// Campo de texto, data ou hora: avança no OK, no Enter ou sozinho quando fica completo.
function escrever(i, titulo, porque, attrs, valido, guardar, extra) {
  const entrada = attrs.nodeType ? attrs : h('input', attrs);
  const ok = h('button', {class: 'principal'}, 'OK');
  let feito = false;
  const seguir = () => { if (feito || !valido(entrada.value)) return; feito = true; guardar(entrada.value); salvar(); campo(i + 1); };
  const conferir = () => {
    ok.disabled = !valido(entrada.value);
    clearTimeout(espera);
    if (entrada.type === 'time' && !ok.disabled) espera = setTimeout(seguir, 1100);
  };
  entrada.addEventListener('input', conferir);
  ok.disabled = !valido(entrada.value);
  tela1(i, titulo, porque, h('form', {onsubmit: e => { e.preventDefault(); seguir(); }}, entrada, ok), extra);
  entrada.focus({preventScroll: true});
}
const escolha = (classe, rotulo, fazer, marcado) => h('button', {type: 'button', class: classe, 'aria-pressed': String(!!marcado), onclick: fazer}, rotulo);

function campo(i) {
  if (i === 4 && voltaAsc) { voltaAsc = false; return revelar(s.vista || 0); }
  if (i === 0) return escrever(0, 'Como é o seu nome completo?', DADOS_ANTES ? 'Para a leitura falar com você pelo nome. Ele fica só neste aparelho.' : 'Seu padrão já apareceu. Para mostrar, falta o seu céu. O nome fica só neste aparelho.',
    {type: 'text', maxlength: 80, autocomplete: 'name', enterkeyhint: 'next', 'aria-label': 'Nome completo', value: s.nome || '', placeholder: 'Nome e sobrenome'},
    v => v.trim().length >= 2, v => s.nome = v.trim());
  if (i === 1) return escrever(1, `${primeiroNome()}, quando você nasceu?`, 'A data mostra onde estavam o Sol, a Lua e Vênus: é daí que sai a sua leitura.',
    campoData(s.data),
    v => !!isoDe(v), v => s.data = isoDe(v));
  if (i === 2) return escrever(2, 'Sabe a hora em que nasceu?', 'Só a hora permite calcular o ascendente, o jeito como você se mostra.',
    {type: 'time', 'aria-label': 'Hora de nascimento', value: s.hora || ''}, v => !!v, v => s.hora = v,
    escolha('opcao', 'Não sei a hora', () => { s.hora = ''; s.cidade = null; salvar(); campo(4); }));
  if (i === 3) return tela1(3, 'Onde você nasceu?', 'O ascendente muda conforme o lugar. Escolha a capital mais próxima.',
    h('div', {class: 'grade'}, CAPITAIS.map((c, k) => escolha('chip', c.name, () => { s.cidade = k; salvar(); campo(4); }, s.cidade === k))));
  if (i === 4) return tela1(4, 'E o signo dele?', 'Se souber, as perguntas e os conselhos consideram o jeito desse signo. Não é obrigatório.',
    h('div', {class: 'grade tres'}, SIGN_NAMES.map((n, k) => escolha('chip', n, () => { s.dele = k; salvar(); DADOS_ANTES ? campo(5) : pergunta(PERGUNTAS.length); }, s.dele === k))),
    escolha('opcao', 'Não sei', () => { s.dele = null; delete s.eleResp; salvar(); campo(5); }));
  const adiante = DADOS_ANTES ? comecar : embaralhar;
  if (s.entrou) return adiante();
  const mail = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'seu@email.com', 'aria-label': 'E-mail'});
  const idade = h('input', {type: 'checkbox', required: true});
  const aviso = h('p', {class: 'suave', role: 'alert'});
  tela1(5, 'Para onde vai a sua leitura?', 'O e-mail identifica você se quiser continuar depois. É o único dado que guardamos.',
    h('form', {onsubmit: async e => {
      e.preventDefault();
      const r = await api({email: mail.value, entrada: 'cartas', origem: rotuloOrigem()});
      if (!r && !LOCAL) { aviso.textContent = 'Não consegui registrar agora. Tente de novo em instantes.'; return; }
      s.entrou = true; s.lead = r?.id || null; evento('porta' + s.porta); if (!DADOS_ANTES) evento('mapa'); adiante();
    }}, mail, h('label', null, idade, 'Tenho 18 anos ou mais'), h('button', {class: 'principal'}, DADOS_ANTES ? 'Ver minhas perguntas' : 'Ver meu resultado'), aviso));
  mail.focus({preventScroll: true});
}
// Ordem curta: ela já recebe o padrão sem dar nada e, na mesma tela, diz só o nome e a data.
function ficha(afinar) {
  const padrao = PADROES[s.resp[0]];
  const campoRotulado = (rotulo, el) => h('label', {class: 'campo'}, rotulo, el);
  const nome = h('input', {type: 'text', required: true, minlength: 2, maxlength: 40, autocomplete: 'given-name', value: s.nome || ''});
  const data = campoData(s.data, {required: true});
  const hora = h('input', {type: 'time', value: s.hora || ''});
  const opcoes = (lista, atual, vazio) => h('select', null, h('option', {value: ''}, vazio), lista.map((n, k) => h('option', {value: k, selected: atual === k}, n)));
  const cidade = opcoes(CAPITAIS.map(c => c.name), s.cidade, 'Não informar');
  const dele = opcoes(SIGN_NAMES, s.dele, 'Não sei');
  const idade = h('input', {type: 'checkbox', required: true, checked: !!s.adulta});
  const mais = h('details', {open: !!(afinar || s.data)}, h('summary', null, '✦ Seu ascendente e o signo dele (opcional)'),
    campoRotulado('Hora em que você nasceu', hora), campoRotulado('Cidade onde nasceu, para o ascendente', cidade), campoRotulado('Signo dele, para ver se vocês combinam', dele));
  // Assim que a data fica completa, os outros campos aparecem sozinhos.
  data.addEventListener('input', () => { if (isoDe(data.value)) mais.open = true; });
  mostrar(6, carta('sol',
    h('p', {class: 'retorno'}, 'Seu padrão apareceu'), h('h1', null, padrao.nome), h('p', null, padrao.texto),
    h('p', {class: 'porque'}, 'Agora escolho as suas 3 cartas pela data em que você nasceu. Isso fica neste aparelho.'),
    h('form', {onsubmit: e => {
      e.preventDefault();
      s.nome = nome.value.trim(); s.data = isoDe(data.value); s.hora = hora.value; s.adulta = true;
      s.cidade = hora.value && cidade.value !== '' ? Number(cidade.value) : null;
      s.dele = dele.value === '' ? null : Number(dele.value);
      if (s.dele == null) delete s.eleResp;
      salvar();
      if (voltaAsc) { voltaAsc = false; return revelar(s.vista || 0); }
      evento('mapa');
      s.dele != null ? pergunta(PERGUNTAS.length) : embaralhar();
    }},
      campoRotulado('Como posso te chamar?', nome), campoRotulado('Quando você nasceu?', data),
      mais,
      h('label', {class: 'idade'}, idade, 'Tenho 18 anos ou mais'),
      h('button', {class: 'principal'}, 'Virar minhas cartas'))),
    h('button', {type: 'button', class: 'opcao volta', onclick: () => voltaAsc ? (voltaAsc = false, revelar(s.vista || 0)) : pergunta(PERGUNTAS.length - 1)}, 'Voltar'));
}
function comecar() { s.resp = []; s.vista = null; delete s.eleResp; salvar(); if (DADOS_ANTES) evento('mapa'); pergunta(0); }

function pergunta(i) {
  // A pergunta sobre o signo dele vem junto das outras (ordem antiga) ou logo depois de ela dizer o signo.
  const total = PERGUNTAS.length + (DADOS_ANTES && s.dele != null ? 1 : 0);
  if (DADOS_ANTES && i >= total) return embaralhar();
  if (!DADOS_ANTES && i === PERGUNTAS.length && s.dele == null) return CURTO ? ficha() : campo(0);
  const sobreEle = i === PERGUNTAS.length, p = sobreEle ? {t: ELE[s.dele].t, o: ELE_OPCOES} : PERGUNTAS[i];
  const retorno = ['', 'Anotado. Isso já mostra um começo.', 'Seu padrão está aparecendo.', DADOS_ANTES ? 'Falta pouco para abrir a primeira carta.' : 'Última pergunta antes do seu signo.', 'Suas cartas estão quase prontas.', 'Última, e é sobre ele.'][sobreEle ? 5 : i];
  mostrar(DADOS_ANTES ? 7 + i : sobreEle ? 9 : i + 1, carta(['olho', 'lua', 'no', 'flor', 'sol'][i],
      h('p', {class: 'suave'}, sobreEle && !DADOS_ANTES ? 'Sobre ele' : `${i + 1} de ${total}`), retorno && h('p', {class: 'retorno'}, retorno), h('h1', null, p.t), sobreEle && h('p', {class: 'porque'}, `É comum ouvir isso de ${SIGN_NAMES[s.dele]}. Confira se é o caso dele.`),
      p.o.map((o, k) => h('button', {type: 'button', class: 'opcao', onclick: () => {
        sobreEle ? s.eleResp = k : s.resp[i] = k; salvar();
        if (DADOS_ANTES) pergunta(i + 1); else sobreEle ? (CURTO ? embaralhar() : campo(5)) : i + 1 < PERGUNTAS.length ? pergunta(i + 1) : CURTO ? ficha() : campo(0);
      }}, o))),
    ceu(), h('button', {type: 'button', class: 'opcao volta', onclick: () => sobreEle && !DADOS_ANTES ? (CURTO ? ficha(true) : campo(4)) : i ? pergunta(i - 1) : DADOS_ANTES ? campo(4) : leque()}, 'Voltar'));
}
// Um respiro antes da primeira revelação.
function embaralhar() {
  const pct = h('b', null, '0%'), lua = h('div', {class: 'carrega', role: 'progressbar', 'aria-label': 'Abrindo o seu céu'}, desenho('lua'), pct);
  mostrar(11, h('h1', null, `${primeiroNome()}, abrindo o seu céu`), lua,
    h('p', {class: 'porque'}, 'Juntando a data do seu nascimento com o que você respondeu.'));
  const inicio = Date.now();
  relogio = setInterval(() => {
    const n = Math.min(100, Math.round((Date.now() - inicio) / 26));
    pct.textContent = n + '%';
    lua.style.setProperty('--p', n);
    if (n < 100) return;
    clearInterval(relogio);
    lua.classList.add('cheia');
    espera = setTimeout(() => revelar(0), 800);
  }, 40);
}

// ---------- 3. Revelações ----------
function revelar(n) {
  s.vista = n; salvar();
  const tipo = ORDEM[s.porta][n], carta = CARTAS[tipo], cidade = CAPITAIS[s.cidade ?? SAO_PAULO];
  const planeta = {acorda: 'moon', aceita: 'venus', inteiro: 'sun'}[tipo];
  const mapa = natal(s.data, s.hora, s.cidade == null ? null : cidade), idx = mapa[planeta].idx;
  // Sem hora, a Lua pode ter mudado de signo no meio do dia; dizer isso em vez de fingir certeza.
  const incerta = !s.hora && planeta === 'moon' && natal(s.data, '00:01', cidade).moon.idx !== natal(s.data, '23:59', cidade).moon.idx;
  const gancho = n === 2 ? GANCHO_FINAL : carta.gancho;
  const seguir = principal(n < 2 ? 'Virar a próxima carta' : 'Ver como agir', () => n < 2 ? revelar(n + 1) : agir());
  seguir.hidden = true;
  const verso = h('div', {class: 'verso', tabindex: -1},
    h('h2', null, carta.titulo),
    n === 0 && h('p', null, `${primeiroNome()}, seu mapa: Sol em ${SIGN_NAMES[mapa.sun.idx]}, Lua em ${SIGN_NAMES[mapa.moon.idx]}.`),
    n === 0 && (mapa.asc ? h('p', {class: 'asc pisca'}, `Ascendente em ${SIGN_NAMES[mapa.asc.idx]}: você se mostra ${SIGNOS[mapa.asc.idx][0]}.`)
      : h('button', {type: 'button', class: 'asc pisca', onclick: descobrirAsc}, 'Seu ascendente ainda está escondido. Toque para descobrir.')),
    h('p', null, h('b', null, carta.elemento[idx % 4])),
    h('p', null, `${carta.inicio} ${SIGNOS[idx][carta.signo]}. É o que diz ${carta.abre} em ${SIGN_NAMES[idx]}.`),
    incerta && h('p', {class: 'suave', style: 'color:#5d4a86'}, 'Neste dia a Lua mudou de signo. Sem a hora, leia como aproximação.'),
    h('p', {class: 'gancho'}, gancho));
  const virar = h('div', {class: 'virar'}, h('div', {class: 'miolo'},
    h('button', {type: 'button', onclick: e => { virar.classList.add('aberta'); e.currentTarget.tabIndex = -1; e.currentTarget.setAttribute('aria-hidden', 'true'); verso.removeAttribute('inert'); virar.style.height = Math.max(virar.offsetHeight, verso.scrollHeight + 2) + 'px'; verso.focus({preventScroll: true}); seguir.hidden = false; }},
      face(BARALHO[s.carta].arte, `Carta ${n + 1} de 3`, carta.titulo, 'toque para revelar')),
    verso));
  verso.setAttribute('inert', '');
  mostrar(12 + n, virar, seguir);
}

// ---------- Presente: a carta do signo dela, para guardar e compartilhar ----------
function presente() {
  const signo = natal(s.data, s.hora || '12:00', CAPITAIS[s.cidade ?? SAO_PAULO]).sun.idx, nomeSigno = SIGN_NAMES[signo];
  const url = `signos/${signo}.jpg`, arquivo = `carta-de-${nomeSigno.toLowerCase()}.jpg`;
  const baixar = h('a', {class: 'opcao baixar', href: url, download: arquivo}, 'Baixar a carta');
  // O botão de compartilhar só aparece onde o aparelho consegue enviar a imagem (Instagram, WhatsApp...).
  const enviar = h('button', {type: 'button', class: 'principal', hidden: true}, 'Compartilhar a minha carta');
  if (navigator.canShare) fetch(url).then(r => r.blob()).then(b => {
    const files = [new File([b], arquivo, {type: 'image/jpeg'})];
    if (!navigator.canShare({files})) return;
    enviar.hidden = false;
    enviar.onclick = () => navigator.share({files}).catch(() => {});
  }).catch(() => {});
  const mail = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'seu@email.com', 'aria-label': 'E-mail'});
  const novidades = h('input', {type: 'checkbox'});
  const aviso = h('p', {class: 'suave', role: 'status'});
  const botao = h('button', {class: 'opcao'}, 'Receber no meu e-mail');
  const form = h('form', {onsubmit: async e => {
    e.preventDefault();
    botao.disabled = true; aviso.textContent = 'Enviando…';
    let r, dados;
    try {
      r = await fetch('/api/card', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({email: mail.value, signo, nome: primeiroNome(), novidades: novidades.checked})});
      dados = await r.json();
    } catch { dados = {}; }
    botao.disabled = false;
    if (!r?.ok) { aviso.textContent = dados.error || 'Não consegui enviar agora. Baixe a carta pelo botão acima.'; return; }
    s.entrou = true; s.lead = dados.id || s.lead; salvar(); evento('porta' + s.porta); evento('mapa');
    form.replaceChildren(h('p', null, 'Enviada. Olhe o seu e-mail, inclusive o spam.'));
  }}, mail, h('label', {class: 'idade'}, novidades, 'Quero receber avisos do Vínculo Astral'), botao, aviso);
  return h('section', {class: 'presente'}, h('h2', null, 'Um presente para você'), h('p', null, `A carta de ${nomeSigno}, para guardar ou postar.`),
    h('img', {src: url, alt: `Carta do signo ${nomeSigno}`, width: 1080, height: 1350}), enviar, baixar, form);
}

// ---------- 4. Como agir ----------
function agir() {
  s.vista = 3; salvar();
  const padrao = PADROES[s.resp[0]], ele = s.dele != null && ELE[s.dele];
  const bloco = (titulo, ...c) => h('div', {class: 'conselho'}, h('h2', null, titulo), ...c);
  const seguir = () => h('button', {type: 'button', class: 'principal pulsa', onclick: oferta}, 'E se ele esfriar de novo?');
  mostrar(TOTAL, h('h1', null, `${primeiroNome()}, como agir agora`),
    bloco(`Seu padrão: ${padrao.nome.toLowerCase()}`, h('p', null, padrao.texto), h('p', null, AO_VOLTAR[s.resp[2]])),
    bloco('O que fazer', h('p', null, h('b', null, padrao.agir)), h('p', null, OBJETIVO[s.resp[3]])),
    ele && bloco(`Com ele, de ${SIGN_NAMES[s.dele]}`, h('p', null, s.eleResp === 2 ? 'Você disse que isso não parece ele. Então vá pelo que você vê, não pelo signo.' : ele.agir), h('p', {class: 'suave'}, 'Signo é uma tendência, não explica nem desculpa um sumiço.')),
    vocesDois(oferta),
    seguir(),
    presente(),
    seguir());
}

// ---------- Vocês dois ----------
const meuSigno = () => s.data ? natal(s.data, s.hora || '12:00', CAPITAIS[s.cidade ?? SAO_PAULO]).sun.idx : s.signoMeu ?? null;
const listaSignos = (atual, rotulo) => h('select', {'aria-label': rotulo}, h('option', {value: ''}, 'Escolher'), SIGN_NAMES.map((n, k) => h('option', {value: k, selected: atual === k}, n)));
// Depois do resultado: mostra o amor de graça e o resto com cadeado. Sem o signo dele, pergunta ali mesmo.
function vocesDois(liberar) {
  const meu = meuSigno();
  if (s.dele != null) return blocoAreas(h, meu, s.dele, false, liberar);
  const dele = listaSignos(null, 'Signo dele');
  dele.addEventListener('change', () => { s.dele = Number(dele.value); salvar(); dele.closest('.areas').replaceWith(vocesDois(liberar)); });
  return h('section', {class: 'areas'}, h('h2', null, 'Vocês combinam?'), h('p', null, 'Qual é o signo dele?'), dele);
}
// Atalho da primeira tela: os dois signos e o resultado, sem passar pelas cartas.
function compatibilidade() {
  const meu = listaSignos(meuSigno(), 'Seu signo'), dele = listaSignos(s.dele, 'Signo dele');
  const saida = h('div');
  const comprar = () => { evento('checkout'); location.href = CHECKOUT; };
  const ver = () => {
    if (meu.value === '' || dele.value === '') return;
    s.signoMeu = Number(meu.value); s.dele = Number(dele.value); delete s.eleResp; salvar();
    saida.replaceChildren(blocoAreas(h, s.signoMeu, s.dele, false, comprar), h('p', {class: 'suave'}, 'A trilha completa: R$ 27,90, uma vez só. 7 dias para pedir reembolso.'));
  };
  meu.addEventListener('change', ver); dele.addEventListener('change', ver);
  mostrar(0, h('h1', null, 'Vocês combinam?'), h('p', null, 'Escolha os dois signos. O amor você vê agora, de graça.'),
    h('label', {class: 'campo'}, 'Seu signo', meu), h('label', {class: 'campo'}, 'Signo dele', dele), saida,
    h('button', {type: 'button', class: 'opcao', onclick: leque}, 'Virar uma carta'));
  ver();
}

// ---------- 5. O que vem depois ----------
function levarParaTrilha() {
  // A trilha continua daqui sem pedir os dados de novo; o que já estava lá é mantido.
  const t = JSON.parse(localStorage.getItem('va-experiencia') || '{}');
  const signo = s.dele != null ? {signos: true, signoDele: s.dele} : {};
  // O que ela já respondeu nas cartas não é perguntado de novo: "o que você faz" e "o que passa pela cabeça".
  const faz = [2, 0, 3][s.resp?.[0]], pensa = [1, 0, 2, 6][s.resp?.[1]];
  const r = {...(faz != null && {faz: [faz]}), ...(pensa != null && {pensa: [pensa]}), ...t.r};
  localStorage.setItem('va-experiencia', JSON.stringify({data: s.data, hora: s.hora || '', cidade: s.cidade ?? SAO_PAULO, lead: s.lead, ...signo, ...t, nome: primeiroNome(), r, entrou: true}));
}
// ---------- A cena na conversa ----------
// Tela de mensageiro, no modelo que ela usa todo dia, sem nome nem logotipo de aplicativo.
const pausa = ms => new Promise(r => setTimeout(r, ms));
const ICONES = {
  voltar: '<path d="M15 5l-7 7 7 7M8 12h12"/>',
  video: '<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3"/>',
  fone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2z"/>',
  mais: '<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="3"/>',
  rosto: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.500 2 4 2 4-2 4-2M9 9.500v.01M15 9.500v.01"/>',
  clipe: '<path d="M20 11l-8.500 8.500a5 5 0 01-7-7L13 4a3.300 3.300 0 015 5l-8.500 8.500a1.700 1.700 0 01-2.500-2.500L15 7"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v4"/>',
  enviar: '<path d="M4 12l16-8-6 16-2.500-6z" fill="currentColor"/>',
  lido: '<path d="M2 13l4 4 8-10M10 15l2 2 9-10"/>'
};
function icone(nome) {
  const caixa = h('span', {class: 'ic', 'aria-hidden': 'true'});
  caixa.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome]}</svg>`;
  return caixa;
}
function conversa() {
  const mensagens = h('div', {class: 'msgs'}), status = h('small', null, 'online'), nota = h('p', {class: 'nota'});
  const rascunho = h('p', {class: 'rascunho'}, 'Mensagem'), botao = h('span', {class: 'redondo'}, icone('mic'));
  const deNovo = h('button', {type: 'button', class: 'link', onclick: () => rodar()}, 'Ver de novo');
  const tela = h('div', {class: 'fone'},
    h('div', {class: 'status'}, h('b', null, '22:14'), h('span', {class: 'sinais', 'aria-hidden': 'true'}, '▂▄▆ ▮')),
    h('div', {class: 'topo'}, icone('voltar'), h('span', {class: 'foto'}), h('span', {class: 'quem'}, h('b', null, s.dele != null ? `Ele ${SIGN_GLYPHS[s.dele]}` : 'Ele'), status), icone('video'), icone('fone'), icone('mais')),
    mensagens,
    h('div', {class: 'barra'}, h('div', {class: 'entrada'}, icone('rosto'), rascunho, icone('clipe'), icone('camera')), botao));
  const caixa = h('aside', {class: 'chat', 'aria-label': 'Exemplo de conversa, simulação'}, h('span', {class: 'selo-sim'}, 'simulação'), tela, nota, deNovo);
  const rolar = () => mensagens.scrollTop = 1e6;
  const balao = (quem, texto, hora) => {
    const marca = quem === 'minha' && icone('lido');
    mensagens.append(h('p', {class: 'balao ' + quem}, texto, h('span', {class: 'hora'}, hora, marca))); rolar();
    return marca;
  };
  const dia = texto => { mensagens.append(h('p', {class: 'dia'}, texto)); rolar(); };
  const pontos = () => { const el = h('p', {class: 'balao dele pontos3'}, h('i'), h('i'), h('i')); mensagens.append(el); rolar(); status.textContent = 'digitando…'; return el; };
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vez = 0;
  async function rodar() {
    const minha = ++vez, segue = () => minha === vez && caixa.isConnected;
    const espera = async ms => { await pausa(parado ? 0 : ms); return segue(); };
    const escrito = t => {
      rascunho.textContent = t || 'Mensagem'; rascunho.classList.toggle('ativo', !!t); rascunho.scrollTop = 1e6;
      botao.replaceChildren(icone(t ? 'enviar' : 'mic'));
    };
    const digitar = async texto => {
      for (let i = 1; i <= texto.length; i++) { escrito(texto.slice(0, i)); if (!await espera(42)) return false; }
      return true;
    };
    const lida = marca => marca.classList.add('azul');
    mensagens.replaceChildren(); nota.textContent = ''; deNovo.hidden = true; status.textContent = 'online'; escrito('');
    dia('Sábado');
    balao('dele', 'ontem foi muito bom', '11:02'); if (!await espera(1100)) return;
    lida(balao('minha', 'também achei 🙂', '11:03')); if (!await espera(1300)) return;
    dia('Terça-feira'); if (!await espera(900)) return;
    let p = pontos(); if (!await espera(1600)) return;
    p.remove(); status.textContent = 'online'; balao('dele', 'oi, foi mal. correria aqui', '22:14');
    const impulso = IMPULSO[s.resp[0]], calma = COM_CALMA[s.resp[2]];
    if (!await espera(1200) || !await digitar(impulso) || !await espera(1400)) return;
    nota.textContent = 'Você respira. E apaga.';
    for (let t = impulso; t; t = t.slice(0, -2)) { escrito(t); if (!await espera(28)) return; }
    escrito(''); if (!await espera(900) || !await digitar(calma) || !await espera(900)) return;
    escrito(''); nota.textContent = '';
    const marca = balao('minha', calma, '22:16'); if (!await espera(1300)) return;
    lida(marca); if (!await espera(1100)) return;
    pontos();
    nota.textContent = 'O que ele vai responder, ninguém sabe. O que você faz agora, dá para escolher.';
    deNovo.hidden = false;
  }
  // Só começa quando aparece na tela, para ela não perder o começo no celular.
  const olho = new IntersectionObserver(([e]) => { if (e.isIntersecting) { olho.disconnect(); rodar(); } }, {threshold: .4});
  olho.observe(caixa);
  return caixa;
}

// Um pedaço de verdade da trilha (mesmo texto de experiencia.js, "Respondeu como se nada fosse").
const amostra = () => h('div', {class: 'conselho amostra'}, h('h2', null, 'Uma amostra do que está dentro'),
  h('p', {class: 'suave'}, 'Ele volta como se nada fosse:'), h('p', {class: 'fala dele'}, 'oii, tudo bem? o que vai fazer hoje?'),
  h('p', {class: 'suave'}, 'Você pode responder:'), h('p', {class: 'fala minha'}, 'Oi! Bom falar com você. Esses dias sem resposta me deixaram confusa. Da próxima, me avisa?'),
  h('p', null, h('b', null, 'Dá para ser leve sem fingir que não houve nada.')));
const NA_TRILHA = [
  ['Você vê', 'O que responder quando ele pede desculpa, fala “vamos com calma”, responde seco ou te culpa. E vocês dois no amor, no trabalho, na família e na intimidade.'],
  ['Você faz', '7 passos de uns 5 minutos, quase tudo com toques. Cola a mensagem dele para entender e revisa a sua antes de enviar.'],
  ['Você recebe', 'Um pedido pronto para falar com ele, o seu relatório no 7º passo e um plano de 7 ou 21 dias.']
];
const RESUMO = [
  ['Vocês dois', 'Amor, trabalho, família e intimidade, pelo seu signo e o dele.'],
  ['Ele mandou mensagem?', 'Cole, veja o que dá para entender e escolha uma resposta. Também revisa o que você vai mandar.'],
  ['Todo dia', 'O seu céu do dia, semana, mês e ano, como você está e uma atividade de 3 minutos.'],
  ['7 passos e o seu relatório', 'Uns 5 minutos cada, no seu ritmo, com o seu percurso guardado.']
];
// Tudo o que está listado existe na trilha (experiencia/); não anunciar o que ela não entrega.
const ENTREGA = [
  ['Vocês dois', 'Amor, trabalho, família e intimidade.'],
  ['Ler a mensagem dele', 'O que dá para saber, o que falar e o que evitar.'],
  ['Antes de enviar', 'Revisa o seu texto e segura por dez minutos.'],
  ['Aconteceu isso', 'Dez situações com o que fazer e o que dizer.'],
  ['Seu céu', 'Dia, semana, mês, ano e as viradas da lua.'],
  ['Planos de 7 e 21 dias', 'Para seguir em frente ou se aproximar, um dia por vez.'],
  ['7 passos guiados', 'Para entender o que acontece entre vocês.'],
  ['Perfis e histórico', 'Quem você acompanha, com linha do tempo, stories dos signos e caminhos.']
];
function oferta() {
  evento('oferta');
  levarParaTrilha();
  s.vista = 4; salvar();
  const link = (texto, fazer) => h('button', {type: 'button', class: 'link', onclick: fazer}, texto);
  // As cartas que faltam passam sozinhas, uma legível no centro e as outras borradas.
  const artes = ['flor', 'lua', 'olho', 'no', 'sol', 'flor', 'lua', 'sol'];
  const viradas = ENTREGA.map(([t, d], i) => h('div', {class: 'carta'}, face(artes[i], '🔒 falta virar', t, d)));
  let ativo = 0;
  const comprar = texto => h('button', {type: 'button', class: 'principal pulsa', onclick: () => { evento('checkout'); location.href = CHECKOUT; }}, texto);
  mostrar(TOTAL, h('h1', null, `${primeiroNome()}, e quando ele voltar?`),
    h('p', null, 'Você já sabe o seu padrão. A trilha é para a hora em que o celular apitar.'),
    amostra(),
    h('div', {class: 'conselho'}, h('h2', null, 'Dentro da trilha'), h('ul', {class: 'itens'}, NA_TRILHA.map(([t, d]) => h('li', null, h('b', null, t), h('span', null, d))))),
    comprar('Liberar a trilha · R$ 27,90'),
    vocesDois(() => { evento('checkout'); location.href = CHECKOUT; }),
    h('div', {class: 'leque viradas', 'aria-hidden': 'true'}, viradas),
    conversa(),
    h('div', {class: 'conselho'}, h('h2', null, 'O que vem nas cartas'),
      h('ul', {class: 'itens'}, RESUMO.map(([t, d]) => h('li', null, h('b', null, t), h('span', null, d))))),
    h('div', {class: 'conselho'}, h('h2', null, 'Um exercício da parte paga'),
      h('p', {class: 'suave'}, 'Passo 2 · exemplo com uma situação inventada'),
      h('ul', {class: 'itens'}, [['O que ele fez', '"Respondeu depois de um dia: ok."'], ['O que eu imaginei', '"Cansou de mim."'], ['O que não dá para saber', 'O motivo. Dá para ver se ele puxa assunto nos próximos dias.']].map(([t, d]) => h('li', null, h('b', null, t), h('span', null, d))))),
    h('div', {class: 'conselho'}, h('h2', null, 'Antes de pagar'),
      h('ul', {class: 'itens'}, [
        ['Liberação imediata', 'Assim que o pagamento é aprovado. No boleto, leva até 3 dias úteis.'],
        ['Seu signo e o dele', 'Veja tudo sobre os dois: no amor, no trabalho, na família e na intimidade. E de cada pessoa que você cadastrar.'],
        ['7 passos guiados', 'Uns 5 minutos cada, no seu ritmo. Você entende o vai e volta e sai com o seu relatório.'],
        ['Quando ele escrever', 'O que dá para saber pela mensagem, o que falar e o que evitar.'],
        ['Para não agir no impulso', 'Revisão da sua mensagem e planos de 7 e 21 dias, um hábito por dia.'],
        ['Seu céu', 'Semana, mês e ano, com os melhores dias para conversar.'],
        ['Acesso', 'Sem data para vencer e sem renovação.'],
        ['Suas anotações', 'O e-mail recupera o seu acesso. As anotações ficam neste aparelho e podem se perder se você trocar de celular ou limpar o navegador.'],
        ['Suporte', 'vinculoastralsuporte@gmail.com · resposta em até 1 dia útil.']
      ].map(([t, d]) => h('li', null, h('b', null, t), h('span', null, d))))),
    h('p', {class: 'preco'}, h('b', null, 'R$ 27,90'), 'pagamento único, sem mensalidade · Pix, boleto ou cartão'),
    comprar('Virar as cartas que faltam'),
    h('p', {class: 'suave'}, '7 dias para pedir reembolso. Para quem ainda tem contato com ele; não é terapia. Depois de pagar, entre com o e-mail usado na compra pelo link que você receber.'),
    h('div', {class: 'links'},
      link('Voltar ao meu conselho', agir),
      link('Já comprei', () => location.href = '../experiencia/?comprei'),
      link('Apagar e recomeçar', () => { localStorage.removeItem(CHAVE); s = {}; leque(); }),
      LOCAL && link('[teste local] simular pagamento', () => {
        const t = JSON.parse(localStorage.getItem('va-experiencia')); t.pagoTeste = true;
        localStorage.setItem('va-experiencia', JSON.stringify(t)); location.href = '../experiencia/';
      })));
  espalhar(viradas, ativo);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) relogio = setInterval(() => { if (!document.hidden && !modal.open) espalhar(viradas, ativo = (ativo + 1) % viradas.length); }, 5500);
}

document.getElementById('ajuda').onclick = () => {
  modal.replaceChildren(h('h2', null, 'Ajuda'), h('p', null, 'Ligue 180: violência contra a mulher.'), h('p', null, 'Ligue 190: perigo agora.'), h('p', null, 'CVV 188: conversar, de graça, a qualquer hora.'), h('p', {class: 'suave'}, 'Dúvida de compra ou acesso: vinculoastralsuporte@gmail.com'), principal('Fechar', () => modal.close()));
  modal.showModal();
};

// Volta de onde parou; respostas incompletas recomeçam no leque.
if (s.vista == null || !s.resp?.length) leque();
else s.vista === 4 ? oferta() : s.vista === 3 ? agir() : revelar(s.vista);
