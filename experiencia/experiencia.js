// Entrada por e-mail → mapa grátis → oferta → 7 passos. ?entrada=direta pula o mapa grátis.
// As respostas ficam só neste aparelho; o servidor recebe apenas o e-mail e o passo alcançado.
import {natal, SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import {CAPITAIS, SIGNOS, PERGUNTAS, LEITURAS} from './dados.js';
import {acrescimo} from './leitura.js';
import {RISCO, MENSAGENS, classificar, PASSOS_CRISE, CALMA_FE, CUIDADOS, PROXIMOS} from './apoio.js';

const CHECKOUT = 'https://pay.kiwify.com.br/8oQROUY';
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const DIRETA = new URLSearchParams(location.search).get('entrada') === 'direta';
const CHAVE = 'va-experiencia';
const DIA = 86400000;

let s = JSON.parse(localStorage.getItem(CHAVE) || '{}');
s.r ||= {}; s.feitos ||= {}; s.textos ||= {}; s.diario ||= [];
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(s));

const tela = document.getElementById('tela'), modal = document.getElementById('modal'), fixos = document.getElementById('fixos');
function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : k === 'class' ? el.className = v : v === false || v == null ? 0 : el.setAttribute(k, v === true ? '' : v);
  el.append(...filhos.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false).map(f => f.nodeType ? f : document.createTextNode(f)));
  return el;
}
const mostrar = (...nos) => { window.speechSynthesis?.cancel(); tela.replaceChildren(...nos.flat(Infinity).filter(Boolean)); window.scrollTo(0, 0); };
const botao = (texto, fazer, classe) => h('button', {type: 'button', class: classe, onclick: fazer}, texto);
const principal = (texto, fazer) => botao(texto, fazer, 'principal');
const cartao = (...c) => h('div', {class: 'cartao'}, ...c);
function ouvir() {
  if (!('speechSynthesis' in window)) return null;
  return botao('🔊 Ouvir em vez de ler', e => {
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); e.target.textContent = '🔊 Ouvir em vez de ler'; return; }
    const texto = [...tela.querySelectorAll('h1, h2, p')].map(n => n.textContent).join('. ');
    const fala = new SpeechSynthesisUtterance(texto); fala.lang = 'pt-BR';
    fala.onend = () => e.target.textContent = '🔊 Ouvir em vez de ler';
    e.target.textContent = '⏸ Parar'; speechSynthesis.speak(fala);
  });
}
const titulo = (t, sub) => [h('h1', null, t), sub && h('p', {class: 'suave'}, sub)];

async function api(corpo) {
  try {
    const r = await fetch('/api/lead', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo)});
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
const evento = step => { if (s.lead) api({id: s.lead, step}); };
async function comprou() {
  if (LOCAL && s.pagoTeste) return true;
  try { const r = await fetch('/api/session'); return r.ok && (await r.json()).access?.level >= 1; } catch { return false; }
}

