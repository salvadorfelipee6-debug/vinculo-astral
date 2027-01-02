// Entrada por e-mail → mapa grátis → oferta → 7 passos. ?entrada=direta pula o mapa grátis.
// As respostas ficam só neste aparelho; o servidor recebe apenas o e-mail e o passo alcançado.
import {natal, SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import {SIGNOS, PERGUNTAS, LEITURAS} from './dados.js';
import {campoCidade, escolhaDe} from './cidades.js';
import {acrescimo} from './leitura.js';
import {desenho} from '../cartas/arte.js';
import {criarArea} from './area.js';
import {EVENTOS} from './pessoas.js';
import {campoData, isoDe, ANUAL, NA_TRILHA} from './base.js';
import {PASSOS, SEMANAS, juntarEle, noMeio} from './rotina.js';
import {STAGES, nextStage, unlockDate} from '../membros/etapas.js';
import {doze, precoAnual, renova, recebe} from '../astro/anual.js';
import {ceuDeFundo} from './base.js';
import {comOrigem, rotuloOrigem} from './origem.js';

const CHECKOUT = 'https://pay.kiwify.com.br/8oQROUY';
const CHECKOUT_ANUAL = 'https://pay.kiwify.com.br/LtQ20i9';
// Abas que pedem a trilha paga. O plano dela: 0 de graça, 1 trilha, 2 anual.
const PRECISA = {pessoas: 1, conversa: 1, trilha: 1, eu: 1};
let plano = 0;
let querTrilha = false; // vale só nesta visita: quem desistir das perguntas volta para a área
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const DIRETA = new URLSearchParams(location.search).get('entrada') === 'direta';
const CHAVE = 'va-experiencia';
const DIA = 86400000;

let s = JSON.parse(localStorage.getItem(CHAVE) || '{}');
s.r ||= {}; s.feitos ||= {}; s.textos ||= {}; s.diario ||= []; juntarEle(s);
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(s));
// ?ver=gratis ou ?ver=trilha mostra a área como outro plano. Só tira acesso, nunca dá.
const ver = new URLSearchParams(location.search).get('ver');
if (['gratis', 'trilha', 'anual'].includes(ver)) {
  if (ver === 'anual') delete s.ver; else s.ver = ver === 'gratis' ? 0 : 1;
  s.viuPainel = true; salvar(); history.replaceState(null, '', location.pathname + location.hash);
}

const tela = document.getElementById('tela'), modal = document.getElementById('modal'), fixos = document.getElementById('fixos'), barras = document.getElementById('barras');
const cheio = barras.appendChild(document.createElement('i'));
function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : k === 'class' ? v && (el.className = v) : v === false || v == null ? 0 : el.setAttribute(k, v === true ? '' : v);
  el.append(...filhos.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false).map(f => f.nodeType ? f : document.createTextNode(f)));
  return el;
}
let relogioLeque;
// A barra anda bastante no começo e cada vez menos, como na entrada.
function barra(passos) {
  barras.hidden = passos == null;
  if (passos != null) requestAnimationFrame(() => cheio.style.width = Math.round(100 * Math.sqrt(Math.min(passos, 7) / 7)) + '%');
}
const abas = document.getElementById('abas');
function marcarAba(nome) {
  abas.hidden = !!s.risco || !(s.feitos[1] || (!plano && s.viuPainel) || s.semTrilha);
  for (const b of abas.children) { b.toggleAttribute('aria-current', b.dataset.aba === nome); b.classList.toggle('tranca', plano < (PRECISA[b.dataset.aba] || 0)); }
  document.body.classList.toggle('com-abas', !abas.hidden);
}
const mostrar = (...nos) => {
  window.speechSynthesis?.cancel(); clearInterval(relogioLeque); document.querySelector('.story-full')?.remove(); document.body.style.overflow = ''; document.body.classList.remove('painel');
  barra(s.seguranca && (abas.dataset.atual === 'trilha' || (!s.feitos[1] && !s.semTrilha)) ? Object.keys(s.feitos).length : null);
  marcarAba(abas.dataset.atual);
  tela.replaceChildren(h('div', {class: 'entra'}, ...nos)); window.scrollTo(0, 0);
};
const botao = (texto, fazer, classe) => h('button', {type: 'button', class: classe, onclick: fazer}, texto);
const principal = (texto, fazer) => botao(texto, fazer, 'principal');
const cartao = (...c) => h('div', {class: 'cartao'}, ...c);
function ouvir() {
  if (!('speechSynthesis' in window)) return null;
  return botao('🔊 Ouvir em vez de ler', e => {
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); e.target.textContent = '🔊 Ouvir em vez de ler'; return; }
    const texto = [...tela.querySelectorAll('h1, h2, p')].filter(n => n.offsetParent).map(n => n.textContent).join('. ');
    const fala = new SpeechSynthesisUtterance(texto); fala.lang = 'pt-BR';
    fala.onend = () => e.target.textContent = '🔊 Ouvir em vez de ler';
    e.target.textContent = '⏸ Parar'; speechSynthesis.speak(fala);
  });
}
// ---------- Uma ideia por tela, sem rolagem ----------
function historia(telas, saida) {
  let i = 0;
  const marcas = h('div', {class: 'marcas', 'aria-hidden': 'true'}, telas.map(() => h('i')));
  const paginas = telas.map(t => h('section', {class: 'pagina'}, h('div', {class: 'miolo-pagina'}, t)));
  const volta = botao('Voltar', () => ir(i - 1), 'volta'), segue = principal('Continuar', () => ir(i + 1));
  const el = h('div', {class: 'historia'}, marcas, paginas, h('div', {class: 'rodape'}, volta, segue, saida));
  const ir = n => {
    window.speechSynthesis?.cancel();
    i = Math.max(0, Math.min(paginas.length - 1, n));
    paginas.forEach((p, k) => p.hidden = k !== i);
    [...marcas.children].forEach((m, k) => m.classList.toggle('on', k <= i));
    volta.hidden = i === 0; segue.hidden = i === paginas.length - 1;
    if (saida) saida.hidden = i !== paginas.length - 1;
  };
  let x = null;
  el.addEventListener('pointerdown', e => x = e.target.closest('input,textarea,button') ? null : e.clientX);
  el.addEventListener('pointerup', e => { if (x !== null && Math.abs(e.clientX - x) > 60) ir(i + (e.clientX < x ? 1 : -1)); x = null; });
  ir(0);
  // A altura é o que sobra da tela abaixo do cabeçalho; assim o botão fica sempre à vista.
  requestAnimationFrame(() => el.style.height = Math.max(430, innerHeight - tela.offsetTop - (abas.hidden ? 28 : 104)) + 'px');
  return el;
}

