import {SIGN_NAMES, SIGN_GLYPHS, natal, moonNow, moonSvg, compatibility, transits} from './astro.js';
import {CAPITAIS} from '../experiencia/dados.js';
import {QUIZ, attachment, lifePath, makeTrail, draft, clearDraft, perguntaDoDia, calmaDaCarta, simbolos} from './trilha.js';
import {VAIVEM} from '../combinar/vaivem.js';
import {STAGES, nextStage, weeksOf, unlockDate} from './etapas.js';

const CLUB_URL = 'https://pay.kiwify.com.br/LtQ20i9';
const $ = s => document.querySelector(s);
let member = null, access = {level: 0, plan: null};
const cache = new Map();

// ---------- base ----------
async function api(path, method = 'GET', body) {
  const r = await fetch('/api/' + path, {method, credentials: 'same-origin', headers: body ? {'Content-Type': 'application/json'} : {}, body: body ? JSON.stringify(body) : undefined});
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'Não foi possível concluir. Tente de novo.'), {status: r.status});
  return data;
}
async function material(key) { if (!cache.has(key)) cache.set(key, (await api('materials?item=' + key)).item); return cache.get(key); }
// Quem vem da área nova já disse a data e o signo dele: não perguntar de novo.
const local = (() => { try { return JSON.parse(localStorage.getItem('va-experiencia') || '{}'); } catch { return {}; } })();
const signoDele = Number.isInteger(local.signoDele) ? local.signoDele : local.dataDele ? natal(local.dataDele).sun.idx : null;
const nomeDele = local.pessoas?.[0]?.nome || local.apelido || '';
async function fromHome() {
  if (!local.data) return null;
  const base = await material('dados-base'), nome = CAPITAIS[local.cidade ?? 24]?.name;
  return {date: local.data, time: local.hora || '', city: Math.max(0, base.capitals.findIndex(c => c.name === nome))};
}
async function saved(key) { const v = (await api('responses?key=' + key)).value; if (!v) return key === 'mapa' ? fromHome() : null; try { return JSON.parse(v); } catch { return v; } }
const save = (key, value) => api('responses', 'PUT', {key, value: typeof value === 'string' ? value : JSON.stringify(value)});

// Todo texto entra como nó de texto, nunca como HTML.
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'svg') el.innerHTML = v; // somente SVG gerado neste arquivo
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false));
  return el;
}
let toastTimer;
function toast(text) { const t = $('#toast'); t.textContent = text; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 3200); }
const guard = fn => async e => { e?.preventDefault?.(); try { await fn(e); } catch (err) { toast(err.message); } };
const head = (title, text) => h('header', {className: 'page-head'}, h('h1', null, title), text && h('p', null, text));
const card = (title, ...kids) => h('article', {className: 'card'}, title && h('h3', null, title), ...kids);
const link = (href, cls, ...kids) => h('a', {href, className: cls}, ...kids);
const tile = (href, glyph, title, sub, locked) => link(href, 'card' + (locked ? ' locked' : ''), h('span', {className: 'glyph', 'aria-hidden': 'true'}, glyph), h('span', null, h('strong', null, title), h('small', null, sub)));
const field = (label, input) => { input.id ||= 'f' + Math.random().toString(36).slice(2, 8); return [h('label', {htmlFor: input.id}, label), input]; };
const select = (options, value, props = {}) => { const s = h('select', props, options.map(([v, t]) => h('option', {value: v}, t))); if (value !== undefined && value !== null) s.value = value; return s; };
const today = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Sao_Paulo'}).format(new Date());

function lockCard(week) {
  if (access.plan === 'entrada' && week > 3) return h('article', {className: 'card locked'}, h('h3', null, 'Faz parte do plano anual'), h('p', null, 'A sua trilha continua sua. Para abrir esta parte, veja o plano anual na sua área.'), link('../experiencia/', 'button', 'Ver na minha área'));
  return h('article', {className: 'card locked'}, h('h3', null, week === access.level + 1 && unlockDate(access) ? `Abre ${unlockDate(access)}` : `Abre na semana ${week}`), h('p', null, 'A cada 7 dias, contados da sua compra, abre uma parte nova.'), link('#/jornada', 'button', 'Ver minha jornada'));
}

// ---------- boas-vindas: a primeira tela depois da compra ----------
async function viewWelcome() {
  const first = (member.name || '').split(' ')[0];
  const stages = STAGES.filter(s => s.week === 1), date = unlockDate(access);
  const seen = () => localStorage.setItem('va_bemvindo', '1');
  return [h('section', {className: 'welcome step-body'},
    h('p', {className: 'brand'}, 'vínculo ', h('em', null, 'astral')),
    h('p', {className: 'tag'}, access.plan === 'entrada' ? 'Compra confirmada · Trilha' : 'Compra confirmada · Plano anual'),
    h('h1', null, first ? `Que bom ter você aqui, ${first[0].toUpperCase() + first.slice(1)}.` : 'Que bom ter você aqui.'),
    h('p', null, 'Você não precisa ver tudo hoje. A jornada anda uma etapa por vez, e em cada uma você responde, descobre algo e segue.'),
    h('h2', null, 'Sua primeira semana'),
    h('ol', {className: 'plan'}, stages.map(s => h('li', null, h('strong', null, s.title), h('small', null, `${s.why} ${s.minutes} min.`)))),
    h('p', {className: 'muted'}, date ? `A semana 2 abre ${date}. O que você escrever é só seu e pode ser apagado em Minha conta.` : 'O que você escrever é só seu e pode ser apagado em Minha conta.'),
    h('a', {href: '#/etapa/s1-1', className: 'button primary wide', onclick: seen}, 'Começar a primeira etapa'),
    h('button', {className: 'link', onclick: () => { seen(); if (location.hash === '#/boasvindas') location.hash = '#/jornada'; else route(); }}, 'Antes quero ver todas as etapas'))];
}