// ---------- Entrada ----------
function entrada() {
  const email = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'seu@email.com'});
  const idade = h('input', {type: 'checkbox', required: true, style: 'width:auto;margin-right:8px'});
  const aviso = h('p', {class: 'suave', role: 'alert'});
  mostrar(titulo(DIRETA ? 'Ele sumiu depois de um dia bom?' : 'Seu mapa astral, na hora', DIRETA ? 'Antes de mandar a próxima mensagem, entre com seu e-mail.' : 'Só o seu e-mail. Sem senha e sem cadastro.'),
    h('form', {onsubmit: async e => {
      e.preventDefault();
      const r = await api({email: email.value, entrada: DIRETA ? 'direta' : 'mapa'});
      if (!r && !LOCAL) { aviso.textContent = 'Não consegui registrar agora. Tente de novo em instantes.'; return; }
      s.entrou = true; s.lead = r?.id || null; salvar(); DIRETA ? oferta() : nascimento();
    }},
      h('label', null, 'E-mail'), email,
      h('label', null, idade, 'Tenho 18 anos ou mais'),
      h('p', {class: 'suave'}, 'Guardamos seu e-mail para falar sobre o Vínculo Astral. Sua data de nascimento e suas respostas ficam só neste aparelho.'),
      aviso, h('button', {class: 'principal'}, DIRETA ? 'Continuar' : 'Ver meu mapa')));
}
function nascimento() {
  const data = h('input', {type: 'date', required: true, value: s.data, max: new Date().toISOString().slice(0, 10)});
  const hora = h('input', {type: 'time', value: s.hora});
  const cidade = h('select', null, CAPITAIS.map((c, i) => h('option', {value: i, selected: i === (s.cidade ?? 24)}, c.name)));
  mostrar(titulo('Quando você nasceu?'), h('form', {onsubmit: e => { e.preventDefault(); Object.assign(s, {data: data.value, hora: hora.value, cidade: Number(cidade.value)}); salvar(); mapa(); }},
    h('label', null, 'Data'), data, h('label', null, 'Hora, se souber'), hora, h('label', null, 'Capital mais próxima da sua cidade'), cidade, h('button', {class: 'principal'}, 'Calcular meu mapa')));
}
function mapa() {
  const n = natal(s.data, s.hora, CAPITAIS[s.cidade]);
  const item = (rotulo, p, i) => cartao(h('b', null, `${SIGN_GLYPHS[p.idx]} ${rotulo} em ${SIGN_NAMES[p.idx]}`), h('p', null, SIGNOS[p.idx][i] + '.'));
  evento('mapa');
  mostrar(titulo('Seu mapa', 'Leitura astrológica, para refletir. Não prevê o que vai acontecer.'),
    item('Sol', n.sun, 0), item('Lua', n.moon, 1), item('Vênus', n.venus, 2),
    n.asc ? item('Ascendente', n.asc, 0) : h('p', {class: 'suave'}, 'Com a hora de nascimento, aparece também o ascendente.'),
    cartao(h('h2', null, 'E quando ele esfria?'), h('p', null, 'O mapa fala de você. Para entender esse vai e volta, preciso saber o que acontece entre vocês.'),
      principal('Quero entender o que acontece', oferta)),
    botao('Corrigir meus dados', nascimento));
}
async function oferta() {
  if (await comprou()) return inicio();
  evento('oferta');
  mostrar(titulo('Antes de mandar a próxima mensagem', 'Para quem ainda tem contato com ele. Não é terapia.'),
    cartao(h('p', null, 'Hoje: a leitura do que vocês estão vivendo.'), h('p', null, 'Depois: um pedido pronto para falar com ele.'), h('p', null, 'No 7º passo: seu relatório.'),
      h('p', null, h('b', null, 'R$ 27,90, uma vez só.'), ' 7 dias para pedir reembolso.')),
    principal('Liberar minha trilha', () => { evento('checkout'); location.href = CHECKOUT; }),
    h('p', {class: 'suave'}, 'Depois de pagar, entre com o mesmo e-mail pelo link que você receber.'),
    LOCAL && botao('[teste local] simular pagamento', () => { s.pagoTeste = true; salvar(); inicio(); }),
    !DIRETA && botao('Voltar ao meu mapa', mapa));
}

