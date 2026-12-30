// Seu mapa astral: a roda completa, os planetas em cartões e o convite para o painel.
// Tudo é calculado no aparelho. A data de nascimento não sai daqui.
import {completo, aspectos, transits, natal, SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import {CAPITAIS, SIGNOS} from '../experiencia/dados.js';
import {h, estado, guardar, planoAtual, campoData, isoDe} from '../experiencia/base.js';
import {SLUG} from '../signos/dados.js';
import {casca, temEmail, portao, ofertas, evento} from '../astro/casca.js';
import {MAIS} from './leituras.js';

const tela = document.getElementById('tela');
const PLANETAS = {sun: ['☉', 'Sol', 'quem você é'], moon: ['☽', 'Lua', 'o que você sente'], mercury: ['☿', 'Mercúrio', 'como você pensa e fala'], venus: ['♀', 'Vênus', 'como você ama'], mars: ['♂', 'Marte', 'como você age quando dói'],
  jupiter: ['♃', 'Júpiter', 'onde você cresce'], saturn: ['♄', 'Saturno', 'onde você se cobra'], uranus: ['♅', 'Urano', 'onde você quer liberdade'], neptune: ['♆', 'Netuno', 'onde você idealiza'], pluto: ['♇', 'Plutão', 'o que te transforma']};
const NOMES = Object.keys(PLANETAS), LIVRES = ['sun', 'moon', 'venus', 'mars'], PRIMEIROS = ['sun', 'moon'];
const MODO = ['de um jeito direto e rápido', 'com calma e pé no chão', 'com curiosidade e muita conversa', 'com sensibilidade e proteção', 'com calor e expressão', 'com atenção aos detalhes', 'buscando equilíbrio', 'com intensidade e reserva', 'com abertura e vontade de aventura', 'com seriedade e paciência', 'de um jeito livre e próprio', 'com intuição e empatia'];
const CASAS = ['você e a sua presença', 'dinheiro e o que você valoriza', 'conversa e vizinhança', 'casa e família', 'prazer, namoro e criação', 'rotina e saúde', 'relacionamentos', 'intimidade e mudanças', 'estudos e horizontes', 'trabalho e reconhecimento', 'amigos e projetos', 'descanso e o que fica guardado'];
const TOM = {conjunção: 'andam juntos, um reforça o outro', sextil: 'se ajudam quando você aproveita', quadratura: 'puxam para lados diferentes e pedem ajuste', trígono: 'fluem sem esforço', oposição: 'se equilibram como numa gangorra'};
const ELEMENTOS = [['Fogo', 'ação e impulso'], ['Terra', 'segurança e constância'], ['Ar', 'conversa e ideias'], ['Água', 'emoção e intuição']];
const g = x => x + '\uFE0E';

function formulario(dados) {
  const hoje = new Date().toISOString().slice(0, 10);
  const nome = h('input', {type: 'text', maxlength: 30, value: dados.nome, placeholder: 'Como quer ser chamada', 'aria-label': 'Seu nome'});
  const data = campoData(dados.data, {required: true});
  const hora = h('input', {type: 'time', value: dados.hora});
  const cidade = h('select', null, CAPITAIS.map((c, i) => h('option', {value: i, selected: i === (dados.cidade ?? 24)}, c.name)));
  tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'De graça, sem cadastro'), h('h1', null, 'Seu mapa astral'),
    h('p', {class: 'suave'}, 'Os dez planetas, o ascendente, os seus elementos e o céu de hoje sobre o seu mapa.'),
    h('form', {class: 'cartao', onsubmit: e => { e.preventDefault(); guardar({nome: nome.value.trim() || undefined, data: isoDe(data.value), hora: hora.value, cidade: Number(cidade.value)}); desenhar(); }},
      h('label', {class: 'campo'}, 'Nome (se quiser)', nome), h('label', {class: 'campo'}, 'Data de nascimento', data),
      h('label', {class: 'campo'}, 'Hora, se souber', hora), h('small', {class: 'suave'}, 'Está na certidão. Sem ela não dá para saber o ascendente nem as casas.'),
      h('label', {class: 'campo'}, 'Capital mais próxima de onde nasceu', cidade), h('button', {class: 'principal'}, 'Ver meu mapa')),
    h('p', {class: 'suave'}, 'O cálculo é feito no seu aparelho. Seus dados de nascimento não são enviados.')));
}