// ---------- O baralho ----------
const ARTES = [null, 'lua', 'olho', 'sol', 'flor', 'no', 'sol', 'lua'];
const face = (arte, cima, meio, baixo) => h('span', {class: 'face'}, h('small', null, cima), desenho(arte), h('b', null, meio), h('em', null, baixo));
// A pergunta é a carta da frente; as vizinhas do baralho aparecem foscas dos lados.
function mesa(n, ...c) {
  const lados = [-2, -1, 1, 2].map(d => { const k = ((n - 1 + d + 7) % 7) + 1; return h('div', {class: 'fantasma', 'data-d': d, 'aria-hidden': 'true'}, face(ARTES[k], `Passo ${k}`, PASSOS[k], '')); });
  return h('div', {class: 'palco'}, lados, h('div', {class: 'passo'}, h('span', {class: 'selo'}, desenho(ARTES[n])), ...c));
}
// Um céu de 7 estrelas: cada passo feito acende a sua e liga a anterior.
const ESTRELAS = [[24, 74], [68, 42], [112, 58], [156, 20], [202, 46], [248, 24], [292, 62]];
function ceu(proximo) {
  const feitas = ESTRELAS.map((_, i) => !!s.feitos[i + 1]);
  const linhas = ESTRELAS.slice(1).map(([x, y], i) => `<line x1="${ESTRELAS[i][0]}" y1="${ESTRELAS[i][1]}" x2="${x}" y2="${y}" class="${feitas[i] && feitas[i + 1] ? 'acesa' : ''}"/>`).join('');
  const pontos = ESTRELAS.map(([x, y], i) => `<g class="${feitas[i] ? 'acesa' : i + 1 === proximo ? 'vez' : ''}"><circle cx="${x}" cy="${y}" r="10" class="halo"/><circle cx="${x}" cy="${y}" r="4"/><text x="${x}" y="${y + 20}">${i + 1}</text></g>`).join('');
  const el = h('div', {class: 'constelacao'});
  el.innerHTML = `<svg viewBox="0 0 316 96" role="img" aria-label="${feitas.filter(Boolean).length} de 7 passos feitos">${linhas}${pontos}</svg>`;
  return el;
}
function leque(cartas, inicio, abrir) {
  let ativo = inicio, x = null;
  const els = cartas.map((c, i) => h('button', {type: 'button', class: 'carta', onclick: () => i === ativo ? abrir(i) : ir(i)}, c));
  const ir = i => {
    ativo = Math.max(0, Math.min(els.length - 1, i));
    els.forEach((el, k) => {
      const d = k - ativo, a = Math.abs(d);
      el.style.transform = `translateX(${d * 34}%) translateY(${a * a * 9}px) rotate(${d * 7}deg) scale(${1 - a * .11})`;
      el.style.zIndex = 9 - a; el.style.opacity = a === 0 ? 1 : a === 1 ? .75 : a === 2 ? .35 : 0;
      el.style.filter = a ? `blur(${a * 1.4}px)` : 'none'; el.style.pointerEvents = a > 2 ? 'none' : '';
      el.classList.toggle('sel', !a); el.tabIndex = a ? -1 : 0;
    });
  };
  const palco = h('div', {class: 'leque', role: 'group', 'aria-label': 'Seus passos', onpointerdown: e => x = e.clientX,
    onpointerup: e => { const d = e.clientX - (x ?? e.clientX); x = null; if (Math.abs(d) > 40) ir(ativo + (d < 0 ? 1 : -1)); }}, els);
  ir(ativo);
  return palco;
}
// Tela de conversa para ela ver como a mensagem chega. Nada é enviado daqui.
function celular(dele, minha) {
  const balao = h('p', {class: 'balao minha'}, minha);
  const el = h('div', {class: 'fone curto', 'aria-label': 'Prévia da conversa'},
    h('div', {class: 'topo'}, h('span', {class: 'foto'}), h('span', {class: 'quem'}, h('b', null, s.apelido), h('small', null, 'prévia, nada é enviado'))),
    h('div', {class: 'msgs'}, dele && h('p', {class: 'balao dele'}, dele), balao));
  return {el, escrever: t => balao.textContent = t};
}
const titulo = (t, sub) => [h('h1', null, t), sub && h('p', {class: 'suave'}, sub)];