// ---------- Passo 1 ----------
function inicio() {
  fixos.hidden = false;
  if (s.risco) return ajudaTela();
  if (!s.seguranca) {
    return mostrar(titulo('Antes de tudo', 'Com ele acontece alguma destas?'), h('p', null, 'Medo da reação, controle do celular ou das amizades, humilhação, ameaça, agressão, sexo sob pressão.'),
      ['Não', 'Sim', 'Prefiro não dizer'].map(o => botao(o, () => { s.seguranca = o; s.risco = o === 'Sim'; salvar(); inicio(); })));
  }
  if (s.signos === undefined) {
    return mostrar(titulo('Quer os signos junto?', 'Sem eles, nada fica faltando.'), botao('Quero', () => { s.signos = true; salvar(); inicio(); }), botao('Prefiro sem', () => { s.signos = false; salvar(); inicio(); }));
  }
  if (s.fe === undefined) {
    return mostrar(titulo('Na hora difícil, quer uma palavra de fé junto?', 'Dá para usar sem.'), botao('Quero', () => { s.fe = true; salvar(); inicio(); }), botao('Prefiro sem', () => { s.fe = false; salvar(); inicio(); }));
  }
  if (!s.apelido) {
    const nome = h('input', {required: true, maxlength: 30, placeholder: 'Apelido dele'});
    return mostrar(titulo('Como chamo ele aqui?'), h('form', {onsubmit: e => { e.preventDefault(); s.apelido = nome.value.trim() || 'ele'; salvar(); inicio(); }}, nome, h('button', {class: 'principal'}, 'Começar')));
  }
  if (s.signos && s.signoDele === undefined) {
    return mostrar(titulo(`Qual o signo de ${s.apelido}?`), [...SIGN_NAMES, 'Não sei'].map((o, i) => botao(o, () => { s.signoDele = i < 12 ? i : null; salvar(); inicio(); })));
  }
  const i = PERGUNTAS.findIndex(p => !s.r[p.k]);
  if (i === 5 && !s.previa) {
    return mostrar(titulo('Já dá para ver uma coisa'), cartao(h('p', null, acrescimo({...s.r, sente: [], faz: [], falta: []}).porque)),
      h('p', {class: 'suave'}, 'Faltam 7 toques para a sua leitura completa.'), ouvir(), principal('Continuar', () => { s.previa = true; salvar(); inicio(); }));
  }
  if (i >= 0) return pergunta(i);
  if (s.palavras === undefined) {
    const campo = h('textarea', {maxlength: 600, 'aria-label': 'Sua história', placeholder: 'Do seu jeito. Ex.: a última conversa foi...'});
    const segue = () => { s.palavras = campo.value.trim(); salvar(); RISCO.test(s.palavras) ? riscoNoTexto() : inicio(); };
    return mostrar(titulo('Quer contar com suas palavras?', 'É opcional, fica só neste aparelho e aparece na sua leitura e no relatório.'), campo, principal('Ver minha leitura', segue));
  }
  if (!s.feitos[1]) return devolutiva();
  return painel();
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
  mostrar(h('progress', {max: PERGUNTAS.length, value: i, 'aria-label': `Pergunta ${i + 1} de ${PERGUNTAS.length}`}), titulo(p.t, i === 0 ? 'Toque no que mais parece com você. Nenhuma resposta é feia.' : null), opcoes,
    max > 1 && seguir, i > 0 && botao('Voltar', () => { delete s.r[PERGUNTAS[i - 1].k]; salvar(); inicio(); }));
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
  const fim = resposta => { s.soou = resposta; s.feitos[1] = Date.now(); s.nota1 = s.r.nota[0]; salvar(); evento('passo1'); painel(); };
  const x = acrescimo(s.r);
  mostrar(titulo('Sua leitura de hoje'), ouvir(),
    cartao(h('p', null, 'Pelo que você contou:'), h('p', null, a), h('p', null, b)),
    cartao(h('h2', null, l.nome), h('p', null, l.texto), l.desenho && h('p', {class: 'ciclo'}, l.desenho)),
    s.palavras && cartao(h('h2', null, 'Nas suas palavras'), h('p', null, `“${s.palavras}”`), h('p', {class: 'suave'}, 'Releia daqui a alguns dias. Costuma ficar mais claro o que é fato e o que é medo.')),
    cartao(h('h2', null, 'Por que cheguei nisso'), h('p', null, porque())),
    cartao(h('h2', null, 'O que talvez você não tenha notado'), h('p', null, x.porque), h('p', null, x.contraste)),
    cartao(h('h2', null, 'O que observar nos próximos 3 dias'), h('p', null, x.observar)),
    cartao(h('h2', null, 'Para hoje'), h('p', null, l.hoje), h('p', {class: 'ciclo'}, `Repita: "${x.agora}"`)),
    s.signos && s.signoDele != null && cartao(h('p', null, `Pelo signo, ${SIGN_NAMES[s.signoDele]} ${SIGNOS[s.signoDele][3]}.`), h('p', {class: 'suave'}, 'Signo não explica nem desculpa um sumiço.')),
    h('p', null, 'Isso soou como você?'), ['É isso', 'Em parte', 'Não é comigo'].map(o => botao(o, () => fim(o))));
}