// ---------- Jornada ----------
async function viewJourney() {
  const done = new Set((await api('progress')).items), next = nextStage(access, done), weeks = weeksOf(access);
  const base = await material('dados-base'), mine = STAGES.filter(s => s.week <= weeks), date = unlockDate(access);
  return [head('Sua jornada', `${mine.filter(s => done.has(s.id)).length} de ${mine.length} etapas feitas`),
    h('div', {className: 'bar'}, h('i', {style: `width:${mine.filter(s => done.has(s.id)).length / mine.length * 100}%`})),
    base.successTrail.slice(0, weeks).map((t, w) => {
      const week = w + 1, open = access.level >= week;
      return [h('h2', {className: 'week'}, `Semana ${week}`, h('small', null, open ? t.title.split('• ').pop() : week === access.level + 1 && date ? `abre ${date}` : 'ainda fechada')),
        h('ol', {className: 'trail'}, STAGES.filter(s => s.week === week).map(s => {
          if (done.has(s.id)) return h('li', {className: 'done'}, link(s.tool, 'stage', h('strong', null, s.title), h('small', null, 'Feita · rever')));
          if (next?.id === s.id) return h('li', {className: 'now'}, link('#/etapa/' + s.id, 'card feature', h('p', {className: 'tag'}, `Agora · ${s.minutes} min`), h('h3', null, s.title), h('p', null, s.why), h('span', {className: 'button primary wide'}, draft()?.id === s.id ? 'Continuar' : 'Começar')));
          return h('li', {className: 'later'}, h('span', {className: 'stage'}, h('strong', null, s.title), h('small', null, open ? 'Depois da anterior' : 'Fechada')));
        }))];
    }), link('#/explorar', 'button wide', 'Ver tudo o que posso abrir')];
}

// ---------- Mapa ----------
function wheel(n) {
  const C = 160, at = (lon, r) => [(C + Math.cos((180 - lon) * Math.PI / 180) * r).toFixed(1), (C + Math.sin((180 - lon) * Math.PI / 180) * r).toFixed(1)];
  let out = `<circle cx="160" cy="160" r="150" fill="rgba(47,37,96,.5)" stroke="#e8c27a"/><circle cx="160" cy="160" r="116" fill="none" stroke="rgba(246,238,221,.25)"/>`;
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = at(i * 30, 116), [x2, y2] = at(i * 30, 150), [tx, ty] = at(i * 30 + 15, 133);
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(246,238,221,.25)"/><text x="${tx}" y="${+ty + 5}" text-anchor="middle" fill="#bfbdd4" font-size="15">${SIGN_GLYPHS[i]}</text>`;
  }
  [['☉', n.sun, 96, '#e8c27a'], ['☽', n.moon, 74, '#f6eedd'], ['♀', n.venus, 52, '#f2a9b4'], ['♂', n.mars, 30, '#e88f70'], ['AC', n.asc, 100, '#b9e8d2']].forEach(([g, p, r, color]) => {
    if (!p) return;
    const [x, y] = at(p.lon, r);
    out += `<circle cx="${x}" cy="${y}" r="12" fill="#141a33" stroke="${color}"/><text x="${x}" y="${+y + 4}" text-anchor="middle" fill="${color}" font-size="11" font-weight="700">${g}︎</text>`;
  });
  return `<svg viewBox="0 0 320 320" role="img" aria-label="Roda do seu mapa">${out}</svg>`;
}
async function viewMap() {
  const [base, stored] = await Promise.all([material('dados-base'), saved('mapa')]);
  const date = h('input', {type: 'date', required: true, value: stored?.date || '', max: today()});
  const time = h('input', {type: 'time', value: stored?.time || ''});
  const city = select(base.capitals.map((c, i) => [i, c.name]), stored?.city ?? 0);
  const out = h('div');
  const draw = () => {
    if (!date.value) return;
    const n = natal(date.value, time.value, base.capitals[city.value]);
    const item = (label, p) => h('div', {className: 'card'}, h('span', {className: 'tag'}, label), h('b', null, `${SIGN_GLYPHS[p.idx]} ${SIGN_NAMES[p.idx]}`), h('small', {className: 'muted'}, `${p.deg}° · ${base.signs[p.idx].keywords[0]}`));
    const sun = base.signs[n.sun.idx], venus = base.signs[n.venus.idx], mars = base.signs[n.mars.idx], asc = n.asc && base.ascendantProfiles[n.asc.idx];
    out.replaceChildren(h('div', {className: 'wheel', svg: wheel(n)}),
      h('div', {className: 'places'}, item('Sol', n.sun), item('Lua', n.moon), item('Vênus', n.venus), item('Marte', n.mars), n.asc && item('Ascendente', n.asc)),
      card('Como você ama', h('p', null, sun.love_essence)),
      card(`Vênus em ${venus.name}`, h('p', null, venus.venus_style)),
      card(`Marte em ${mars.name}`, h('p', null, mars.mars_style)),
      asc ? card(`Ascendente em ${asc.name}`, h('p', null, asc.first_impression), h('p', null, asc.relational_mask), h('p', {className: 'muted'}, asc.alignment_key)) : card('Falta o ascendente', h('p', null, 'Informe a hora de nascimento para calcular.')),
      card('O que se repete', h('p', null, sun.shadow_pattern)),
      h('p', {className: 'muted'}, 'Usa o fuso e o horário de verão da capital escolhida na data do nascimento. Posições no limite entre dois signos podem variar.'));
  };
  draw();
  return [head('Seu mapa', 'Sol, Lua, Vênus, Marte e ascendente, a partir do seu nascimento.'),
    out,
    h('details', {className: 'card', open: !stored?.date}, h('summary', null, stored?.date ? 'Alterar meus dados de nascimento' : 'Informar meu nascimento'), h('form', {onsubmit: guard(async () => { draw(); await save('mapa', {date: date.value, time: time.value, city: Number(city.value), sun: SIGN_NAMES[natal(date.value, time.value, base.capitals[city.value]).sun.idx]}); mark('s1-2'); toast('Mapa salvo.'); window.scrollTo({top: 0, behavior: 'smooth'}); })},
      field('Data de nascimento', date), field('Hora (se souber)', time), field('Capital mais próxima', city), h('button', {className: 'primary'}, 'Calcular e salvar')))];
}
async function viewSynastry() {
  const [base, stored, people] = await Promise.all([material('dados-base'), saved('mapa'), api('profiles')]);
  const list = people.items.filter(p => p.birth_date);
  const mine = h('input', {type: 'date', required: true, value: stored?.date || ''});
  const other = h('input', {type: 'date', required: true, value: local.dataDele || ''});
  const who = list.length ? select([['', 'Digitar uma data'], ...list.map(p => [p.birth_date, p.name])], '', {onchange: e => { other.value = e.target.value; }}) : null;
  const out = h('div');
  return [head('Vocês dois pelas datas', 'O que aproxima, onde atrita e como chegar na outra pessoa.'),
    card(null, h('form', {onsubmit: guard(() => {
      const a = natal(mine.value), b = natal(other.value), sa = base.signs[a.sun.idx], sb = base.signs[b.sun.idx];
      const c = compatibility(a.sun.idx, b.sun.idx, [sa.element, sb.element].sort().join('+'));
      const line = (n, label) => h('p', null, h('b', null, label + ': '), `Sol em ${SIGN_NAMES[n.sun.idx]}, Lua em ${SIGN_NAMES[n.moon.idx]}, Vênus em ${SIGN_NAMES[n.venus.idx]}.`);
      out.replaceChildren(card(`${sa.name} e ${sb.name}`, h('p', null, 'É uma comparação pelos signos. Serve para refletir, não para decidir por vocês.')),
        card('O que aproxima', h('p', null, c.hook)), card('Onde atrita', h('p', null, c.friction)),
        card(`Como chegar em ${sb.name}`, h('p', null, sb.how_to_conquer), h('p', {className: 'muted'}, 'O que afasta: ' + sb.turns_off)),
        card('Posições', line(a, 'Você'), line(b, 'A outra pessoa')));
      out.scrollIntoView({behavior: 'smooth'}); mark('s1-3');
    })}, field('Seu nascimento', mine), who && field('Pessoa salva', who), field('Nascimento da outra pessoa', other), h('button', {className: 'primary'}, 'Comparar'))),
    link('#/eu', 'card', h('p', {className: 'muted'}, 'Para escolher pelo nome, salve a pessoa em Minha conta.')), out];
}