async function api(corpo) {
  try {
    const r = await fetch('/api/lead', {method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo)});
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
const evento = step => { if (s.lead) api({id: s.lead, step}); };
// Link do grupo de teste: libera a área sem pagamento, só até a data abaixo. A leitura por IA continua exigindo compra.
const CONVITE = 'e12312e90b712cf76e5c4d5609dd94a18265c41bd712d4a1467aeca6d0e6d689';
const CONVITE_ATE = Date.parse('2027-01-15T23:59:59-03:00');
const convidada = () => !!s.convite && Date.now() < CONVITE_ATE;
async function aceitarConvite() {
  const codigo = new URLSearchParams(location.search).get('teste');
  if (!codigo || await resumo(codigo) !== CONVITE) return;
  s.convite = true; s.entrou = true; salvar();
}
async function comprou() {
  let pago = !!(LOCAL && s.pagoTeste) || convidada(), acesso = null;
  try {
    const r = await fetch('/api/session');
    if (r.ok) { const {access, member} = await r.json(); acesso = access; s.tipo = access?.plan; s.nivel = access?.level; if (!s.nome && member?.name) s.nome = member.name.trim().split(/\s+/)[0]; salvar(); pago ||= access?.level >= 1; }
    else if (r.status === 401 && !LOCAL) { delete s.tipo; salvar(); }
  } catch {}
  plano = !pago ? 0 : s.tipo === 'clube' || s.tipo === 'admin' ? 2 : 1;
  // O painel diz em que etapa da jornada ela está e quando abre a próxima.
  if (plano === 2 && acesso) try {
    const r = await fetch('/api/progress');
    if (r.ok) { const feitas = new Set((await r.json()).items.filter(id => STAGES.some(e => e.id === id))); s.jornada = {feitas: feitas.size, proxima: nextStage(acesso, feitas)?.id || null, abre: unlockDate(acesso)}; salvar(); }
  } catch {}
  if (s.ver != null) plano = Math.min(plano, s.ver);
  return plano > 0;
}
// Quem ainda não pagou também vê a área inteira, com cadeado no que é pago.
function livre() {
  fixos.hidden = false;
  if (s.risco) return ajudaTela();
  s.viuPainel = true; salvar(); const pedida = abaPedida(); ir('hoje'); if (pedida !== 'hoje') ir(pedida);
}
function bloquear(nivel, nome) {
  const anual = nivel === 2;
  const comprar = botao(anual ? 'Quero os 12 meses' : 'Liberar a trilha · R$ 27,90', () => { evento('checkout'); location.href = comOrigem(anual ? CHECKOUT_ANUAL : CHECKOUT); }, 'principal');
  const pagar = 'Pix, cartão ou boleto, com 7 dias de garantia.';
  if (anual) abrirModal(h('p', {class: 'rotulo'}, nome === 'Plano anual' ? 'Plano anual' : `🔒 ${nome} faz parte do plano anual`), doze(),
    h('p', null, h('b', null, ANUAL.parcelas), h('br'), precoAnual()), comprar, h('p', {class: 'suave'}, `${renova} ${pagar}`),
    ...recebe(plano > 0), plano > 0 && s.nivel > 1 && h('p', {class: 'suave'}, `Você já tem a trilha há ${s.nivel - 1 === 1 ? 'uma semana' : 'algumas semanas'}: entra direto na semana ${s.nivel}, e o que é dela para trás já abre na hora.`),
    botao('Já comprei', () => { modal.close(); jaComprei(); }));
  else abrirModal(h('p', {class: 'rotulo'}, nome === 'Trilha de 7 passos' ? 'Trilha de 7 passos' : `🔒 ${nome} faz parte da trilha`), h('h2', null, 'O que fazer e o que dizer quando ele some ou volta'),
    h('p', null, 'Não é horóscopo. Parte do que está acontecendo entre vocês e termina com uma frase sua.'),
    h('p', null, h('b', null, 'R$ 27,90. Você paga uma vez só, sem mensalidade.'), ` ${pagar}`), comprar,
    h('div', {class: 'exemplo'}, h('p', {class: 'suave'}, 'Um exemplo de dentro. Ele volta como se nada fosse:'), h('p', {class: 'balao dele'}, 'oii, tudo bem? o que vai fazer hoje?'), h('p', {class: 'suave'}, 'Você pode responder:'), h('p', {class: 'balao minha'}, 'Oi! Bom falar com você. Esses dias sem resposta me deixaram confusa. Da próxima, me avisa?')),
    h('dl', {class: 'dentro-trilha'}, NA_TRILHA.map(([q, d]) => [h('dt', null, q), h('dd', null, d)])),
    h('p', {class: 'suave'}, 'Você lê, toca e escreve no seu tempo. Não tem vídeo nem aula.'),
    botao('Já comprei', () => { modal.close(); jaComprei(); }));
}

// ---------- Entrada ----------
function entrada() {
  const email = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'seu@email.com'});
  const idade = h('input', {type: 'checkbox', required: true, style: 'width:auto;margin-right:8px'});
  const aviso = h('p', {class: 'suave', role: 'alert'});
  // Quem vem do mapa já o viu: aqui o que se abre é o painel.
  const doMapa = !DIRETA && !!s.visto?.mapa;
  mostrar(titulo(DIRETA ? 'Ele sumiu depois de um dia bom?' : doMapa ? 'Abra o seu painel' : 'Seu mapa astral, na hora', DIRETA ? 'Antes de mandar a próxima mensagem, entre com seu e-mail.' : doMapa ? 'Seu mapa já está pronto. Falta só o e-mail.' : 'Só o seu e-mail. Sem senha e sem cadastro.'),
    h('form', {onsubmit: async e => {
      e.preventDefault();
      const r = await api({email: email.value, entrada: DIRETA ? 'direta' : 'mapa', origem: rotuloOrigem()});
      if (!r && !LOCAL) { aviso.textContent = 'Não consegui registrar agora. Tente de novo em instantes.'; return; }
      s.entrou = true; s.lead = r?.id || null; salvar(); DIRETA ? oferta() : s.visto?.mapa ? livre() : nascimento();
    }},
      h('label', null, 'E-mail'), email,
      h('label', null, idade, 'Tenho 18 anos ou mais'),
      h('p', {class: 'suave'}, 'Guardamos seu e-mail para falar sobre o Vínculo Astral. Sua data de nascimento e suas respostas ficam só neste aparelho.'),
      aviso, h('button', {class: 'principal'}, DIRETA ? 'Continuar' : doMapa ? 'Abrir meu painel' : 'Ver meu mapa')),
    h('p', null, h('button', {type: 'button', class: 'link', onclick: () => jaComprei()}, 'Já comprei'), ' · ', h('a', {href: '../privacidade/'}, 'Privacidade')));
}
// Quem já pagou entra por um link enviado ao e-mail da compra.
function jaComprei(aviso, pagou) {
  const email = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'e-mail da compra', 'aria-label': 'E-mail da compra'});
  const codigo = h('input', {inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 7, required: true, placeholder: '000000', 'aria-label': 'Código de 6 números'});
  const retorno = h('p', {class: 'suave', role: 'status'}), erro = h('p', {class: 'suave', role: 'alert'});
  const enviar = h('button', {class: 'principal'}, 'Enviar meu código');
  const post = (rota, corpo) => fetch(rota, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo)});
  // O código se digita aqui mesmo: ela não precisa sair do Instagram nem responder tudo de novo.
  const passo2 = h('form', {hidden: true, onsubmit: async e => {
    e.preventDefault(); erro.textContent = '';
    try {
      const r = await post('/api/session', {email: email.value, code: codigo.value});
      if (!r.ok) { erro.textContent = (await r.json()).error; return; }
      delete s.ver; await comprou(); s.entrou = true; salvar(); inicio();
    } catch { erro.textContent = 'Sem conexão. Tente de novo.'; }
  }}, h('label', null, 'Código de 6 números que chegou no e-mail'), codigo, h('button', {class: 'principal'}, 'Entrar'), erro);
  mostrar(titulo(pagou ? 'Pagamento recebido' : 'Entrar na minha trilha', aviso || (pagou ? 'Digite o e-mail que você usou para pagar. Vamos mandar um código de 6 números para você entrar aqui mesmo.' : 'Enviamos um código para o e-mail usado na compra.')),
    h('form', {onsubmit: async e => {
      e.preventDefault();
      try {
        const r = await post('/api/member-login', {email: email.value});
        if (!r.ok) { retorno.textContent = 'Não consegui pedir o código agora. Tente de novo.'; return; }
        retorno.textContent = 'Se houver compra nesse e-mail, o código chega em instantes. Veja também o spam e a aba Promoções. Se não chegar em 1 minuto, confira o e-mail e peça de novo.';
        passo2.hidden = false; enviar.textContent = 'Pedir outro código'; enviar.className = 'link'; codigo.focus();
      } catch { retorno.textContent = 'Sem conexão. Tente de novo.'; }
    }}, email, enviar, retorno),
    passo2,
    h('p', {class: 'suave'}, 'O e-mail recupera o seu acesso. As anotações ficam neste aparelho e podem se perder se você trocar de celular ou limpar o navegador.'),
    h('p', {class: 'suave'}, 'Não chegou? Escreva para ', h('a', {href: 'mailto:vinculoastralsuporte@gmail.com'}, 'vinculoastralsuporte@gmail.com'), '.'),
    botao('Voltar', () => comecar(), 'link'));
}
function nascimento() {
  const data = campoData(s.data, {required: true});
  const hora = h('input', {type: 'time', value: s.hora});
  const cidade = campoCidade(s);
  mostrar(titulo('Quando você nasceu?', 'Com a data eu monto o seu mapa e mostro como está o clima entre vocês hoje. É de graça e leva 1 minuto.'), h('form', {onsubmit: e => { e.preventDefault();
    if (hora.value && !cidade.valor()) { cidade.campo.setCustomValidity('Escolha a cidade: o ascendente depende dela.'); cidade.campo.reportValidity(); return; }
    Object.assign(s, {data: isoDe(data.value), hora: hora.value, ...(cidade.valor() && escolhaDe(cidade.valor()))}); salvar(); mapa(); }},
    h('label', null, 'Data'), data, h('label', null, 'Hora, se souber'), hora, h('label', null, 'Cidade onde nasceu'), cidade.campo, cidade.lista, h('button', {class: 'principal'}, 'Calcular meu mapa')), botao('Já comprei', () => jaComprei(), 'link'));
}
// O mapa tem página própria. Ela lê a mesma data de nascimento guardada aqui.
function mapa() {
  evento('mapa'); location.href = '../mapa/';
}
async function oferta() {
  if (await comprou()) return inicio();
  evento('oferta');
  mostrar(titulo('Antes de mandar a próxima mensagem', 'Para quem ainda tem contato com ele. Não é terapia.'),
    cartao(h('p', null, 'Hoje: a leitura do que vocês estão vivendo.'), h('p', null, 'Depois: um pedido pronto para falar com ele.'), h('p', null, 'No 7º passo: seu relatório.'),
      h('p', null, h('b', null, 'R$ 27,90. Você paga uma vez só, sem mensalidade.'), ' 7 dias de garantia, com Pix, cartão ou boleto.')),
    principal('Liberar minha trilha · R$ 27,90', () => { evento('checkout'); location.href = comOrigem(CHECKOUT); }),
    h('p', {class: 'suave'}, 'Depois de pagar, entre com o mesmo e-mail pelo link que você receber.'),
    LOCAL && botao('[teste local] simular pagamento', () => { s.pagoTeste = true; salvar(); inicio(); }),
    botao('Ver o que tem dentro', livre),
    botao('Já comprei', () => jaComprei(), 'link'),
    !DIRETA && botao('Voltar ao meu mapa', mapa));
}