const tom = a => a.tipo === 'quadratura' || a.tipo === 'oposição' ? 'tenso' : a.tipo === 'conjunção' ? 'junto' : 'facil';
const EXPLICA = {conjunção: 'junto de', sextil: 'se ajudam com', trígono: 'flui com', quadratura: 'em tensão com', oposição: 'de frente para'};
// Toque num planeta: só as linhas dele ficam acesas, e embaixo aparece o que elas são.
function legenda(el, m, lista) {
  const caixa = h('div', {class: 'ligacoes', role: 'status'});
  let atual = null;
  const mostrar = n => {
    atual = atual === n ? null : n;
    el.classList.toggle('foco', !!atual);
    el.querySelectorAll('.asp').forEach(x => x.classList.toggle('on', x.dataset.a === atual || x.dataset.b === atual));
    el.querySelectorAll('.ponto').forEach(x => x.classList.toggle('on', x.dataset.p === atual));
    if (!atual) return caixa.replaceChildren(h('p', {class: 'suave'}, 'Toque em um planeta da roda para ver com quem ele se liga.'));
    const dele = lista.filter(a => a.a === atual || a.b === atual);
    caixa.replaceChildren(h('p', null, h('b', null, `${PLANETAS[atual][1]} em ${SIGN_NAMES[m[atual].idx]}`)),
      ...(dele.length ? dele.map(a => { const o = a.a === atual ? a.b : a.a; return h('p', {class: tom(a)}, `${EXPLICA[a.tipo]} ${PLANETAS[o][1]} (${a.tipo})`); }) : [h('p', {class: 'suave'}, 'Sem ligações fortes com os outros.')]));
  };
  el.querySelectorAll('.ponto').forEach(x => { x.addEventListener('click', () => mostrar(x.dataset.p)); x.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostrar(x.dataset.p); } }); });
  mostrar(null);
  return [h('p', {class: 'cores'}, h('span', {class: 'facil'}, 'azul: fluem'), h('span', {class: 'tenso'}, 'rosa: pedem ajuste')), caixa];
}