// ---------- Quiz ----------
async function viewQuiz() {
  const [base, stored] = await Promise.all([material('dados-base'), saved('quiz')]);
  const box = h('div'); let answers = {}, step = 0;
  const result = a => {
    const att = base.attachmentStyles[attachment(a)], give = base.loveLanguages[a.give], need = base.loveLanguages[a.need], conflict = base.conflictPatterns[a.conflict], mind = base.mindProfiles[a.mind], recharge = base.rechargeProfiles[a.recharge];
    box.replaceChildren(card(att.name, h('p', {className: 'quote'}, att.hook_stall), h('p', null, 'O medo por trás disso: ' + att.hidden_fear)),
      card('Seu próximo passo', h('p', null, att.adult_move), h('p', {className: 'muted'}, 'Como a outra pessoa lê você: ' + att.partner_reads)),
      card('A linguagem de cada lado', h('p', null, `Você demonstra com ${give.name.toLowerCase()} e precisa receber ${need.name.toLowerCase()}.`), h('p', null, need.blindspot), h('p', {className: 'muted'}, give.translation_tip)),
      card('No conflito', h('p', null, `${conflict.name}. ${conflict.risk}`)),
      card(mind.name, h('p', null, mind.trait), h('p', null, mind.love_need)),
      card('Encontro que combina com você', h('p', null, recharge.date_vibe)),
      h('button', {onclick: () => { answers = {}; step = 0; ask(); }}, 'Responder de novo'));
  };
  const ask = () => {
    const [key, question, source] = QUIZ[step];
    const options = typeof source === 'string' ? Object.entries(base[source]).map(([k, v]) => [k, v.name]) : source;
    box.replaceChildren(h('p', {className: 'muted'}, `Pergunta ${step + 1} de ${QUIZ.length}`), h('div', {className: 'bar'}, h('i', {style: `width:${step / QUIZ.length * 100}%`})), h('h2', null, question),
      h('div', {className: 'options'}, options.map(([value, text]) => h('button', {onclick: guard(async () => {
        answers[key] = value; step++;
        if (step < QUIZ.length) return ask();
        result(answers); await save('quiz', answers); mark('s1-1'); toast('Resultado salvo.');
      })}, text))), step > 0 && h('div', {className: 'row'}, h('button', {onclick: () => { step--; ask(); }}, 'Voltar')));
  };
  stored?.recharge ? result(stored) : ask();
  return [head('Quiz do vínculo', 'Oito perguntas sobre como você se aproxima e se protege.'), box];
}