// ---------- Passo 1 ----------
function inicio() {
  fixos.hidden = false;
  if (s.risco) return ajudaTela();
  if (!s.seguranca && !s.boasvindas) {
    fixos.hidden = true;
    return mostrar(mesa(1, titulo(s.nome ? `${s.nome}, sua trilha está liberada` : 'Sua trilha está liberada', 'Compra confirmada.'),
      h('p', null, 'Uma pergunta e eu te levo para o lugar certo.'),
      h('p', {class: 'suave'}, 'O que você responder fica só neste aparelho.'),
      h('p', {class: 'suave'}, 'Para voltar depois, toque em "Já comprei" e use o e-mail da compra.'),
      principal('Começar', () => { s.boasvindas = true; salvar(); inicio(); })));
  }
  if (s.situacao === undefined && !s.feitos[1]) {
    return mostrar(mesa(1, titulo('Como você está no amor hoje?'), [['esfriou', 'Ele sumiu, esfriou ou está estranho'], ['bem', 'Estamos bem e quero entender a gente'], ['solta', 'Não tenho ninguém agora']].map(([k, o]) => botao(o, () => { s.situacao = k; salvar(); inicio(); }))));
  }
  // Quem não está num vai e volta não passa por 12 perguntas sobre ele para ver o que comprou.
  const semTrilha = !querTrilha && !s.feitos[1] && ['bem', 'solta'].includes(s.situacao);
  if (semTrilha && s.situacao === 'solta') { s.semTrilha = true; salvar(); return ir(abaPedida()); }
  if (!s.seguranca) {
    return mostrar(mesa(1, titulo('Antes de tudo', 'Com ele acontece alguma destas?'), h('p', null, 'Medo da reação, controle do celular ou das amizades, humilhação, ameaça, agressão, sexo sob pressão.'),
      ['Não', 'Sim', 'Prefiro não dizer'].map(o => botao(o, () => { s.seguranca = o; s.risco = o === 'Sim'; salvar(); inicio(); })),
      h('p', {class: 'suave'}, 'Pergunto antes porque, havendo risco, o caminho é outro.')));
  }
  if (s.signos === undefined) {
    return mostrar(mesa(1, titulo('Quer os signos junto?', 'Sem eles, nada fica faltando.'), botao('Quero', () => { s.signos = true; salvar(); inicio(); }), botao('Prefiro sem', () => { s.signos = false; salvar(); inicio(); })));
  }
  if (!s.apelido) {
    const nome = h('input', {type: 'text', required: true, maxlength: 30, placeholder: 'Apelido dele', 'aria-label': 'Apelido dele'});
    return mostrar(mesa(1, titulo('Como chamo ele aqui?', 'Um apelido. Só você vê.'), h('form', {onsubmit: e => { e.preventDefault(); s.apelido = nome.value.trim() || 'ele'; salvar(); inicio(); }}, nome, h('button', {class: 'principal'}, 'Continuar'))));
  }
  if (s.signos && s.signoDele === undefined) {
    return mostrar(mesa(1, titulo(`Qual o signo de ${s.apelido}?`), h('div', {class: 'grade tres'}, [...SIGN_NAMES, 'Não sei'].map((o, i) => botao(o, () => { s.signoDele = i < 12 ? i : null; salvar(); inicio(); }, 'chip')))));
  }
  if (semTrilha) {
    s.semTrilha = true; salvar();
    if (s.viuPar) return ir(abaPedida());
    s.viuPar = true; salvar(); return area.voces();
  }
  const i = PERGUNTAS.findIndex(p => !s.r[p.k]);
  if (i >= 5 && !s.previa) {
    return mostrar(titulo('Já dá para ver uma coisa'), cartao(h('p', null, acrescimo({...s.r, sente: [], faz: [], falta: []}).porque)),
      h('p', {class: 'suave'}, 'Faltam poucos toques para a sua leitura completa.'), ouvir(), principal('Continuar', () => { s.previa = true; salvar(); inicio(); }));
  }
  if (i >= 0) return pergunta(i);
  if (!s.feitos[1]) return devolutiva();
  return ir(abaPedida());
}
// As outras páginas mandam para uma aba: /experiencia/#conversa. Vale uma vez.
function abaPedida() {
  const nome = {'#vinculos': 'pessoas', '#conversa': 'conversa', '#ceu': 'ceu', '#trilha': 'trilha'}[location.hash];
  if (nome) history.replaceState(null, '', location.pathname);
  return nome || 'hoje';
}
function pergunta(i) {
  const p = PERGUNTAS[i], max = p.max || 1, marcadas = new Set();
  const seguir = principal('Continuar', () => { s.r[p.k] = [...marcadas]; salvar(); inicio(); });
  seguir.disabled = true;
  const opcoes = p.o.map((o, n) => h('button', {type: 'button', 'aria-pressed': 'false', onclick: e => {
    if (max === 1) { s.r[p.k] = [n]; salvar(); return inicio(); }
    if (marcadas.has(n)) marcadas.delete(n); else if (marcadas.size < max) marcadas.add(n);
    opcoes.forEach((b, k) => b.setAttribute('aria-pressed', String(marcadas.has(k))));
    seguir.disabled = !marcadas.size;
  }}, o));
  const nota = p.k === 'nota';
  const feitas = PERGUNTAS.filter(q => s.r[q.k]).length;
  mostrar(mesa(1, h('p', {class: 'suave'}, `${feitas + 1} de ${PERGUNTAS.length}`), titulo(p.t, i === 0 ? (feitas ? `${s.nome ? s.nome + ', já' : 'Já'} aproveitei o que você contou nas cartas. Nenhuma resposta é feia.` : 'Toque no que mais parece com você. Nenhuma resposta é feia.') : max > 1 ? 'Pode marcar até duas.' : null),
    nota ? h('div', {class: 'grade quatro'}, opcoes) : opcoes, max > 1 && seguir),
    i > 0 && botao('Voltar', () => { delete s.r[PERGUNTAS[i - 1].k]; salvar(); inicio(); }, 'link'));
  barra(feitas / PERGUNTAS.length);
}
const frase = k => s.r[k].map(n => PERGUNTAS.find(p => p.k === k).f[n]).join(' e ');
export function leitura(r) {
  const tem = (k, ...v) => r[k].some(n => v.includes(n));
  if (tem('tempo', 0) && tem('vezes', 0)) return 'cedo';
  if (tem('disse', 3)) return 'querer';
  if (!tem('vezes', 0) && tem('faz', 0, 1, 2)) return 'ciclo';
  if (tem('semana', 2)) return 'pouco';
  if (tem('disse', 1, 2)) return 'naodito';
  return 'nenhuma';
}
function relato() {
  const r = s.r, pensa = frase('pensa');
  const sente = r.sente.map(n => PERGUNTAS.find(p => p.k === 'sente').o[n].toLowerCase()).join(' e ');
  return [`${frase('antes')}, ${s.apelido} ${frase('como')}. ${frase('fim')} ${frase('vezes')}`,
    `${pensa ? `Você começa a achar ${pensa}.` : 'Você fica sem saber o que pensar.'} Vem ${sente}, e você ${frase('faz')}. O que parece fazer falta é ${frase('falta')}.`];
}
function devolutiva() {
  const l = LEITURAS[leitura(s.r)], [a, b] = relato();
  const fim = resposta => {
    s.soou = resposta; s.feitos[1] = Date.now(); s.nota1 = s.r.nota[0]; salvar(); evento('passo1'); abas.dataset.atual = 'trilha';
    mostrar(titulo('Passo 1 feito', 'Você já tem a sua primeira leitura. Agora vale separar o que aconteceu do que você imaginou.'), h('p', {class: 'conquista'}, `✦ Conquista: ${CONQUISTAS[1]}`), ceu(2), seguinte(2), botao('Ver a minha área', () => ir('hoje'), 'link'), botaoLembrete());
  };
  const x = acrescimo(s.r);
  const bloco = (rotulo, ...c) => [h('p', {class: 'rotulo'}, rotulo), ...c];
  const conferir = o => o === 'É isso' ? fim(o) : mostrar(titulo('Obrigada por dizer', 'A leitura vem das suas respostas. Se algo saiu torto, dá para refazer.'),
    principal('Refazer as respostas', () => { s.r = {}; salvar(); inicio(); }), botao('Seguir mesmo assim', () => fim(o)));
  mostrar(historia([
    bloco(s.nome ? `${s.nome}, sua leitura de hoje` : 'Sua leitura de hoje', h('h2', null, 'O que aconteceu'), h('p', null, a), ouvir()),
    bloco('O que pode ser, sem certeza', h('h2', null, l.nome), h('p', null, l.texto), l.desenho && h('p', {class: 'ciclo'}, l.desenho), h('p', {class: 'suave'}, x.porque)),
    bloco('O que você precisa', h('p', {class: 'grande'}, b), h('p', null, x.contraste)),
    bloco('Próximo passo', h('p', {class: 'grande'}, l.hoje), h('p', null, `Nos próximos 3 dias, observe: ${x.observar}`), h('p', {class: 'ciclo'}, `Repita: "${x.agora}"`)),
    [s.signos && s.signoDele != null && [h('p', {class: 'suave'}, `Pelo signo, ${SIGN_NAMES[s.signoDele]} ${SIGNOS[s.signoDele][3]}. Signo não explica nem desculpa um sumiço.`)],
      h('h2', null, 'Isso soou como você?'), ['É isso', 'Em parte', 'Não é comigo'].map(o => botao(o, () => conferir(o)))]
  ]));
}