// ---------- Passos 2 a 7 ----------
const PASSOS = [null, 'Sua leitura', 'O fato e o que você imaginou', 'O que você quer', 'Seu pedido', 'Seu vai e volta', 'Seu critério', 'Seu relatório'];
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
function eleRespondeu() {
  const colado = h('textarea', {'aria-label': 'Mensagem dele', placeholder: 'Cole aqui o que ele mandou. Fica só neste aparelho.'});
  const aviso = h('p', {class: 'suave', role: 'alert'});
  mostrar(titulo(`O que ${s.apelido} respondeu?`), colado, principal('Ver como responder', () => {
    if (RISCO.test(colado.value)) return riscoNoTexto();
    const i = classificar(colado.value);
    i < 0 ? (aviso.textContent = 'Não reconheci essa. Escolha abaixo a que mais parece.') : sugestoes(i, colado.value.trim());
  }), aviso, h('p', {class: 'suave'}, 'Ou escolha o que mais parece:'), MENSAGENS.map((m, i) => botao(m[0], () => sugestoes(i, colado.value.trim()))), botao('Voltar', painel));
}
function sugestoes(i, dele) {
  const [nome, , dica, leve, firme] = MENSAGENS[i];
  anotar('resposta', dele ? `${nome}: “${dele}”` : nome);
  const campo = h('textarea', {'aria-label': 'Sua resposta'}); campo.value = leve;
  mostrar(titulo(nome), cartao(h('p', null, dica)), botao('Versão leve', () => campo.value = leve), botao('Versão firme', () => campo.value = firme), campo,
    botao('Copiar', e => navigator.clipboard.writeText(campo.value).then(() => e.target.textContent = 'Copiado')),
    s.textos.quero && h('p', {class: 'suave'}, `Antes de enviar: isso te aproxima do que você quer (${s.textos.quero.toLowerCase()})?`), principal('Voltar à trilha', painel));
}
const ANTES_SUMICO = ['Momento bom', 'Falamos de futuro', 'Cobrei', 'Brigamos', 'Nada que eu veja'];
function sumiuDeNovo() {
  const notas = PERGUNTAS.at(-1).o;
  mostrar(titulo('De novo. Sinto muito.', 'De 0 a 10, quanta agitação agora?'), notas.map(o => botao(o, () => {
    anotar('sumiu', o);
    mostrar(titulo('O que veio antes, desta vez?'), ANTES_SUMICO.map(a => botao(a, () => { anotar('antes', a); resumoSumico(o); })));
  })), botao('Voltar', painel));
}
function resumoSumico(o) {
    const t = s.textos, vezes = s.diario.filter(d => d.tipo === 'sumiu').length;
    mostrar(titulo(`Anotado. ${vezes === 1 ? 'É o primeiro registro' : `É o ${vezes}º registro`} por aqui.`),
      cartao(h('p', null, `Na primeira vez sua agitação estava em ${s.nota1}. Agora está em ${o}.`)),
      t.conversa && cartao(h('h2', null, 'Seu critério'), h('p', null, `Preciso de ${t.conversa}. Não aceito ${t.naoaceito}.`)),
      t.tentar && cartao(h('h2', null, 'O que você ia tentar'), h('p', null, t.tentar + '.')),
      padrao() && cartao(h('h2', null, 'O que está se repetindo'), h('p', null, padrao())),
      cartao(h('h2', null, 'Hoje à noite'), h('p', null, Number(o) >= 6 ? 'A agitação está alta. Antes de qualquer mensagem, faça os cinco passos.' : 'Você está mais firme. Cuide de uma coisa sua hoje: ' + CUIDADOS[vezes % CUIDADOS.length].toLowerCase())),
      vezes >= 3 && cartao(h('p', null, 'Já são várias vezes. Não precisa decidir agora, mas vale perguntar: se for assim por mais três meses, como eu fico?')),
      principal('Me guia agora', () => document.getElementById('esperar').click()), botao('Voltar à trilha', painel));
}
function meusRegistros() {
  const nomes = {como: 'Como estava', antes: 'Antes do sumiço', crise: 'Depois da pausa, a vontade de mandar', observar: 'O que você observou', sumiu: 'Sumiu de novo, agitação', resposta: 'Ele respondeu', rascunho: 'Rascunho guardado'};
  mostrar(titulo('Meus registros', 'Só neste aparelho.'), grafico(), s.diario.length ? [...s.diario].reverse().map(d => cartao(h('p', {class: 'suave'}, `${dia(d.quando)} · ${nomes[d.tipo]}`), h('p', null, d.texto))) : h('p', null, 'Nada ainda.'), principal('Voltar à trilha', painel));
}