// ---------- Explorar ----------
async function viewExplore() {
  const lock = n => access.level < n;
  return [head('Explorar', 'Tudo o que você pode abrir, quando quiser.'), h('div', {className: 'tiles'},
    tile('#/quiz', '❖', 'Quiz', 'Como você se apega', false),
    tile('../combinar/', '∞', 'Vocês dois', 'Pelas datas de nascimento', false),
    tile('#/jornada', '➊', 'Jornada', 'Uma etapa por vez', false),
    tile('#/termino', '☍︎', 'Distância e término', lock(2) ? 'Semana 2' : 'Signo por signo', lock(2)),
    tile('#/diario', '✎︎', 'Diário', lock(2) ? 'Semana 2' : '21 dias', lock(2)),
    tile('#/taro', '✶︎', 'Tarô', lock(3) ? 'Semana 3' : 'Três cartas', lock(3)),
    tile('#/sonhos', '☁︎', 'Sonhos', lock(3) ? 'Semana 3' : 'O que significam', lock(3)),
    tile('#/sons', '♪', 'Meditar', lock(3) ? 'Semana 3' : 'Voz e sons', lock(3)),
    tile('#/lua', '☽︎', 'Lua e números', lock(3) ? 'Semana 3' : 'De vocês dois', lock(3)),
    tile('#/almanaque', '✦︎', 'Almanaque 2027', lock(4) ? 'Anual, semana 4' : 'Ano e calendário', lock(4)),
    tile('#/acordo', '♡︎', 'Nosso acordo', 'O combinado a dois', false),
    tile('#/biblioteca', '❐', 'Biblioteca', 'Os volumes para ler', false),
    tile('#/consultor', '✧︎', 'Consultor IA', lock(4) ? 'Anual, semana 4' : 'Pergunte', lock(4)),
    tile('#/eu', '☺︎', 'Minha conta', 'Dados, aviso e sair', false))];
}
async function viewBreakup() {
  const data = await material('termino'), out = h('div');
  const pick = select(data.map((s, i) => [i, s.name]), signoDele ?? Math.max(0, SIGN_NAMES.indexOf(member.sign)), {onchange: () => draw()});
  // Quem só esfriou não terminou: a primeira parte muda com o que ela está vivendo.
  let fim = local.situacao === 'solta';
  const modos = [[false, 'Ele esfriou ou sumiu'], [true, 'A gente terminou']].map(([v, t]) => h('button', {type: 'button', 'aria-pressed': String(v === fim), onclick: e => { fim = v; modos.forEach(m => m.setAttribute('aria-pressed', String(m === e.currentTarget))); draw(); }}, t));
  const draw = () => { const s = data[pick.value], b = s.breakup, [nome, quando, porque, depois] = VAIVEM[pick.value];
    out.replaceChildren(fim ? card(`${s.name}: os primeiros dias`, h('p', null, b.first_7_days)) : card(`${s.name}: ${nome.toLowerCase()}`, h('p', null, h('b', null, 'Quando esfria: '), quando), h('p', null, h('b', null, 'Por quê: '), porque), h('p', null, h('b', null, 'O que costuma vir depois: '), depois), h('p', {className: 'muted'}, 'É tendência do signo, não desculpa.')), card('O que não escrever', h('p', null, b.never_text)), card('Sinais de abertura', h('p', null, b.signs_return), h('p', {className: 'muted'}, 'Porta fechada: ' + b.signs_closed)),
      card('Três mensagens maduras', b.mature_texts.map(t => h('p', null, `“${t}”`))), ...(fim ? [card('Para encerrar bem', h('p', null, b.closure_tip))] : [])); };
  draw();
  return [head('Distância e término', 'Como cada signo costuma reagir e o que dá para escrever. Sem promessa de volta.'), h('div', {className: 'options dupla'}, modos), field(nomeDele ? `Signo de ${nomeDele}` : 'Signo da outra pessoa', pick), out];
}
async function viewDiary() {
  const notes = await api('notes'), list = h('div');
  const next = Math.min(21, Math.max(0, ...notes.items.map(n => n.journey_day || 0)) + 1);
  const day = select(Array.from({length: 21}, (_, i) => [i + 1, `Dia ${i + 1}`]), next, {onchange: () => hint.textContent = perguntaDoDia(Number(day.value))});
  const hint = h('p', {className: 'quote'}, perguntaDoDia(next)), text = h('textarea', {rows: 6, maxLength: 5000, required: true, placeholder: 'Uma frase já vale.'});
  const draw = items => list.replaceChildren(...items.map(n => card(`Dia ${n.journey_day}`, h('p', {className: 'muted'}, n.day.split('-').reverse().join('/')), h('p', null, n.body))));
  draw(notes.items);
  return [head('Diário de 21 dias', 'Só você lê. Para apagar tudo, exclua os dados em Minha conta.'),
    card(null, h('form', {onsubmit: guard(async () => { await api('notes', 'POST', {day: today(), journey_day: Number(day.value), body: text.value}); text.value = ''; draw((await api('notes')).items); mark('s2-2'); toast('Registro salvo.'); })}, field('Dia', day), hint, field('Como foi hoje', text), h('button', {className: 'primary'}, 'Salvar no diário'))), list];
}
async function viewAgreement() {
  const text = h('textarea', {rows: 8, maxLength: 5000, value: (await saved('acordo')) || ''});
  return [head('Nosso acordo', 'Escreva o que vocês combinam: tempo, conversa, limites.'), card(null, h('form', {onsubmit: guard(async () => { await save('acordo', text.value); mark('s2-3'); toast('Acordo salvo.'); })}, field('O combinado', text), h('button', {className: 'primary'}, 'Salvar acordo')))];
}
async function viewTarot() {
  const {tarotArcana: deck} = await material('dados-simbolos');
  const box = h('div');
  const start = () => {
    const order = deck.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    const picks = [], labels = ['Passado', 'Presente', 'Conselho'];
    const slots = labels.map(l => h('div', null, l));
    const reading = h('div');
    const cards = h('div', {className: 'deck'}, order.slice(0, 9).map((idx, i) => h('button', {'aria-label': `Virar carta ${i + 1}`, onclick: e => {
      if (picks.length >= 3) return; e.currentTarget.disabled = true; const c = deck[idx], n = picks.push(c) - 1;
      slots[n].className = 'on'; slots[n].replaceChildren(h('b', null, c.glyph), h('span', null, c.name), h('small', null, labels[n]));
      if (picks.length === 3) { mark('s3-1'); cards.hidden = true; reading.replaceChildren(...[['Passado', 'past'], ['Presente', 'present'], ['Conselho', 'advice']].map(([t, k], i) => card(`${t}: ${picks[i].name}`, h('p', null, picks[i][k]), calmaDaCarta(picks[i]) && h('p', {className: 'muted'}, calmaDaCarta(picks[i])))), h('button', {onclick: start}, 'Tirar de novo')); }
    }}, '✦')));
    box.replaceChildren(h('div', {className: 'tarot'}, slots), cards, reading);
  };
  start();
  return [head('Tarô afetivo', 'Pense na sua pergunta e escolha três cartas.'), box];
}
async function viewDreams() {
  const {dreamSymbols} = await material('dados-simbolos'), out = h('div');
  const input = h('input', {required: true, placeholder: 'mar, casa, viagem…', maxLength: 300});
  return [head('Sonhos', 'Escreva o que apareceu no sonho.'), card(null, h('form', {onsubmit: guard(() => {
    mark('s3-2'); const text = input.value.toLowerCase(), hits = dreamSymbols.filter(s => s.keys.some(k => text.includes(k))).slice(0, 4);
    out.replaceChildren(...(hits.length ? hits.map(s => card(s.title, h('p', null, s.meaning), h('p', {className: 'muted'}, s.lunar_advice))) : [card('Sem símbolo conhecido', h('p', null, 'Observe o que sentiu no sonho: alívio, pressa ou insegurança. Ou abra a lista e toque no mais parecido.'))]));
  })}, field('Meu sonho', input), simbolos(dreamSymbols, input, h), h('button', {className: 'primary'}, 'Ver significado'))), out];
}
let audio = null, speech = 0;
function stopAudio() { audio?.close(); audio = null; speech++; window.speechSynthesis?.cancel(); }
// Lê linha por linha, com pausa para respirar. A voz é a do próprio aparelho.
function narrate(lines, show) {
  stopAudio(); const mine = speech, synth = window.speechSynthesis; let i = 0;
  const voice = synth?.getVoices().find(v => v.lang.replace('_', '-') === 'pt-BR');
  const step = () => {
    if (mine !== speech) return;
    if (i >= lines.length) return show(-1);
    show(i); const line = lines[i++], next = () => setTimeout(step, 4500);
    if (!synth) return setTimeout(step, 7000);
    const u = new SpeechSynthesisUtterance(line); u.lang = 'pt-BR'; u.rate = .85; if (voice) u.voice = voice; u.onend = next; u.onerror = e => { if (e.error !== 'canceled' && e.error !== 'interrupted') next(); }; synth.speak(u);
  };
  step();
}
async function viewSounds() {
  const meditations = await material('meditacoes'); // o servidor confirma que a semana 3 está liberada
  const guided = meditations.map(m => { const lines = m.lines.map(l => h('p', {className: 'muted'}, l)); return card(m.title, h('p', {className: 'tag'}, `Cerca de ${m.minutes} minutos`), h('div', {className: 'row'}, h('button', {className: 'primary', onclick: () => narrate(m.lines, at => lines.forEach((el, i) => el.className = i === at ? 'quote' : 'muted'))}, 'Começar'), h('button', {onclick: stopAudio}, 'Parar')), h('details', null, h('summary', null, 'Ler o texto'), lines)); });
  const play = mode => {
    stopAudio(); audio = new AudioContext(); const gain = audio.createGain(); gain.gain.value = .09; gain.connect(audio.destination);
    if (mode === 'chuva') {
      const buf = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 2.5; }
      const src = audio.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain); gain.gain.value = .5; src.start();
    } else { const osc = audio.createOscillator(); osc.frequency.value = Number(mode); osc.connect(gain); osc.start(); }
  };
  return [head('Sons e meditações', 'Para ouvir de olhos fechados, ou de fundo enquanto escreve.'), h('h2', null, 'Meditações guiadas'), guided, h('h2', null, 'Sons de fundo'), h('div', {className: 'options'}, [['chuva', 'Chuva'], ['432', 'Tom de 432 Hz'], ['528', 'Tom de 528 Hz']].map(([m, t]) => h('button', {onclick: e => { document.querySelectorAll('.options button').forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); play(m); }}, t))), h('div', {className: 'row'}, h('button', {onclick: () => { stopAudio(); document.querySelectorAll('.options button').forEach(b => b.setAttribute('aria-pressed', 'false')); }}, 'Parar'))];
}
async function viewMoon() {
  const [sym, base, stored] = await Promise.all([material('dados-simbolos'), material('dados-base'), saved('mapa')]);
  const year = access.level >= 4 ? await material('dados-ano') : null;
  const a = h('input', {type: 'date', required: true, value: stored?.date || ''}), b = h('input', {type: 'date', value: local.dataDele || ''}), out = h('div');
  const person = (date, who) => {
    const m = moonNow(new Date(date + 'T15:00:00Z')), phase = base.moonPhases.find(p => m.angle >= p.range[0] && m.angle < p.range[1]) || base.moonPhases[0];
    const n = lifePath(date), num = sym.numerologyLifePath[n], [y, mo, d] = date.split('-').map(Number), animal = sym.chineseZodiac[((y - 1900) % 12 + 12) % 12];
    let py = d + mo + 11; while (py > 9) py = String(py).split('').reduce((x, z) => x + Number(z), 0);
    return [h('h2', null, who), card(`Nasceu na ${m.name.toLowerCase()}`, h('div', {svg: moonSvg(m.angle, 84)}), h('p', null, phase.desc)),
      card(`Caminho de vida ${n}: ${num.title}`, h('p', null, num.essence)), card(`${animal.animal} no horóscopo chinês`, h('p', null, animal.love)),
      year ? card(`Ano pessoal ${py} em 2027`, h('p', null, year.personalYear2027[py])) : null].filter(Boolean);
  };
  return [head('Lua e números', 'A lua em que cada um nasceu, o caminho de vida e o horóscopo chinês.'), card(null, h('form', {onsubmit: guard(() => { mark('s3-3'); out.replaceChildren(...person(a.value, 'Você'), ...(b.value ? person(b.value, 'A outra pessoa') : [])); })}, field('Seu nascimento', a), field('Nascimento da outra pessoa (opcional)', b), h('button', {className: 'primary'}, 'Ver'))), out];
}
async function viewAlmanac() {
  const [data, notes, year] = await Promise.all([material('almanaque'), api('lunar'), material('dados-ano')]);
  const out = h('div'), pick = select(data.signs.map((s, i) => [i, s.name]), Math.max(0, SIGN_NAMES.indexOf(member.sign)), {onchange: () => draw()});
  const draw = () => { const s = data.signs[pick.value]; out.replaceChildren(card(`${s.name} em 2027`, h('p', {className: 'quote'}, s.forecast.theme), s.forecast.months.map(m => h('p', null, m)))); };
  draw();
  let month = 1, chosen = '2027-01-01';
  const grid = h('div', {className: 'calendar'}), label = h('h3'), date = h('input', {type: 'date', min: '2027-01-01', max: '2027-12-31', value: chosen, required: true, onchange: e => { chosen = e.target.value; if (chosen.startsWith('2027-')) { month = Number(chosen.slice(5, 7)); calendar(); } }});
  const calendar = () => {
    label.textContent = new Intl.DateTimeFormat('pt-BR', {month: 'long', year: 'numeric', timeZone: 'UTC'}).format(Date.UTC(2027, month - 1, 1));
    const first = new Date(Date.UTC(2027, month - 1, 1)).getUTCDay(), days = new Date(Date.UTC(2027, month, 0)).getUTCDate();
    grid.replaceChildren(...['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => h('span', null, d)), ...Array.from({length: first}, () => h('span')), ...Array.from({length: days}, (_, i) => {
      const iso = `2027-${String(month).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`, m = moonNow(new Date(iso + 'T15:00:00Z'));
      return h('button', {type: 'button', 'aria-pressed': String(iso === chosen), 'aria-label': `${i + 1}, ${m.name}`, onclick: () => { chosen = iso; date.value = iso; calendar(); }}, String(i + 1), h('span', {svg: moonSvg(m.angle, 22)}));
    }));
  };
  calendar();
  const text = h('textarea', {rows: 4, maxLength: 5000, required: true}), list = h('div');
  const drawNotes = items => list.replaceChildren(...items.map(n => card(n.day.split('-').reverse().join('/'), h('p', null, n.body))));
  drawNotes(notes.items);
  const move = step => { month = (month - 1 + step + 12) % 12 + 1; calendar(); };
  return [head('Almanaque 2027', 'A previsão do seu signo e a lua dia a dia.'), field('Signo', pick), out,
    card(null, label, grid, h('div', {className: 'row'}, h('button', {onclick: () => move(-1)}, 'Mês anterior'), h('button', {onclick: () => move(1)}, 'Próximo mês')),
      h('form', {onsubmit: guard(async () => { await api('lunar', 'POST', {day: date.value, body: text.value}); text.value = ''; drawNotes((await api('lunar')).items); mark('s4-2'); toast('Intenção salva.'); })}, field('Data', date), field('Sua intenção para esse dia', text), h('button', {className: 'primary'}, 'Salvar intenção'))), list,
    card('Mercúrio retrógrado', year.mercuryRetro2027.map(m => h('p', null, h('b', null, m.dates + '. '), m.tip))),
    card('Eclipses', year.eclipses2027.map(e => h('p', null, h('b', null, `${e.date}: ${e.title}. `), e.tip)))];
}
async function viewLibrary() {
  const volumes = [['compat-pages', 'Compatibilidade dos 12 signos', 1], ['termino-pages', 'Distância e término', 2], ['almanaque-pages', 'Almanaque 2027 e diário lunar', 4]];
  const out = h('div');
  const read = async key => {
    const pages = await material(key), pagina = nome => pages.findIndex(p => p[0].includes(nome + ' •'));
    let at = Number(localStorage.getItem('va_pagina_' + key)) || 0;
    // Direto ao signo dela e ao dele, sem virar página por página.
    const ir = nome => { at = pagina(nome); draw(); };
    const meu = member.sign, seu = signoDele != null ? SIGN_NAMES[signoDele] : null;
    const indice = pagina(SIGN_NAMES[0]) < 0 ? null : h('div', {className: 'row indice'}, meu && h('button', {type: 'button', onclick: () => ir(meu)}, `${meu} (você)`), seu && seu !== meu && h('button', {type: 'button', onclick: () => ir(seu)}, `${seu} (${nomeDele || 'ele'})`),
      select([['', 'Ir para um signo'], ...SIGN_NAMES.map(s => [s, s])], '', {'aria-label': 'Ir para um signo', onchange: e => { if (e.target.value) ir(e.target.value); e.target.value = ''; }}));
    const draw = () => { at = Math.min(Math.max(at, 0), pages.length - 1); localStorage.setItem('va_pagina_' + key, at);
      out.replaceChildren(...(indice ? [indice] : []), card(null, h('p', {className: 'tag'}, `Página ${at + 1} de ${pages.length}`), pages[at].map(line => h('p', null, line))), h('div', {className: 'row'}, h('button', {disabled: at === 0, onclick: () => { at--; draw(); }}, 'Anterior'), h('button', {className: 'primary', disabled: at === pages.length - 1, onclick: () => { at++; draw(); }}, 'Próxima'))); out.scrollIntoView(); };
    draw();
  };
  return [head('Biblioteca', 'Leia aqui mesmo. A página em que parou fica marcada neste aparelho.'), ...volumes.map(([key, title, week]) => access.level >= week ? card(title, h('button', {onclick: guard(() => read(key))}, 'Ler')) : h('article', {className: 'card locked'}, h('h3', null, title), h('p', {className: 'muted'}, access.plan === 'entrada' && week > 3 ? 'Faz parte do plano anual.' : `Abre na semana ${week}.`))), out];
}
async function viewAdvisor() {
  if (access.level < 4) return [head('Consultor'), lockCard(4)];
  const log = h('div', {className: 'chat', 'aria-live': 'polite'}), text = h('textarea', {rows: 3, maxLength: 1200, required: true});
  const send = h('button', {className: 'primary'}, 'Perguntar'), folha = h('form', {onsubmit: guard(() => perguntar())}, field('Sua pergunta', text), send);
  const ideas = h('div', {className: 'row'}, ['Por que eu me afasto quando fica sério?', 'Como puxar essa conversa sem cobrar?', 'O que o meu mapa diz sobre ciúme?'].map(q => h('button', {type: 'button', onclick: guard(() => { text.value = q; return perguntar(); })}, q)));
  const perguntar = async () => {
    const q = text.value.trim(); if (!q || send.disabled) return; send.disabled = true; log.append(h('p', {className: 'me'}, q));
    const espera = h('p', {className: 'muted'}, 'Pensando na sua pergunta…'); log.append(espera);
    try { const r = await api('chat', 'POST', {message: q}); log.append(h('p', null, r.reply)); mark('s4-3'); text.value = ''; toast(r.remaining === 1 ? 'Resta 1 pergunta hoje.' : `Restam ${r.remaining} perguntas hoje.`); } finally { espera.remove(); send.disabled = false; }
  };
  return [head('Consultor', 'Pergunte sobre vocês dois ou sobre você. Até 15 perguntas por dia.'), h('p', {className: 'muted'}, 'São respostas de inteligência artificial para refletir. Não substituem terapia nem decidem por você.'), h('p', null, 'Toque em uma destas ou escreva a sua:'), ideas, log, card(null, folha)];
}