// ---------- Passos 2 a 7 ----------
const CAMPOS = {
  2: [['fato', 'O que ele fez? Só o que dava para ver ou ouvir.', ['Demorou a responder', 'Respondeu curto', 'Desmarcou', 'Não respondeu'], 'Ex.: respondeu "ok" depois de um dia'],
      ['conclui', 'O que você concluiu?', ['Não quer mais', 'Fiz algo errado', 'Tem outra pessoa', 'Não sei'], 'Ex.: ele não quer mais']],
  3: [['quero', 'O que você quer com ele?', ['Namorar', 'Exclusividade', 'Continuar ficando, com mais consideração', 'Ainda não sei'], 'Com suas palavras, se quiser']],
  4: [['quando', 'Quando...', ['você some depois que a gente fica', 'você responde seco', 'a gente marca e você desmarca'], 'Escreva do seu jeito'],
      ['fico', 'eu fico...', ['ansiosa', 'triste', 'sem saber onde piso', 'com raiva'], ''],
      ['preciso', 'Eu queria...', ['um aviso', 'mais presença', 'clareza sobre o que a gente é', 'combinar e cumprir'], '']],
  5: [['eufaco', 'Quando ele esfria, eu...', ['mando várias mensagens', 'fico relendo a conversa', 'finjo que não ligo', 'sumo também'], ''],
      ['tentar', 'Na próxima, vou tentar...', ['esperar 10 minutos', 'dizer uma vez, com clareza', 'ocupar a próxima hora', 'falar com uma amiga'], '']],
  6: [['silencio', 'Quanto silêncio eu aceito', ['algumas horas', 'um dia', 'dois ou três dias', 'ainda não sei'], ''],
      ['conversa', 'Do que eu preciso numa conversa', ['respeito', 'clareza', 'carinho', 'tempo de verdade'], ''],
      ['naoaceito', 'O que eu não aceito', ['sumir sem avisar', 'ser tratada com frieza', 'só aparecer à noite', 'promessa sem atitude'], '']]
};
const anotar = (tipo, texto) => { s.diario.push({quando: Date.now(), tipo, texto}); salvar(); };
const dia = t => new Date(t).toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'});
// Lembrete no calendário do próprio aparelho: sem telefone, sem servidor e sem assunto no título.
function lembrete() {
  const d = new Date(Date.now() + DIA), z = x => String(x).padStart(2, '0');
  const quando = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}T200000`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vinculo Astral//PT', 'BEGIN:VEVENT', `UID:${Date.now()}@vinculoastral`, `DTSTAMP:${quando}`, `DTSTART:${quando}`, 'DURATION:PT5M', 'SUMMARY:Um tempo para você', `URL:${location.origin}${location.pathname}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Um tempo para você', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = h('a', {href: URL.createObjectURL(new Blob([ics], {type: 'text/calendar'})), download: 'lembrete.ics'});
  document.body.append(a); a.click(); a.remove();
}
const botaoLembrete = () => botao('Me lembrar amanhã às 20h', e => { lembrete(); e.target.textContent = 'Lembrete criado: abra o arquivo para salvar no calendário'; });