function painel() {
  const proximo = [2, 3, 4, 5, 6, 7].find(n => !s.feitos[n]);
  const dias = Math.floor((Date.now() - s.feitos[1]) / DIA) + 1;
  const retorno = [9, 12, 15].find(d => dias >= d && !s.textos['retorno' + d]);
  mostrar(titulo(proximo ? `Passo ${proximo}: ${PASSOS[proximo]}` : 'Sua trilha está completa'),
    h('progress', {max: 7, value: Object.keys(s.feitos).length, 'aria-label': 'Passos feitos'}),
    hojeCartao(),
    proximo && principal('Fazer agora, uns 5 minutos', () => comoEsta(proximo)),
    proximo && botaoLembrete(),
    botao(`${s.apelido} respondeu`, eleRespondeu), botao(`${s.apelido} sumiu de novo`, sumiuDeNovo),
    s.diario.length > 0 && botao('Meus registros', meusRegistros),
    retorno && cartao(h('h2', null, `Como está agora? (dia ${retorno})`), botao('Responder', () => comoEsta(null, retorno))),
    s.feitos[4] && botao('Ver meu pedido', () => passo(4)),
    s.feitos[4] && botao(s.feitos[7] ? 'Ver meu relatório' : 'Ver meu resumo até aqui', relatorio),
    LOCAL && botao('[teste local] avançar um dia', () => { for (const n in s.feitos) s.feitos[n] -= DIA; salvar(); painel(); }),
    botao('Apagar tudo deste aparelho', () => { if (confirm('Apagar suas respostas deste aparelho?')) { localStorage.removeItem(CHAVE); location.reload(); } }));
}
function comoEsta(n, retorno) {
  const RESPOSTAS = [['Voltou', 'Que bom. É com ele por perto que dá para conversar de verdade.'], ['Continua sumido', 'Ainda sem resposta. Sinto que esteja assim.'], ['Ficamos e foi bom', 'Que bom que foi leve. Vale guardar para comparar.'], ['Brigamos', 'Briga cansa. Anote o fato antes que a memória misture.'], ['Mandei e me arrependi', 'Acontece. Mandar não apaga o que você já percebeu.'], ['Nada novo', 'Tudo bem.']];
  mostrar(titulo(`Como está com ${s.apelido}?`), RESPOSTAS.map(([o, texto]) => botao(o, () => {
    anotar('como', o);
    const seguir = () => retorno ? (s.textos['retorno' + retorno] = o, salvar(), evento('retorno' + retorno), painel()) : passo(n);
    mostrar(titulo(texto), retorno && s.textos.conversa && cartao(h('p', null, 'Seu critério:'), h('p', null, `${s.textos.conversa}; não aceito ${s.textos.naoaceito}.`)), principal('Continuar', seguir));
  })));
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
const pedido = () => s.textos.pedido || `Quando ${s.textos.quando}, eu fico ${s.textos.fico}. Eu queria ${s.textos.preciso}. Pode ser assim?`;
function retornoPasso(n) {
  const t = s.textos;
  const corpo = {
    2: () => [cartao(h('p', null, 'O fato: ' + t.fato), h('p', null, 'O que você concluiu: ' + t.conclui), h('p', {class: 'suave'}, 'A segunda parte ainda é pergunta. Isso não apaga o que você sentiu.'))],
    3: () => [cartao(h('p', null, `Você quer: ${t.quero}.`), h('p', null, 'Guarde isso. É com esta frase que você vai comparar o que recebe.'))],
    4: () => {
      const depois = h('p', {role: 'status'});
      const texto = h('textarea', {'aria-label': 'Seu pedido', oninput: e => { t.pedido = e.target.value; salvar(); }}); texto.value = pedido();
      return [h('p', {class: 'suave'}, 'Mude o que quiser, até ficar com o seu jeito.'), texto, botao('Copiar', e => navigator.clipboard.writeText(pedido()).then(() => e.target.textContent = 'Copiado')),
        h('h2', null, 'Se você mandar, o que veio?'), [['Respondeu bem', 'Que bom. Combinem uma coisa concreta e veja se acontece.'], ['"Vamos com calma"', 'Não é sim nem não. Se quiser, pergunte uma vez: "Com calma como? O que muda na prática?"'], ['Respondeu mal', 'Deve ter doído. Você não precisa convencer ninguém hoje.'], ['Não respondeu', `Silêncio depois de um pedido pesa. Você foi clara. Hoje: não mande outra. Amanhã: ocupe a noite com algo seu. Depois de amanhã: compare com o seu limite${t.silencio ? ' (' + t.silencio + ')' : ''}. Passou dele e nada veio? Isso já pode valer como resposta, se você quiser.`], ['Não mandei', 'Guardar também é escolha. Ele continua aqui.']].map(([o, x]) => botao(o, () => { t.resposta = o; salvar(); depois.textContent = x; })), depois];
    },
    5: () => [cartao(h('p', {class: 'ciclo'}, `${s.apelido} esfria → eu ${t.eufaco} → na próxima, vou ${t.tentar}`), h('p', {class: 'suave'}, 'Essa parte é sua escolha, não sua culpa.'))],
    6: () => [cartao(h('p', null, 'Silêncio que aceito: ' + t.silencio), h('p', null, 'Preciso de: ' + t.conversa), h('p', null, 'Não aceito: ' + t.naoaceito))]
  }[n]();
  mostrar(titulo('Feito'), ouvir(), corpo, principal('Voltar à trilha', painel), botaoLembrete());
}
function passo7() {
  mostrar(titulo('Antes do relatório', 'De 0 a 10, quanta agitação agora?'), PERGUNTAS.at(-1).o.map(o => botao(o, () => { s.nota7 = Number(o); s.feitos[7] ||= Date.now(); salvar(); evento('passo7'); relatorio(); })));
}
function relatorio() {
  const t = s.textos, [a, b] = relato();
  mostrar(titulo('Seu relatório'), ouvir(), grafico(),
    cartao(h('h2', null, 'O começo'), h('p', null, a), h('p', null, b)),
    t.quero && cartao(h('h2', null, 'O que você quer'), h('p', null, t.quero)),
    t.quando && cartao(h('h2', null, 'Seu pedido'), h('p', null, pedido())),
    t.conversa && cartao(h('h2', null, 'Seu critério'), h('p', null, `${t.conversa}. Não aceito ${t.naoaceito}.`)),
    s.nota7 != null && cartao(h('h2', null, 'Agitação'), h('p', null, `No primeiro dia: ${s.nota1}. Hoje: ${s.nota7}.`), s.nota7 > s.nota1 && h('p', null, 'Algumas semanas são assim. Não é falha sua.')),
    s.palavras && cartao(h('h2', null, 'Nas suas palavras'), h('p', null, `“${s.palavras}”`)),
    padrao() && cartao(h('h2', null, 'O que está se repetindo'), h('p', null, padrao())),
    conclusao(),
    contagem(),
    h('h2', null, 'Seu próximo passo'), ['Conversar', 'Observar mais', 'Me afastar', 'Ainda não sei'].map(o => h('button', {type: 'button', 'aria-pressed': String(t.proximo === o), onclick: () => { t.proximo = o; salvar(); relatorio(); }}, o)),
    t.proximo && cartao(h('h2', null, `Como fazer: ${t.proximo.toLowerCase()}`), PROXIMOS[t.proximo].map(x => h('p', null, x))),
    botao('Salvar ou imprimir', () => print()), principal('Voltar à trilha', painel));
}

function contagem() {
  const com = tipo => s.diario.filter(d => d.tipo === tipo);
  const sumico = com('como').filter(d => d.texto === 'Continua sumido').length + com('sumiu').length;
  const perto = com('como').filter(d => ['Voltou', 'Ficamos e foi bom'].includes(d.texto)).length + com('resposta').length;
  if (sumico + perto < 2) return null;
  return cartao(h('h2', null, 'O que seus registros mostram'), h('p', null, `Desde ${dia(s.feitos[1])}: ${perto} vez(es) com ele por perto e ${sumico} em silêncio.`), h('p', {class: 'suave'}, 'É só a contagem do que você marcou. Compare com o seu critério.'));
}

function grafico() {
  const pontos = [{quando: s.feitos[1], n: Number(s.nota1)}, ...s.diario.filter(d => d.tipo === 'sumiu').map(d => ({quando: d.quando, n: Number(d.texto)})), ...(s.nota7 != null ? [{quando: s.feitos[7], n: s.nota7}] : [])].sort((a, b) => a.quando - b.quando);
  if (pontos.length < 2) return null;
  const x = i => 20 + i * 280 / (pontos.length - 1), y = n => 110 - n * 9;
  const linha = pontos.map((p, i) => `${x(i)},${y(p.n)}`).join(' ');
  const marcas = pontos.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.n)}" r="4" fill="#e8c27a"/><text x="${x(i)}" y="${y(p.n) - 8}" text-anchor="middle" fill="#f6eedd" font-size="11">${p.n}</text><text x="${x(i)}" y="128" text-anchor="middle" fill="#bfbdd4" font-size="10">${dia(p.quando)}</text>`).join('');
  const caixa = cartao(h('h2', null, 'Sua agitação ao longo dos dias'));
  caixa.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 320 132" width="100%" role="img" aria-label="Agitação: ${pontos.map(p => p.n).join(', ')}"><polyline points="${linha}" fill="none" stroke="#f2a9b4" stroke-width="2"/>${marcas}</svg>`);
  return caixa;
}