// ---------- Eu ----------
const keyBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function reminderCard() {
  const state = await api('push'), supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (!state.publicKey) return card('Aviso diário', h('p', {className: 'muted'}, 'Os avisos ainda não estão disponíveis.'));
  if (!supported) return card('Aviso diário', h('p', {className: 'muted'}, 'Este navegador não recebe avisos. No iPhone, adicione o app à Tela de Início e abra por lá.'));
  const hour = select(Array.from({length: 17}, (_, i) => [String(i + 6).padStart(2, '0'), `${i + 6}h`]), state.hour || '08');
  const status = h('p', {className: 'muted'}, state.hour ? `Ativo, às ${Number(state.hour)}h.` : 'Um lembrete por dia, no horário que você escolher.');
  return card('Aviso diário', status, ...field('Horário de Brasília', hour), h('div', {className: 'row'},
    h('button', {className: 'primary', onclick: guard(async () => {
      if (await Notification.requestPermission() !== 'granted') throw new Error('Os avisos estão bloqueados nas configurações do navegador.');
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.getSubscription() || await registration.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: keyBytes(state.publicKey)});
      await api('push', 'PUT', {endpoint: sub.endpoint, hour: hour.value}); status.textContent = `Ativo, às ${Number(hour.value)}h.`; toast('Aviso ativado.');
    })}, 'Ativar aviso'),
    h('button', {onclick: guard(async () => { await api('push', 'DELETE'); status.textContent = 'Desativado.'; toast('Aviso desativado.'); })}, 'Desativar')));
}
async function viewMe() {
  const name = h('input', {required: true, minLength: 2, maxLength: 80, value: member.name || ''});
  const sign = select([['', 'Selecione'], ...SIGN_NAMES.map(s => [s, s])], member.sign || '', {required: true});
  const list = h('div');
  const person = h('input', {required: true, minLength: 2, maxLength: 80}), rel = select([['par', 'Par'], ['amigo', 'Amizade']]), date = h('input', {type: 'date', max: today()}), time = h('input', {type: 'time'}), city = h('input', {maxLength: 120});
  const load = async () => { const d = await api('profiles'); list.replaceChildren(...d.items.map(p => card(p.name, h('p', {className: 'muted'}, `${p.relationship === 'par' ? 'Par' : 'Amizade'}${p.birth_date ? ' · ' + p.birth_date.split('-').reverse().join('/') : ''}`), h('button', {'aria-label': `Excluir ${p.name}`, onclick: guard(async () => { if (!confirm(`Excluir os dados de ${p.name}?`)) return; await api('profiles', 'DELETE', {id: p.id}); await load(); toast('Pessoa excluída.'); })}, 'Excluir')))); };
  await load();
  const reminder = await reminderCard();
  return [head('Minha conta', access.plan === 'entrada' ? 'Plano: trilha.' : access.plan === 'clube' ? 'Plano: anual.' : ''),
    card('Meus dados', h('form', {onsubmit: guard(async () => { await api('member', 'PATCH', {name: name.value, sign: sign.value}); member.name = name.value.trim(); member.sign = sign.value; toast('Dados salvos.'); })}, field('Nome', name), field('Meu signo', sign), h('button', {className: 'primary'}, 'Salvar dados'))),
    reminder,
    access.plan === 'clube' ? card('Renovação', h('p', null, 'O plano anual renova depois de 12 meses. Você pode cancelar quando quiser e continua com acesso até o fim do período pago.'), link('../garantia/#cancelar', 'button', 'Como cancelar')) : null,
    h('h2', null, 'Pessoas'), list,
    card('Adicionar pessoa', h('form', {onsubmit: guard(async e => { await api('profiles', 'POST', {name: person.value, relationship: rel.value, birth_date: date.value, birth_time: time.value, birth_city: city.value}); e.target.reset(); await load(); toast('Pessoa salva.'); })}, field('Nome', person), field('Vínculo', rel), field('Nascimento (opcional)', date), field('Hora (opcional)', time), field('Cidade (opcional)', city), h('button', {className: 'primary'}, 'Salvar pessoa'))),
    h('div', {className: 'row'}, h('button', {onclick: guard(async () => { await api('session', 'DELETE'); clearDraft(); localStorage.removeItem('va_outro_signo'); localStorage.removeItem('va_bemvindo'); location.href = '/membros/'; })}, 'Sair'),
      h('button', {className: 'danger', onclick: guard(async () => { if (prompt('Digite EXCLUIR para apagar sua conta e todos os dados.') !== 'EXCLUIR') return; await api('member', 'DELETE', {confirm: 'EXCLUIR'}); clearDraft(); localStorage.removeItem('va_outro_signo'); localStorage.removeItem('va_bemvindo'); location.href = '/membros/'; })}, 'Excluir conta e dados'))];
}