// ---------- Quando ele responde ou some de novo ----------
const RESPOSTAS_DELE = [
  ['Respondeu como se nada fosse', 'Dá para ser leve sem fingir que não houve nada.', 'Oi! Bom falar com você. Esses dias sem resposta me deixaram confusa. Da próxima, me avisa?', 'oii, tudo bem? o que vai fazer hoje?'],
  ['Pediu desculpa ou explicou', 'Receba a explicação e observe se a atitude muda.', 'Obrigada por explicar. Pra mim ajuda muito quando você avisa que vai sumir um pouco.', 'desculpa o sumiço, essa semana foi pesada'],
  ['Falou "vamos com calma"', 'Não é sim nem não. Vale perguntar uma vez.', 'Tudo bem ir com calma. O que isso muda na prática pra você?', 'acho melhor a gente ir com calma'],
  ['Respondeu seco', 'Não precisa puxar assunto para consertar o clima.', 'Tô percebendo você mais distante. Quando quiser conversar, me fala.', 'ok'],
  ['Foi grosso ou me culpou', 'Você não precisa responder agora, nem aceitar esse tom.', 'Assim não quero conversar. A gente fala com calma outra hora.', 'você também cobra demais, né']
];
function eleRespondeu() {
  mostrar(mesa(4, titulo(`O que ${s.apelido} respondeu?`), RESPOSTAS_DELE.map(([o, dica, msg, dele]) => botao(o, () => {
    anotar('resposta', o);
    const campo = h('textarea', {'aria-label': 'Sua resposta'}); campo.value = msg;
    const previa = celular(dele, msg);
    campo.addEventListener('input', () => previa.escrever(campo.value));
    mostrar(titulo(dica, 'Uma sugestão. Mude com as suas palavras, ou não responda.'), previa.el, campo, botao('Copiar', e => navigator.clipboard.writeText(campo.value).then(() => e.target.textContent = 'Copiado')), principal('Voltar à trilha', painel));
  }))), botao('Voltar', painel, 'link'));
}
function sumiuDeNovo() {
  const notas = PERGUNTAS.at(-1).o;
  mostrar(mesa(5, titulo('De novo. Sinto muito.', 'De 0 a 10, quanta agitação agora?'), h('div', {class: 'grade quatro'}, notas.map(o => botao(o, () => {
    anotar('sumiu', o);
    const t = s.textos, vezes = s.diario.filter(d => d.tipo === 'sumiu').length;
    mostrar(titulo(`Anotado. ${vezes === 1 ? 'É o primeiro registro' : `É o ${vezes}º registro`} por aqui.`),
      cartao(h('p', null, `Na primeira vez sua agitação estava em ${s.nota1}. Agora está em ${o}.`)),
      t.conversa && cartao(h('h2', null, 'Seu critério'), h('p', null, `Preciso de ${t.conversa}. Não aceito ${t.naoaceito}.`)),
      t.tentar && cartao(h('h2', null, 'O que você ia tentar'), h('p', null, t.tentar + '.')),
      botao('Esperar 10 minutos', () => document.getElementById('esperar').click()), principal('Voltar à trilha', painel));
  }, 'chip')))), botao('Voltar', painel, 'link'));
}
function painel() {
  const proximo = [2, 3, 4, 5, 6, 7].find(n => !s.feitos[n]);
  const dias = Math.floor((Date.now() - s.feitos[1]) / DIA) + 1;
  const retorno = [9, 12, 15].find(d => dias >= d && !s.textos['retorno' + d]);
  const t = s.textos;
  // Cada carta virada guarda o que ela escreveu naquele passo.
  const guardado = [null, LEITURAS[leitura(s.r)].nome, t.fato, t.quero, t.quando && 'Sua mensagem está pronta', t.tentar, t.naoaceito && 'Não aceito ' + t.naoaceito, s.nota7 != null && `Agitação hoje: ${s.nota7}`];
  const cartas = [1, 2, 3, 4, 5, 6, 7].map(n => s.feitos[n] ? face(ARTES[n], '✓ feito', PASSOS[n], guardado[n] || '')
    : face(ARTES[n], n === proximo ? 'sua vez' : `passo ${n}`, PASSOS[n], n === proximo ? 'toque para fazer' : 'depois deste'));
  const abrir = i => { const n = i + 1; if (n === proximo) return comoEsta(n); if (!s.feitos[n]) return; n === 1 || n === 7 ? relatorio() : passo(n); };
  const atalho = (texto, fazer) => botao(texto, fazer, 'chip');
  mostrar(titulo(proximo ? `Passo ${proximo} de 7` : 'Os 7 passos estão feitos', proximo ? `${PASSOS[proximo]}. Uns 5 minutos.` : 'Toque em uma carta para rever.'),
    ceu(proximo), leque(cartas, (proximo || 7) - 1, abrir),
    proximo ? principal(`Fazer o passo ${proximo}`, () => comoEsta(proximo)) : principal('Ver meu percurso', () => percurso()),
    !proximo && plano === 1 && conviteAnual(),
    retorno && cartao(h('h2', null, `Como está agora? (dia ${retorno})`), botao('Responder', () => comoEsta(null, retorno))),
    h('div', {class: 'grade'}, atalho(`${s.apelido} respondeu`, eleRespondeu), atalho(`${s.apelido} sumiu de novo`, sumiuDeNovo),
      atalho('Meu percurso', () => percurso()),
      s.feitos[4] && atalho('Ver meu pedido', () => passo(4)),
      s.feitos[4] && atalho(s.feitos[7] ? 'Meu relatório' : 'Resumo até aqui', relatorio)),
    proximo && botaoLembrete(),
    h('p', null, (LOCAL || convidada()) && botao('[teste] avançar um dia', () => { for (const n in s.feitos) s.feitos[n] -= DIA; salvar(); painel(); }, 'link'),
      botao('Apagar tudo deste aparelho', () => { if (confirm('Apagar suas respostas deste aparelho?')) { localStorage.removeItem(CHAVE); location.reload(); } }, 'link')));
}
// O botão do painel vai direto para o passo que falta, sem parar na tela das cartas.
function continuar() {
  const proximo = [2, 3, 4, 5, 6, 7].find(n => !s.feitos[n]);
  if (plano < 1 || !s.feitos[1] || !proximo) return ir('trilha');
  abas.dataset.atual = 'trilha'; comoEsta(proximo);
}
// ---------- A área ----------
const area = criarArea({h, botao, principal, cartao, mostrar, s, salvar, anotar, celular, painel: () => ir('trilha'), continuar, lembrete, ouvir, percurso: () => ir('eu'), travar, plano: () => plano, bloquear, meuMapa: () => s.data ? mapa() : nascimento(), abrirModal: (...n) => abrirModal(...n), fecharModal: () => modal.close()});
function ir(nome) {
  if (plano < (PRECISA[nome] || 0)) return bloquear(PRECISA[nome], {pessoas: 'Vínculos', conversa: 'Conversa', trilha: 'Trilha', eu: 'Meu percurso'}[nome]);
  if (nome === 'trilha' && !s.feitos[1]) { querTrilha = true; s.semTrilha = false; abas.dataset.atual = 'hoje'; salvar(); return inicio(); }
  abas.dataset.atual = nome;
  if (nome === 'hoje' && plano === 2 && !s.boasAnual) return boasAnual();
  ({hoje: area.hoje, pessoas: area.pessoas, conversa: () => area.conversa(), ceu: () => area.ceuTela(), trilha: painel, eu: () => percurso()})[nome]();
}
for (const b of abas.children) b.onclick = () => ir(b.dataset.aba);
// Senha da área: esconde a tela de quem pega o celular. Não criptografa o que está guardado.
const resumo = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('va:' + t)))].map(b => b.toString(16).padStart(2, '0')).join('');
function campoSenha(rotulo, usar) {
  const c = h('input', {type: 'password', inputmode: 'numeric', pattern: '[0-9]{4,8}', minlength: 4, maxlength: 8, required: '', autocomplete: 'off', 'aria-label': rotulo});
  return h('form', {onsubmit: e => { e.preventDefault(); usar(c.value); }}, c, h('button', {class: 'principal'}, rotulo));
}
const apagarTudo = () => { if (confirm('Apagar tudo deste aparelho? Não dá para desfazer.')) { localStorage.removeItem(CHAVE); location.reload(); } };
function travar() {
  mostrar(h('h1', null, s.pin ? 'Trocar a senha' : 'Criar senha'), h('p', {class: 'suave'}, 'De 4 a 8 números. Se esquecer, só apagando tudo deste aparelho.'),
    campoSenha('Guardar senha', async v => { s.pin = await resumo(v); salvar(); ir('hoje'); }),
    s.pin && botao('Tirar a senha', () => { delete s.pin; salvar(); ir('hoje'); }), botao('Voltar', () => ir('hoje'), 'link'));
}
function trancada(depois) {
  const aviso = h('p', {role: 'status', class: 'suave'});
  abas.hidden = fixos.hidden = barras.hidden = true; document.body.classList.remove('com-abas', 'painel'); document.querySelector('.story-full')?.remove();
  tela.replaceChildren(h('div', {class: 'entra'}, h('h1', null, 'Digite a senha'),
    campoSenha('Entrar', async v => { if (await resumo(v) !== s.pin) { aviso.textContent = 'Senha errada.'; return; } fixos.hidden = false; depois(); }),
    aviso, botao('Esqueci: apagar tudo', apagarTudo, 'link')));
}
let saiu = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) saiu = Date.now(); else if (s.pin && saiu && Date.now() - saiu > 60000) trancada(() => ir(abas.dataset.atual || 'hoje')); });
function comoEsta(n, retorno) {
  const RESPOSTAS = [['Voltou', 'Que bom. É com ele por perto que dá para conversar de verdade.'], ['Continua sumido', 'Ainda sem resposta. Sinto que esteja assim.'], ['Ficamos e foi bom', 'Que bom que foi leve. Vale guardar para comparar.'], ['Brigamos', 'Briga cansa. Anote o fato antes que a memória misture.'], ['Mandei e me arrependi', 'Acontece. Mandar não apaga o que você já percebeu.'], ['Nada novo', 'Tudo bem.']];
  const hoje = dia(Date.now());
  if (!retorno && (dia(s.feitos[1]) === hoje || s.diario.some(d => d.tipo === 'como' && dia(d.quando) === hoje))) return passo(n);
  mostrar(mesa(n || 7, titulo(`Como está com ${s.apelido}?`), RESPOSTAS.map(([o, texto]) => botao(o, () => {
    anotar('como', o);
    const seguir = () => retorno ? (s.textos['retorno' + retorno] = o, salvar(), evento('retorno' + retorno), painel()) : passo(n);
    mostrar(titulo(texto), retorno && s.textos.conversa && cartao(h('p', null, 'Seu critério:'), h('p', null, `${s.textos.conversa}; não aceito ${s.textos.naoaceito}.`)), principal('Continuar', seguir));
  }))));
}
function passo(n) {
  if (n === 7) return passo7();
  const campos = CAMPOS[n].map(([k, rotulo, sugestoes, exemplo]) => {
    const campo = h('input', {value: s.textos[k], placeholder: exemplo, maxlength: 160, 'aria-label': rotulo});
    const toques = sugestoes.map(o => botao(o, () => { campo.value = o; toques.forEach(b => b.setAttribute('aria-pressed', String(b.textContent === o))); }));
    return {k, campo, no: cartao(h('h2', null, rotulo), toques, campo)};
  });
  const aviso = h('p', {role: 'alert', class: 'suave'});
  mostrar(titulo(PASSOS[n], n === 4 ? 'Mandar é opcional. Se mandar, escolha um momento calmo.' : null), campos.map(c => c.no), aviso, principal('Concluir', () => {
    if (campos.some(c => !c.campo.value.trim())) { aviso.textContent = 'Toque em uma opção ou escreva em cada parte.'; return; }
    campos.forEach(c => s.textos[c.k] = c.campo.value.trim());
    if (n === 4) delete s.textos.pedido;
    s.feitos[n] ||= Date.now(); salvar(); evento('passo' + n); retornoPasso(n);
  }), botao('Voltar', painel));
}
const pedido = () => s.textos.pedido || `Quando ${noMeio(s.textos.quando, s.apelido)}, eu fico ${noMeio(s.textos.fico)}. Eu queria ${noMeio(s.textos.preciso)}. Pode ser assim?`;
function retornoPasso(n) {
  const t = s.textos;
  const corpo = {
    2: () => [cartao(h('p', null, 'O fato: ' + t.fato), h('p', null, 'O que você concluiu: ' + t.conclui), h('p', {class: 'suave'}, 'A segunda parte ainda é pergunta. Isso não apaga o que você sentiu.'))],
    3: () => [cartao(h('p', null, `Você quer: ${t.quero}.`), h('p', null, 'Guarde isso. É com esta frase que você vai comparar o que recebe.'))],
    4: () => {
      const depois = h('p', {role: 'status'});
      const texto = h('textarea', {'aria-label': 'Seu pedido', oninput: e => { t.pedido = e.target.value; salvar(); }}); texto.value = pedido();
      const previa = celular(null, pedido());
      texto.addEventListener('input', () => previa.escrever(texto.value));
      return [h('p', {class: 'suave'}, 'Mude o que quiser, até ficar com o seu jeito.'), previa.el, texto, botao('Copiar', e => navigator.clipboard.writeText(pedido()).then(() => e.target.textContent = 'Copiado')),
        h('h2', null, 'Se você mandar, o que veio?'), [['Respondeu bem', 'Que bom. Combinem uma coisa concreta e veja se acontece.'], ['"Vamos com calma"', 'Não é sim nem não. Se quiser, pergunte uma vez: "Com calma como? O que muda na prática?"'], ['Respondeu mal', 'Deve ter doído. Você não precisa convencer ninguém hoje.'], ['Não respondeu', 'Silêncio depois de um pedido pesa. Você foi clara.'], ['Não mandei', 'Guardar também é escolha. Ele continua aqui.']].map(([o, x]) => botao(o, () => { t.resposta = o; salvar(); depois.textContent = x; })), depois];
    },
    5: () => [cartao(h('p', {class: 'ciclo'}, `${s.apelido} esfria → eu ${t.eufaco} → na próxima, vou ${t.tentar}`), h('p', {class: 'suave'}, 'Essa parte é sua escolha, não sua culpa.'))],
    6: () => [cartao(h('p', null, 'Silêncio que aceito: ' + t.silencio), h('p', null, 'Preciso de: ' + t.conversa), h('p', null, 'Não aceito: ' + t.naoaceito))]
  }[n]();
  mostrar(titulo('Feito'), h('p', {class: 'conquista'}, `✦ Conquista: ${CONQUISTAS[n]}`), corpo, seguinte(n + 1), botao('Voltar à trilha', painel, 'link'), botaoLembrete());
}
// Um botão só, com o nome do que vem agora.
const seguinte = p => principal(`Passo ${p}: ${PASSOS[p]}`, () => comoEsta(p));
function passo7() {
  mostrar(mesa(7, titulo('Antes do relatório', 'De 0 a 10, quanta agitação agora?'), h('div', {class: 'grade quatro'}, PERGUNTAS.at(-1).o.map(o => botao(o, () => { s.nota7 = Number(o); s.feitos[7] ||= Date.now(); salvar(); evento('passo7'); relatorio(); }, 'chip')))));
}
const CONQUISTAS = [null, 'Deu nome ao vai e volta', 'Separou fato de suposição', 'Disse o que quer', 'Escreveu o seu pedido', 'Escolheu o que tentar', 'Definiu o seu limite', 'Olhou o caminho inteiro'];
const medalha = (arte, nome, ganhou, pe) => h('div', {class: ganhou ? 'medalha ganha' : 'medalha'}, desenho(arte), h('b', null, nome), h('small', null, ganhou ? '✓' : pe));
const par = (a, rotuloA, b, rotuloB) => h('div', {class: 'numeros'}, h('p', null, h('b', null, String(a)), rotuloA), h('p', null, h('b', null, String(b)), rotuloB));
// No fim da trilha, cada escolha leva a algo que continua: o plano de 7 dias ou as anotações.
const PROXIMOS = {Conversar: ['Começar: reaproximar em 7 dias', () => area.planos.comecar('aproximar7')], 'Observar mais': [`Anotar o que acontece`, () => ir('pessoas')], 'Me afastar': ['Começar: respirar em 7 dias', () => area.planos.comecar('esquecer7')], 'Ainda não sei': ['Ver os planos de 7 e 21 dias', () => area.planos.escolher()]};
function relatorio() {
  const t = s.textos, [a, b] = relato(), bloco = (rotulo, ...c) => [h('p', {class: 'rotulo'}, rotulo), ...c];
  const perto = s.diario.filter(d => d.tipo === 'resposta' || (d.tipo === 'como' && ['Voltou', 'Ficamos e foi bom'].includes(d.texto))).length;
  const calado = s.diario.filter(d => d.tipo === 'sumiu' || (d.tipo === 'como' && d.texto === 'Continua sumido')).length;
  const completo = !!s.feitos[7];
  const comecarJa = h('div', {role: 'status'});
  const mostrarComeco = () => { const c = PROXIMOS[t.proximo]; comecarJa.replaceChildren(...(c ? [principal(c[0], () => { abas.dataset.atual = 'hoje'; c[1](); })] : [])); };
  const opcoes = Object.keys(PROXIMOS).map(o => h('button', {type: 'button', 'aria-pressed': String(t.proximo === o), onclick: () => { t.proximo = o; salvar(); opcoes.forEach(x => x.setAttribute('aria-pressed', String(x.textContent === o))); mostrarComeco(); }}, o));
  mostrarComeco();
  mostrar(historia([
    [h('p', {class: 'rotulo'}, completo ? 'Sua constelação está completa' : 'Até aqui'), h('h1', null, s.nome ? `${s.nome}, este é o seu caminho` : 'Este é o seu caminho'), ceu(), h('p', {class: 'suave'}, `${Object.keys(s.feitos).length} de 7 passos, desde ${dia(s.feitos[1])}.`), ouvir()],
    bloco('O começo', h('p', {class: 'grande'}, a), h('p', null, b)),
    t.quero && bloco('O que você quer', h('p', {class: 'destaque'}, t.quero)),
    t.quando && bloco('Seu pedido', celular(null, pedido()).el, botao('Copiar', e => navigator.clipboard.writeText(pedido()).then(() => e.target.textContent = 'Copiado'))),
    t.conversa && bloco('Seu critério', h('p', {class: 'suave'}, 'Preciso de'), h('p', {class: 'destaque'}, t.conversa), h('p', {class: 'suave'}, 'Não aceito'), h('p', {class: 'destaque'}, t.naoaceito)),
    s.nota7 != null && bloco('Sua agitação, de 0 a 10', par(s.nota1, 'no primeiro dia', s.nota7, 'hoje'), s.nota7 > s.nota1 && h('p', null, 'Algumas semanas são assim. Não é falha sua.')),
    perto + calado > 1 && bloco('O que seus registros mostram', par(perto, 'com ele por perto', calado, 'em silêncio'), h('p', {class: 'suave'}, 'É só a contagem do que você marcou. Compare com o seu critério.')),
    [h('h2', null, 'E agora, o que você quer fazer?'), opcoes, comecarJa, botao('Salvar ou imprimir', () => print(), 'link')],
    completo && plano === 1 && [conviteAnual()]
  ].filter(Boolean), h('div', {class: 'saidas'}, principal('Ver meu percurso', () => percurso()))));
}