function porque() {
  const q = k => PERGUNTAS.find(p => p.k === k), disse = k => s.r[k].map(n => q(k).o[n].toLowerCase()).join(' e ');
  return `Você marcou: já foi assim “${disse('vezes')}”, o que você faz é “${disse('faz')}”, quem puxa conversa é “${disse('semana')}” e, sobre o que quer, “${disse('disse')}”. Se alguma dessas mudar, a leitura muda junto.`;
}
function riscoNoTexto() {
  mostrar(titulo('Quero parar um instante', 'O que você escreveu pode envolver perigo. Se for o caso, fale com alguém agora.'), cartao(contatos()), principal('Estou em segurança, continuar', inicio));
}
function hojeCartao() {
  const hoje = new Date().toDateString();
  const feito = s.diario.some(d => d.tipo === 'observar' && new Date(d.quando).toDateString() === hoje);
  const dias = Math.floor((Date.now() - s.feitos[1]) / DIA);
  if (dias < 1) return null;
  const alvo = acrescimo(s.r).observar;
  return cartao(h('h2', null, 'Hoje'),
    feito ? h('p', null, 'Anotado. Amanhã tem outra pergunta.') : [h('p', null, 'Era para observar: ' + alvo), ['Aconteceu', 'Não aconteceu', 'Ainda não sei'].map(o => botao(o, () => {
      anotar('observar', o);
      mostrar(titulo(o === 'Aconteceu' ? 'Isso conta a favor de haver movimento da parte dele.' : o === 'Não aconteceu' ? 'Então, até aqui, a iniciativa não apareceu.' : 'Tudo bem não saber ainda.', 'Um dia sozinho não decide nada. O que vale é a sequência.'), principal('Voltar à trilha', painel));
    }))],
    h('p', {class: 'suave'}, 'Cuidado de hoje: ' + CUIDADOS[dias % CUIDADOS.length]));
}
function padrao() {
  const antes = s.diario.filter(d => d.tipo === 'antes').map(d => d.texto);
  if (antes.length < 2) return null;
  const [mais, n] = Object.entries(antes.reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1])[0];
  return n > 1 ? `Em ${n} de ${antes.length} sumiços anotados, o que veio antes foi: ${mais.toLowerCase()}.` : `Os ${antes.length} sumiços anotados vieram depois de coisas diferentes. Até aqui, não dá para ligar a um gatilho.`;
}
function conclusao() {
  const o = s.diario.filter(d => d.tipo === 'observar'), sim = o.filter(d => d.texto === 'Aconteceu').length, nao = o.filter(d => d.texto === 'Não aconteceu').length;
  const sumiu = s.diario.filter(d => d.tipo === 'sumiu' || (d.tipo === 'como' && d.texto === 'Continua sumido')).length;
  const quer = s.textos.quero;
  if (!quer) return null;
  const texto = sim + nao + sumiu < 2 ? `Você quer: ${quer.toLowerCase()}. Ainda há pouco registro para dizer se o que ele faz combina com isso. Anote mais alguns dias.`
    : nao + sumiu > sim ? `Você quer: ${quer.toLowerCase()}. Nos seus registros, aparece mais ausência (${nao + sumiu}) do que iniciativa (${sim}). Hoje as duas coisas não estão batendo.`
    : `Você quer: ${quer.toLowerCase()}. Nos seus registros, aparece iniciativa (${sim}) pelo menos tanto quanto ausência (${nao + sumiu}). Vale conferir se essa iniciativa vai na direção do que você quer.`;
  return cartao(h('h2', null, 'O que você quer e o que apareceu'), h('p', null, texto), h('p', {class: 'suave'}, 'Vem só dos seus registros. Não diz o que ele sente.'));
}