// ---------- rotas ----------
const ROUTES = {boasvindas: [viewWelcome, 1], jornada: [viewJourney, 1], mapa: [viewMap, 1], sinastria: [viewSynastry, 1], quiz: [viewQuiz, 1], explorar: [viewExplore, 1], acordo: [viewAgreement, 1], biblioteca: [viewLibrary, 1], termino: [viewBreakup, 2], diario: [viewDiary, 2], taro: [viewTarot, 3], sonhos: [viewDreams, 3], sons: [viewSounds, 3], lua: [viewMoon, 3], almanaque: [viewAlmanac, 4], consultor: [viewAdvisor, 1], eu: [viewMe, 0]};
const trail = makeTrail({api, material, saved, save, h, toast, today, club: CLUB_URL, dele: {data: local.dataDele || '', signo: signoDele, nome: nomeDele}, member: () => member, access: () => access});
// Quem usa uma ferramenta por fora da trilha também avança nela.
const mark = id => { if (access.level >= Number(id[1])) api('progress', 'PUT', {item: id, done: true}).catch(() => {}); };
let turn = 0;
async function route() {
  if (!member) return;
  const [path, arg] = location.hash.replace('#/', '').split('/');
  const step = path === 'etapa' ? STAGES.find(s => s.id === arg) : null;
  let name = step ? 'etapa' : ROUTES[path] ? path : 'hoje';
  const mine = ++turn;
  // A casa é a área nova; aqui ficam só a jornada e as ferramentas.
  if (name === 'hoje') return location.replace('../experiencia/');
  if (name === 'jornada' && access.level > 0 && !draft() && !localStorage.getItem('va_bemvindo')) {
    const done = await api('progress').then(r => r.items).catch(() => null);
    if (done && !done.length) name = 'boasvindas';
    if (mine !== turn) return;
  }
  const [view, week] = step ? [null, step.week] : ROUTES[name], alone = !!step || name === 'boasvindas';
  stopAudio();
  document.body.classList.toggle('focus', alone);
  $('#menu').hidden = alone;
  const wait = setTimeout(() => { if (mine === turn) $('#view').replaceChildren(h('div', {className: 'loading', role: 'status'}, 'Abrindo…')); }, 150);
  let nodes;
  try {
    if (access.level === 0 && week > 0) nodes = [head('Acesso inativo', 'Não encontramos uma compra ativa neste e-mail.'), link('mailto:vinculoastralsuporte@gmail.com', 'button primary', 'Falar com o suporte')];
    else if (week > access.level) nodes = [head('Ainda não liberado'), lockCard(week)];
    else if (step) {
      const done = new Set((await api('progress')).items);
      nodes = [await trail.run(step.id, done)];
    } else {
      nodes = await view();
    }
  } catch (error) {
    if (error.status === 401) { clearTimeout(wait); return showLogin('Sua sessão terminou. Peça um novo link.'); }
    nodes = [head('Não carregou', error.message), h('button', {className: 'primary', onclick: route}, 'Tentar de novo')];
  }
  clearTimeout(wait);
  if (mine !== turn) return;
  $('#view').replaceChildren(...nodes.flat(Infinity).filter(Boolean));
  window.scrollTo(0, 0);
  const title = $('#view h1'); if (title) { title.tabIndex = -1; title.focus({preventScroll: true}); }
}
function showLogin(message = '') { member = null; cache.clear(); $('#login').hidden = false; $('#app').hidden = true; $('#menu').hidden = true; $('#login-message').textContent = message; }

$('#login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const button = e.target.querySelector('button'); button.disabled = true;
  try { await api('member-login', 'POST', {email: $('#email').value}); $('#sent-to').textContent = $('#email').value; $('#login-ask').hidden = true; $('#login-sent').hidden = false; $('#login-message').textContent = ''; }
  catch (error) { $('#login-message').textContent = error.message; }
  finally { button.disabled = false; }
});
$('#login-again').addEventListener('click', () => { $('#login-sent').hidden = true; $('#login-ask').hidden = false; });
window.addEventListener('hashchange', route);

let notice = '';
const token = new URLSearchParams(location.hash.slice(1)).get('acesso');
if (token) {
  history.replaceState(null, '', location.pathname);
  try { await api('session', 'POST', {token}); } catch (error) { notice = error.message; }
}
try {
  const session = await api('session');
  member = session.member; access = session.access;
  member.name ||= local.nome || '';
  if (!member.sign && local.data) member.sign = SIGN_NAMES[natal(local.data, '12:00').sun.idx];
  $('#app').hidden = false; $('#menu').hidden = false;
  await route();
} catch { showLogin(notice); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/membros/service-worker.js').catch(() => {});