// A roda: signos por fora, casas no meio (com hora) e linhas de aspecto no centro.
function roda(m, lista) {
  const base = m.asc ? m.asc.lon : 0;
  const xy = (lon, r) => { const a = (180 + lon - base) * Math.PI / 180; return [+(200 + r * Math.cos(a)).toFixed(1), +(200 - r * Math.sin(a)).toFixed(1)]; };
  const linha = (lon, de, ate, classe) => { const [x1, y1] = xy(lon, de), [x2, y2] = xy(lon, ate); return `<line class="${classe}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; };
  const texto = (lon, r, t, classe) => { const [x, y] = xy(lon, r); return `<text class="${classe}" x="${x}" y="${y}">${t}</text>`; };
  let svg = '<circle class="fora" cx="200" cy="200" r="194"/><circle cx="200" cy="200" r="160"/><circle cx="200" cy="200" r="96"/>';
  SIGN_GLYPHS.forEach((s, i) => svg += linha(i * 30, 160, 194, 'div') + texto(i * 30 + 15, 177, s, 'signo'));
  if (m.asc) for (let i = 0; i < 12; i++) { const ini = (m.asc.idx + i) * 30; svg += linha(ini, 96, 160, 'casa') + texto(ini + 15, 106, i + 1, 'num'); }
  for (const a of lista) if (a.tipo !== 'conjunção') { const [x1, y1] = xy(m[a.a].lon, 92), [x2, y2] = xy(m[a.b].lon, 92); svg += `<g class="asp ${tom(a)}" data-a="${a.a}" data-b="${a.b}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="2.5"/><circle cx="${x2}" cy="${y2}" r="2.5"/></g>`; }
  // Planetas vizinhos alternam de altura para não se cobrirem.
  let antes = -99, degrau = 0;
  for (const n of [...NOMES].sort((a, b) => m[a].lon - m[b].lon)) {
    degrau = m[n].lon - antes < 11 ? (degrau + 1) % 3 : 0; antes = m[n].lon;
    const [x, y] = xy(m[n].lon, 145 - degrau * 19);
    svg += linha(m[n].lon, 153, 160, 'marca') + `<g class="ponto" data-p="${n}" role="button" tabindex="0" aria-label="${PLANETAS[n][1]}"><circle class="bola" cx="${x}" cy="${y}" r="11"/><text class="planeta" x="${x}" y="${y}">${g(PLANETAS[n][0])}</text></g>`;
  }
  if (m.asc) svg += linha(m.asc.lon, 160, 198, 'eixo') + texto(m.asc.lon - 5, 188, 'ASC', 'eixo-nome');
  if (m.mc) svg += linha(m.mc.lon, 160, 198, 'eixo') + texto(m.mc.lon + 5, 188, 'MC', 'eixo-nome');
  const el = h('div', {class: 'mandala'});
  el.innerHTML = `<svg viewBox="0 0 400 400" role="group" aria-label="Roda do seu mapa astral">${svg}</svg>`;
  return el;
}

const ficha = (glifo, titulo, sub, ...corpo) => h('details', {class: 'ficha'}, h('summary', null, h('span', {class: 'icone', 'aria-hidden': 'true'}, g(glifo)), h('span', null, h('b', null, titulo), h('small', null, sub)), h('i', {'aria-hidden': 'true'}, '›')), h('div', null, ...corpo));
const casaDe = (m, p) => m.asc ? (p.idx - m.asc.idx + 12) % 12 : null;

async function desenhar(acabouDeAbrir) {
  const s = estado();
  if (!s.data) return formulario(s);
  guardar({visto: {...s.visto, mapa: Date.now()}});
  evento('mapa');
  const cidade = CAPITAIS[s.cidade ?? 24], m = completo(s.data, s.hora, cidade), agora = new Date();
  // Sem a hora, o que muda no correr do dia fica em aberto: a Lua anda uns 13 graus por dia.
  const duvida = n => { if (s.hora) return null; const a = completo(s.data, '00:00', cidade)[n].idx, b = completo(s.data, '23:59', cidade)[n].idx; return a !== b ? `${SIGN_NAMES[a]} ou ${SIGN_NAMES[b]}` : null; };
  const lista = aspectos(m, s.hora ? NOMES : NOMES.filter(n => n !== 'moon'));
  const desenho = roda(m, lista);
  // Sol, Lua e ascendente sem cadastro; o resto do mapa, com o e-mail. Casas e aspectos são do anual.
  const plano = await planoAtual(), completa = temEmail() || plano > 0;
  const onde = n => `${SIGN_NAMES[m[n].idx]} ${m[n].deg}°${casaDe(m, m[n]) != null ? ` · casa ${casaDe(m, m[n]) + 1}` : ''}`;

  const planeta = n => {
    const [glifo, nome, tema] = PLANETAS[n], p = m[n], c = casaDe(m, p);
    const aberta = duvida(n);
    if (aberta) return ficha(glifo, `${nome} em ${aberta}`, `${tema} · depende da hora`, h('p', null, `Nesse dia ${nome === 'Lua' ? 'a Lua' : nome} mudou de signo. Só a hora de nascimento diz qual é o seu.`), h('button', {type: 'button', onclick: () => formulario(estado())}, 'Informar a hora'));
    const frase = {sun: `No jeito de se mostrar, você é ${SIGNOS[p.idx][0]}.`, moon: `Por dentro, você ${SIGNOS[p.idx][1]}.`, venus: `No amor, você ${SIGNOS[p.idx][2]}.`, mars: `Quando algo aperta, você ${SIGNOS[p.idx][3]}.`}[n] || `${tema[0].toUpperCase() + tema.slice(1)}: ${MODO[p.idx]}.`;
    return ficha(glifo, `${nome} em ${SIGN_NAMES[p.idx]}`, `${tema} · ${onde(n)}`, h('p', null, frase), MAIS[n] && h('p', null, MAIS[n][p.idx]), plano === 2 && c != null && h('p', {class: 'suave'}, `Na casa ${c + 1}, isso aparece em ${CASAS[c]}.`));
  };

  const hojeSobre = transits(natal(s.data, s.hora, CAPITAIS[s.cidade ?? 24]), natal(agora.toISOString().slice(0, 10), '12:00'));
  const luas = Array.from({length: 5}, (_, i) => { const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i, 12), l = natal(d.toISOString().slice(0, 10), '12:00').moon.idx;
    return h('li', {class: i ? '' : 'hoje'}, h('span', {'aria-hidden': 'true'}, SIGN_GLYPHS[l]), h('b', null, i ? d.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'}) : 'Hoje'), h('small', null, SIGN_NAMES[l])); });
  const conta = ELEMENTOS.map((_, e) => [...NOMES, 'asc'].filter(n => m[n] && m[n].idx % 4 === e).length), total = conta.reduce((a, b) => a + b, 0), forte = conta.indexOf(Math.max(...conta));
  const eu = m.sun.idx;

  const resto = () => [
    ['venus', 'mars'].map(planeta),
    h('h2', null, 'Seus elementos'),
    h('div', {class: 'bloco'}, h('p', null, `Predomina ${ELEMENTOS[forte][0]}: ${ELEMENTOS[forte][1]}.`), h('div', {class: 'elementos'}, ELEMENTOS.map(([nome], e) => h('p', null, h('span', null, nome), h('i', null, h('b', {style: `width:${conta[e] / total * 100}%`})), h('small', null, String(conta[e])))))),
    h('h2', null, 'O céu de hoje no seu mapa'),
    h('div', {class: 'bloco'}, hojeSobre.length ? hojeSobre.map(t => h('p', null, h('b', null, t.title + '. '), t.text)) : h('p', null, 'Hoje nenhum planeta rápido toca forte o seu mapa. Dia de seguir o seu ritmo.'),
      h('ol', {class: 'luas', 'aria-label': 'A Lua nos próximos dias'}, luas)),
    h('h2', null, 'Os outros planetas'),
    NOMES.filter(n => !LIVRES.includes(n)).map(planeta),
    h('h2', null, 'Os aspectos do seu mapa'),
    plano === 2 ? h('div', {class: 'bloco'}, lista.slice(0, 12).map(a => h('p', null, h('b', null, `${PLANETAS[a.a][1]} e ${PLANETAS[a.b][1]} em ${a.tipo}: `), `${PLANETAS[a.a][2]} e ${PLANETAS[a.b][2]} ${TOM[a.tipo]}.`)))
      : h('a', {class: 'ficha fechada', href: '../experiencia/?anual'}, h('span', {class: 'icone', 'aria-hidden': 'true'}, '△'), h('span', null, h('b', null, `${lista.length} ligações entre os seus planetas`), h('small', null, 'casas e aspectos explicados · plano anual, R$ 118,80 por ano')), h('i', {'aria-label': 'bloqueado'}, '🔒')),
    h('div', {class: 'cartao destino'}, h('p', {class: 'rotulo'}, 'Próximo passo'), h('h2', null, 'Agora use o mapa no seu dia'),
      h('a', {class: 'principal', href: '../hoje/'}, 'Ver o meu dia de hoje'),
      h('a', {class: 'secundario', href: '../combinar/'}, 'Ver a combinação de vocês dois'),
      h('a', {class: 'secundario', href: `../signos/?eu=${SLUG[eu]}`}, `Ver com quem ${SIGN_NAMES[eu]} combina`)),
    plano < 1 && ofertas()
  ];
  tela.replaceChildren(h('div', {class: 'entra mapa-grade'},
    h('section', {class: 'col-roda'}, h('p', {class: 'rotulo'}, s.nome ? `${s.nome}, este é o seu mapa` : 'Este é o seu mapa'),
      h('h1', null, m.asc ? `Ascendente em ${SIGN_NAMES[m.asc.idx]}` : `Sol em ${SIGN_NAMES[eu]}`),
      // Antes da roda, o que o mapa diz dela em uma frase.
      h('p', {class: 'frase-mapa'}, `Você se mostra ${SIGNOS[eu][0]}.${duvida('moon') ? '' : ` Por dentro, ${SIGNOS[m.moon.idx][1]}.`}`),
      desenho, legenda(desenho, m, lista),
      h('p', {class: 'legenda-planetas'}, NOMES.map(n => h('span', null, `${g(PLANETAS[n][0])} ${PLANETAS[n][1]}`))),
      h('div', {class: 'seus-dados'}, h('p', null, `${s.data.split('-').reverse().join('/')} · ${s.hora || 'sem hora'} · ${cidade.name}`), h('button', {type: 'button', onclick: () => formulario(estado())}, 'Corrigir meus dados'),
        !m.asc && h('small', null, 'Com a hora aparecem o ascendente, as 12 casas e a Lua exata.'))),
    h('section', {class: 'col-texto'},
      h('h2', null, 'Comece por aqui'),
      m.asc && ficha('↑', `Ascendente em ${SIGN_NAMES[m.asc.idx]}`, 'como você chega', h('p', null, `Quem acaba de te conhecer te vê ${SIGNOS[m.asc.idx][0]}.`)),
      PRIMEIROS.map(planeta),
      completa ? [acabouDeAbrir && h('p', {class: 'liberado', role: 'status'}, '✓ Pronto: o mapa completo está liberado neste aparelho.'), resto()] : [
        // O signo de cada um já aparece; tocar leva ao e-mail.
        h('div', {class: 'trancados'}, NOMES.filter(n => !PRIMEIROS.includes(n)).map(n => h('button', {type: 'button', onclick: () => { const f = document.querySelector('.portao'); f.scrollIntoView({behavior: 'smooth'}); f.querySelector('input').focus({preventScroll: true}); }}, `🔒 ${PLANETAS[n][1]}${duvida(n) ? '' : ` em ${SIGN_NAMES[m[n].idx]}`}: ${PLANETAS[n][2]}`))),
        portao('Ver o mapa completo', ['Vênus e Marte: como você ama e como age', 'Os outros seis planetas explicados', 'Seus elementos e o céu de hoje no seu mapa', 'Horóscopo do dia, calendário e lugares'], () => desenhar(true))
      ])));
  const aviso = tela.querySelector('.liberado');
  aviso ? aviso.scrollIntoView() : window.scrollTo(0, 0);
}
casca('mapa');
desenhar();