// ---------- Botões fixos ----------
function abrirModal(...nos) { modal.replaceChildren(...nos.flat(Infinity).filter(Boolean), botao('Fechar', () => modal.close())); if (!modal.open) modal.showModal(); }
const contatos = () => [h('p', null, 'Ligue 180: violência contra a mulher.'), h('p', null, 'Ligue 190: perigo agora.'), h('p', null, 'CVV 188: conversar, de graça, a qualquer hora.')];
function ajudaTela() {
  mostrar(titulo('Obrigada por contar', 'O que você descreveu merece um cuidado que esta trilha não dá. Você pode pedir o reembolso.'), cartao(contatos()));
}
function guiar(i = 0, respostas = []) {
  if (i < PASSOS_CRISE.length) {
    const [t, d] = PASSOS_CRISE[i];
    const campo = i > 0 && h('textarea', {'aria-label': t});
    return abrirModal(h('p', {class: 'suave'}, `${i + 1} de ${PASSOS_CRISE.length}`), h('h2', null, t), h('p', null, d), i === 0 && s.fe && h('p', null, CALMA_FE), campo,
      principal('Próximo', () => {
        const v = campo ? campo.value.trim() : '';
        if (RISCO.test(v)) { modal.close(); return riscoNoTexto(); }
        if (i === PASSOS_CRISE.length - 1 && v) anotar('rascunho', v);
        modal.close(); guiar(i + 1, [...respostas, v]);
      }));
  }
  abrirModal(h('h2', null, 'E agora, a vontade de mandar?'), respostas[1] && h('p', null, 'O fato: ' + respostas[1]), respostas[3] && h('p', null, 'Outra explicação: ' + respostas[3]),
    ['Diminuiu', 'Igual', 'Aumentou'].map(o => botao(o, () => {
      anotar('crise', o); modal.close();
      abrirModal(h('h2', null, o === 'Diminuiu' ? 'Você atravessou a onda.' : 'Tudo bem. Ainda dá para esperar.'), h('p', null, o === 'Diminuiu' ? 'O rascunho ficou guardado em Meus registros. Amanhã você decide se ele ainda faz sentido.' : CUIDADOS[new Date().getDay()] + ' Se a angústia não passar, o CVV atende no 188.'));
    })));
}
document.getElementById('esperar').onclick = () => guiar();
document.getElementById('ajuda').onclick = () => abrirModal(h('h2', null, 'Ajuda'), ...contatos());
document.getElementById('sair').onclick = () => location.replace('https://www.google.com/');

if (!s.entrou) entrada();
else comprou().then(pago => pago ? inicio() : DIRETA ? oferta() : s.data ? mapa() : nascimento());