const conviteAnual = () => cartao(h('p', {class: 'rotulo'}, 'Para depois da trilha'), h('h2', null, 'Os 7 passos mostraram o padrão. E as próximas semanas?'),
  h('p', null, 'O plano anual são 12 meses de acesso à área de membros: jornada guiada, tarô, sonhos, meditações, o seu 2027 mês a mês e o consultor.'), botao(`Conhecer o anual · ${ANUAL.parcelas}`, () => bloquear(2, 'Plano anual')));
// Primeira visita de quem assinou o anual: o que abriu e o que vem.
function boasAnual() {
  const nivel = s.nivel || 1;
  s.boasAnual = true; s.nivelVisto = nivel; salvar();
  mostrar(titulo(s.nome ? `${s.nome}, seu plano anual está ativo` : 'Seu plano anual está ativo', 'Tudo o que você já fez continua aqui.'),
    cartao(h('h2', null, 'Aberto agora'), SEMANAS.filter(x => x.semana <= nivel).map(x => h('p', null, '✦ ' + x.texto))),
    nivel < 4 && cartao(h('h2', null, 'O que abre depois'), SEMANAS.filter(x => x.semana > nivel).map(x => h('p', {class: 'suave'}, `Semana ${x.semana}: ${x.texto}`))),
    principal('Começar a jornada semanal', () => location.href = '../membros/#/jornada'), botao('Ver a minha área', () => ir('hoje'), 'link'));
}

// Tudo o que ela já fez, num lugar só. Sem sequência de dias para "não perder".
function percurso(aba = 'conquistas') {
  const t = s.textos, feitos = Object.keys(s.feitos).length;
  const outroDia = new Set([...Object.values(s.feitos), ...s.diario.map(d => d.quando)].map(dia)).size > 1;
  const nomes = {dia: 'Agitação', fato: 'Ele', nota: 'Diário', como: 'Como estava', sumiu: 'Ele sumiu de novo. Agitação', resposta: 'Ele respondeu', rascunho: 'Rascunho guardado'};
  const linha = [...[1, 2, 3, 4, 5, 6, 7].filter(n => s.feitos[n]).map(n => ({quando: s.feitos[n], texto: CONQUISTAS[n]})),
    ...s.diario.map(d => ({quando: d.quando, texto: `${nomes[d.tipo]}: ${d.tipo === 'fato' ? EVENTOS[d.texto] || d.texto : d.texto}`}))].sort((x, y) => y.quando - x.quando);
  const textos = [['O que eu quero', t.quero], ['Meu pedido', t.quando && pedido()], ['Preciso de', t.conversa], ['Não aceito', t.naoaceito], ['Na próxima, vou', t.tentar], ['Meu próximo passo', t.proximo]].filter(x => x[1]);
  const mes = s.diario.filter(d => Date.now() - d.quando < 30 * DIA);
  const calado = mes.filter(d => d.texto === 'sumiu' || d.tipo === 'sumiu' || d.texto === 'Continua sumido').length;
  const perto = mes.filter(d => d.texto === 'voltou' || d.tipo === 'resposta' || d.texto === 'Voltou').length;
  const livre = h('textarea', {'aria-label': 'Seu diário', placeholder: 'Escreva o que não vai mandar para ninguém', maxlength: 2000});
  const paineis = {
    diario: h('div', null, livre, botao('Guardar', () => { if (livre.value.trim()) { anotar('nota', livre.value.trim()); percurso('diario'); } }),
      s.diario.filter(d => d.tipo === 'nota').reverse().map(d => cartao(h('p', {class: 'suave'}, dia(d.quando)), h('p', null, d.texto)))),
    conquistas: h('div', {class: 'medalhas'}, [1, 2, 3, 4, 5, 6, 7].map(n => medalha(ARTES[n], CONQUISTAS[n], !!s.feitos[n], `passo ${n}`)), medalha('flor', 'Voltou outro dia', outroDia, 'quando quiser')),
    caminho: h('div', null, calado + perto > 0 && h('p', {class: 'conquista'}, `Últimos 30 dias: ${calado} em silêncio, ${perto} por perto`), h('ol', {class: 'tempo'}, linha.map(x => h('li', null, h('small', null, dia(x.quando)), x.texto)))),
    textos: h('dl', {class: 'textos'}, textos.length ? textos.map(([k, v]) => [h('dt', null, k), h('dd', null, v)]) : h('dd', null, 'O que você escrever nos passos aparece aqui.'))
  };
  mostrar(h('h1', null, s.nome ? `${s.nome}, seu percurso` : 'Seu percurso'), ceu([2, 3, 4, 5, 6, 7].find(n => !s.feitos[n])),
    h('p', {class: 'suave'}, `${feitos} de 7 passos`), area.nivel(),
    h('div', {class: 'abas', role: 'group', 'aria-label': 'Ver'}, [['conquistas', 'Conquistas'], ['caminho', 'Caminho'], ['textos', 'Textos'], ['diario', 'Diário']].map(([k, rotulo]) => h('button', {type: 'button', 'aria-pressed': String(k === aba), onclick: () => percurso(k)}, rotulo))),
    h('div', {class: 'aba-corpo'}, paineis[aba]),
    principal('Voltar ao início', () => ir('hoje')), feitos > 1 && botao('Abrir meu relatório', relatorio, 'volta'));
}

function abrirModal(...nos) { modal.replaceChildren(...nos.filter(Boolean), botao('Fechar', () => modal.close())); if (!modal.open) modal.showModal(); }
const contatos = () => [h('p', null, 'Ligue 180: violência contra a mulher.'), h('p', null, 'Ligue 190: perigo agora.'), h('p', null, 'CVV 188: conversar, de graça, a qualquer hora.')];
function ajudaTela() {
  mostrar(titulo('Obrigada por contar', 'O que você descreveu merece um cuidado que esta trilha não dá. Você pode pedir o reembolso.'), cartao(contatos()));
}
let relogio;
document.getElementById('esperar').onclick = () => {
  const restante = h('p', {class: 'ciclo'}, '10:00'), fim = Date.now() + 600000;
  const rascunho = h('textarea', {'aria-label': 'Rascunho', placeholder: 'Escreva aqui. Nada é enviado.'});
  const fimDaEspera = h('div', {role: 'status'});
  const guardar = () => { if (rascunho.value.trim()) anotar('rascunho', rascunho.value.trim()); };
  abrirModal(h('h2', null, 'Antes de mandar'), h('p', null, 'O que você espera que aconteça? E se não vier resposta?'), rascunho, restante, h('p', {class: 'suave'}, 'Pode fechar e voltar. Quando o tempo acabar, eu pergunto o que você decidiu.'), fimDaEspera,
    botao('Guardar o rascunho', e => { if (rascunho.value.trim()) { guardar(); e.target.textContent = 'Guardado em Meu percurso'; } }));
  clearInterval(relogio);
  relogio = setInterval(() => {
    const x = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
    restante.textContent = x ? `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}` : 'Passaram 10 minutos.';
    if (x) return;
    clearInterval(relogio);
    if (!modal.open) abrirModal(h('h2', null, 'Passaram 10 minutos'), rascunho, fimDaEspera);
    fimDaEspera.replaceChildren(h('p', null, 'Releia o que escreveu. Ainda quer mandar?'),
      botao('Quero, revisar antes', () => { const t = rascunho.value; modal.close(); plano < 1 ? bloquear(1, 'Antes de enviar') : (abas.dataset.atual = 'conversa', area.conversa('minha', t)); }, 'principal'),
      botao('Não vou mandar agora', () => { guardar(); modal.close(); }));
  }, 500);
};
document.getElementById('ajuda').onclick = () => abrirModal(h('h2', null, 'Ajuda'), ...contatos(), h('p', {class: 'suave'}, 'Dúvida de compra ou acesso: vinculoastralsuporte@gmail.com'));
document.getElementById('sair').onclick = () => location.replace('https://www.google.com/');

function comecar() {
  // O painel abre sem cadastro: primeiro o resultado, o e-mail vem depois, para ver o resto.
  if (!s.entrou) return comprou().then(pago => pago ? (s.entrou = true, salvar(), inicio()) : DIRETA ? entrada() : s.data ? livre() : nascimento());
  comprou().then(pago => pago ? (s.pin ? trancada(inicio) : inicio()) : DIRETA ? oferta() : s.data ? livre() : nascimento());
}
await aceitarConvite();
ceuDeFundo();
const token = new URLSearchParams(location.hash.slice(1)).get('acesso');
if (token) {
  delete s.ver;
  history.replaceState(null, '', location.pathname + location.search);
  fetch('/api/session', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({token})})
    .then(r => r.ok ? comprou().then(() => { s.entrou = true; salvar(); inicio(); }) : jaComprei('Esse link já foi usado ou venceu. Peça outro.'))
    .catch(() => jaComprei('Sem conexão. Peça o link de novo.'));
} else if (new URLSearchParams(location.search).has('anual')) comprou().then(() => { livre(); if (plano < 2) bloquear(2, 'Plano anual'); });
else if (new URLSearchParams(location.search).has('trilha')) comprou().then(() => { livre(); if (plano < 1) bloquear(1, 'Trilha de 7 passos'); });
else if (['comprei', 'obrigado'].some(k => new URLSearchParams(location.search).has(k))) comprou().then(pago => pago ? (s.entrou = true, salvar(), inicio()) : jaComprei(null, new URLSearchParams(location.search).has('obrigado')));
else comecar();
