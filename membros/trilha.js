// A trilha guiada: uma pergunta por tela, depois o que a etapa descobriu, depois a ponte para a próxima.
import {SIGN_NAMES, natal, moonNow, moonSvg, compatibility} from './astro.js';
import {ANUAL} from '../experiencia/base.js';
import {STAGES, weeksOf, nextStage, unlockDate} from './etapas.js';
import {VAIVEM} from '../combinar/vaivem.js';

export const QUIZ = [
  ['situation', 'O que mais parece com o que você está vivendo?', [['esfriou', 'Esfriou do nada depois da intimidade'], ['nao_pronto', 'Disse que não está pronto agora'], ['vai_volta', 'Some e volta'], ['wpp_frio', 'Ótimo pessoalmente, frio nas mensagens']]],
  ['reply', 'Quando a resposta demora, o que você faz?', [['ansioso', 'Fico em alerta e releio a conversa'], ['seguro', 'Sigo o meu dia'], ['evitativo', 'Me fecho e também demoro'], ['misto', 'Quero cobrar, mas finjo que não ligo']]],
  ['close', 'Quando a relação fica mais séria…', [['seguro', 'Aproximo com calma e converso'], ['ansioso', 'Quero definir logo'], ['evitativo', 'Sinto vontade de espaço'], ['misto', 'Quero mergulhar e fugir ao mesmo tempo']]],
  ['give', 'Como você costuma demonstrar carinho?', 'loveLanguages'],
  ['need', 'E o que você mais precisa receber?', 'loveLanguages'],
  ['conflict', 'Numa discussão, você tende a…', 'conflictPatterns'],
  ['mind', 'Sua cabeça funciona mais como…', 'mindProfiles'],
  ['recharge', 'Onde você recarrega?', 'rechargeProfiles']
];
export function attachment(a) {
  if (a.reply === 'misto' || a.close === 'misto' || (a.reply === 'ansioso' && a.close === 'evitativo') || (a.reply === 'evitativo' && a.close === 'ansioso')) return 'ansioso_evitativo';
  return [a.reply, a.close].includes('ansioso') ? 'ansioso' : [a.reply, a.close].includes('evitativo') ? 'evitativo' : 'seguro';
}
export function lifePath(date) { let n = date.replaceAll('-', '').split('').reduce((a, b) => a + Number(b), 0); while (n > 9 && ![11, 22, 33].includes(n)) n = String(n).split('').reduce((a, b) => a + Number(b), 0); return n; }
export const phaseOf = (base, angle) => base.moonPhases.find(p => angle >= p.range[0] && angle < p.range[1]) || base.moonPhases[0];

// As quatro cartas que assustam pelo nome. Uma linha basta para ela não ler como aviso ruim.
const ASSUSTA = {'A Morte': 'Esta carta não fala de morte. Fala de um fim que abre espaço.', 'O Diabo': 'Esta carta não é maldição. Fala de um hábito difícil de largar.', 'A Torre': 'Esta carta não é desastre. Fala de uma verdade que aparece de uma vez.', 'O Enforcado': 'Esta carta não é castigo. Fala de uma pausa para ver por outro lado.'};
// A mesma pergunta na etapa e na tela do diário.
export const perguntaDoDia = dia => dia <= 5 ? 'O que te fez pensar nele hoje?' : dia <= 10 ? 'Como foram o seu sono, a comida e o movimento?' : dia <= 15 ? 'O que foi bom e o que você não aceita repetir?' : 'Qual é o próximo passo, sem pressa?';
export const calmaDaCarta = carta => ASSUSTA[carta.name] || '';
// Os símbolos que o site conhece, para tocar em vez de adivinhar a palavra.
export function simbolos(lista, campo, h) {
  const junta = s => { const palavra = s.title.split(/[,/(]| ou | e /)[0].replace('Sonhar com ', '').trim().toLowerCase(), chave = s.keys.some(k => palavra.includes(k)) ? palavra : s.keys[0]; return () => { if (!campo.value.toLowerCase().includes(chave)) campo.value = campo.value.trim() ? `${campo.value.trim()}, ${chave}` : chave; caixa.open = false; }; };
  // Escolheu, a lista fecha e o botão de ver o significado volta para perto.
  const caixa = h('details', {className: 'simbolos'}, h('summary', null, 'Escolher da lista'), h('div', {className: 'row'}, lista.map(s => h('button', {type: 'button', onclick: junta(s)}, s.title.replace('Sonhar com ', '')))));
  return caixa;
}

const DRAFT = 'va_passo';
export const draft = () => { try { return JSON.parse(localStorage.getItem(DRAFT)); } catch { return null; } };
export const clearDraft = () => localStorage.removeItem(DRAFT);

export function makeTrail(ctx) {
  const {api, material, saved, save, h, toast, member, access, today, club, dele = {}} = ctx;

  const p = (text, cls) => h('p', cls ? {className: cls} : null, text);
  const calma = carta => calmaDaCarta(carta) && p(calmaDaCarta(carta), 'muted');
  const block = (title, ...kids) => h('article', {className: 'card'}, title && h('h3', null, title), ...kids);

  // ---- tipos de tela ----
  const choice = (key, title, options, help) => ({type: 'choice', key, title, options, help});
  const form = (title, fields, submit, extra = {}) => ({type: 'form', title, fields, submit, ...extra});
  const show = (kicker, title, body, extra = {}) => ({type: 'show', kicker, title, body, ...extra});

  // ---- etapas ----
  const builders = {
    async 's1-1'() {
      const base = await material('dados-base');
      const questions = QUIZ.map(([key, title, source]) => choice(key, title, typeof source === 'string' ? Object.entries(base[source]).map(([k, v]) => [k, v.name]) : source));
      return {screens: d => {
        if (!QUIZ.every(([key]) => d[key])) return questions;
        const att = base.attachmentStyles[attachment(d)], give = base.loveLanguages[d.give], need = base.loveLanguages[d.need], conflict = base.conflictPatterns[d.conflict];
        const situation = QUIZ[0][2].find(([v]) => v === d.situation)[1];
        return [...questions,
          show('O que descobrimos', att.name, [p(`Você contou: “${situation.toLowerCase()}”.`, 'muted'), p(att.hook_stall, 'quote'), p('O medo por trás disso: ' + att.hidden_fear)]),
          show('O que você dá e o que precisa', d.give === d.need ? `${give.name}, para dar e receber` : `${give.name} por fora, ${need.name.toLowerCase()} por dentro`, [p(need.blindspot), p(give.translation_tip, 'muted'), block('No conflito', p(`${conflict.name}. ${conflict.risk}`))]),
          show('O que fazer com isso', 'Seu próximo passo', [p(att.adult_move, 'quote'), p('Como a outra pessoa costuma ler você: ' + att.partner_reads, 'muted')])];
      }, finish: d => save('quiz', Object.fromEntries(QUIZ.map(([k]) => [k, d[k]])))};
    },

    async 's1-2'() {
      const [base, stored] = await Promise.all([material('dados-base'), saved('mapa')]);
      const seed = stored?.date ? {name: member().name, date: stored.date, time: stored.time || '', city: stored.city ?? 0, known: true} : {name: member().name || '', city: 0};
      const input = (props, value) => { const el = h('input', props); el.value = value || ''; return el; };
      const questions = [
        form('Como quer ser chamada ou chamado?', d => [input({name: 'name', required: true, minLength: 2, maxLength: 80, autocomplete: 'given-name'}, d.name)], (d, f) => { d.name = f.get('name').trim(); }),
        form('Quando você nasceu?', d => [input({name: 'date', type: 'date', required: true, max: today()}, d.date)], (d, f) => { d.date = f.get('date'); }),
        form('A que horas?', d => [input({name: 'time', type: 'time'}, d.time)], (d, f) => { d.time = f.get('time'); }, {help: 'A hora define o ascendente. Se não souber, deixe em branco e siga.'}),
        form('Qual capital fica mais perto de onde você nasceu?', d => { const s = h('select', {name: 'city'}, base.capitals.map((c, i) => h('option', {value: i}, c.name))); s.value = d.city; return [s]; },
          async (d, f) => {
            d.city = Number(f.get('city'));
            const sign = SIGN_NAMES[natal(d.date, d.time, base.capitals[d.city]).sun.idx];
            await api('member', 'PATCH', {name: d.name, sign}); await save('mapa', {date: d.date, time: d.time, city: d.city, sun: sign});
            member().name = d.name; member().sign = sign; d.known = true;
          }, {button: 'Calcular o meu céu'})
      ];
      return {seed, screens: d => {
        if (!d.known) return questions;
        const n = natal(d.date, d.time, base.capitals[d.city]);
        const sun = base.signs[n.sun.idx], venus = base.signs[n.venus.idx], mars = base.signs[n.mars.idx], asc = n.asc && base.ascendantProfiles[n.asc.idx];
        return [
          show('Seu Sol', `Sol em ${sun.name}`, [p(sun.love_essence, 'quote'), h('button', {type: 'button', className: 'link', onclick: () => ctx.redo({name: d.name, date: d.date, time: d.time, city: d.city})}, 'Meus dados estão errados')]),
          show('Como você se aproxima', `Vênus em ${venus.name}`, [p(venus.venus_style)]),
          show('Como você age e reage', `Marte em ${mars.name}`, [p(mars.mars_style)]),
          asc ? show('Como te veem de primeira', `Ascendente em ${asc.name}`, [p(asc.first_impression), p(asc.relational_mask), p(asc.alignment_key, 'muted')])
              : show('Como te veem de primeira', 'O ascendente ficou de fora', [p('Sem a hora de nascimento não dá para calcular. Se descobrir depois, refaça em Mapa.')]),
          show('O padrão para observar', 'O que costuma se repetir', [p(sun.shadow_pattern, 'quote')])];
      }};
    },

    async 's1-3'() {
      const [base, stored] = await Promise.all([material('dados-base'), saved('mapa')]);
      // O que ela já contou dele na entrada ou em "Vocês dois" vale aqui.
      const sabe = dele.signo != null && {how: dele.data ? 'date' : 'sign', other: dele.data || '', otherSign: dele.signo, sei: true};
      return {seed: {mine: stored?.date || '', ...sabe}, screens: d => {
        const list = d.sei ? [] : [choice('how', 'Você sabe quando a outra pessoa nasceu?', [['date', 'Sei a data'], ['sign', 'Sei só o signo']])];
        if (!d.mine) list.push(form('Primeiro, quando você nasceu?', () => [h('input', {name: 'mine', type: 'date', required: true, max: today()})], (x, f) => { x.mine = f.get('mine'); }));
        if (!d.sei && d.how === 'date') list.push(form('Quando a outra pessoa nasceu?', () => [h('input', {name: 'other', type: 'date', required: true, max: today(), value: d.other || ''})], (x, f) => { x.other = f.get('other'); x.otherSign = natal(x.other).sun.idx; }, {button: 'Comparar'}));
        if (!d.sei && d.how === 'sign') list.push(choice('otherSign', 'Qual é o signo da outra pessoa?', SIGN_NAMES.map((s, i) => [i, s])));
        if (!d.mine || d.otherSign === undefined) return list;
        const a = natal(d.mine).sun.idx, sa = base.signs[a], sb = base.signs[d.otherSign];
        const c = compatibility(a, Number(d.otherSign), [sa.element, sb.element].sort().join('+'));
        return [...list,
          show('Vocês dois', `${sa.name} e ${sb.name}`, [p('Agora em três telas: o que aproxima, onde atrita e como chegar nele.'), p('É uma comparação pelos signos. Serve para refletir, não para decidir por vocês.', 'muted'),
            d.sei && h('button', {type: 'button', className: 'link', onclick: () => ctx.redo({mine: d.mine})}, `Não é ${sb.name}? Mudar`)]),
          show('Vocês dois', 'O que aproxima', [p(c.hook, 'quote')]),
          show('Vocês dois', 'Onde costuma atritar', [p(c.friction, 'quote')]),
          show('Vocês dois', `Como chegar em ${dele.nome && d.sei ? dele.nome : sb.name}`, [p(sb.how_to_conquer), p('O que afasta: ' + sb.turns_off, 'muted')])];
      }, finish: d => localStorage.setItem('va_outro_signo', d.otherSign)};
    },

    async 's2-1'() {
      const data = await material('termino');
      const known = localStorage.getItem('va_outro_signo');
      const jaSei = dele.signo ?? (known === null ? undefined : Number(known));
      return {seed: {sign: jaSei, sei: jaSei !== undefined}, screens: d => {
        const list = [choice('state', 'Como está entre vocês agora?', [['fim', 'Terminamos'], ['longe', 'Nos afastamos, sem conversa clara'], ['junto', 'Estamos juntos, mas há distância']]),
          !d.sei && choice('sign', 'Qual é o signo da outra pessoa?', data.map((s, i) => [i, s.name]))].filter(Boolean);
        if (!d.state || d.sign === undefined) return list;
        const s = data[d.sign], b = s.breakup, [nome, quando, porque, depois] = VAIVEM[d.sign];
        const mudar = d.sei && h('button', {type: 'button', className: 'link', onclick: () => ctx.redo({state: d.state})}, `Não é ${s.name}? Mudar o signo`);
        return [...list,
          d.state === 'fim' ? show(`${s.name} depois do término`, 'Os primeiros dias', [p(b.first_7_days, 'quote'), mudar])
            : show(`${s.name} quando esfria`, nome, [p(quando, 'quote'), p('Por quê: ' + porque), p('O que costuma vir depois: ' + depois), p('É tendência do signo, não desculpa. Conta mais o que ele faz.', 'muted'), mudar]),
          show('Antes de pegar o celular', 'O que não escrever', [p(b.never_text, 'quote')]),
          show('Leia os dois lados', 'Sinais de porta aberta e fechada', [block('Aberta', p(b.signs_return)), block('Fechada', p(b.signs_closed))]),
          show('Se for escrever', 'Três mensagens maduras', [b.mature_texts.map(t => block(null, p(`“${t}”`))), p('Escrever não garante resposta nem volta.', 'muted')])];
      }};
    },

    async 's2-3'() {
      const [base, stored, quiz] = await Promise.all([material('dados-base'), saved('acordo'), saved('quiz')]);
      const need = quiz?.need && base.loveLanguages[quiz.need].name.toLowerCase();
      const area = (name, value, placeholder) => { const t = h('textarea', {name, rows: 4, maxLength: 1500, required: true, placeholder}); t.value = value || ''; return t; };
      const ask = (key, title, placeholder) => form(title, d => [area(key, d[key], placeholder)], (d, f) => { d[key] = f.get(key).trim(); });
      return {seed: stored ? {full: stored} : {}, screens: d => {
        const questions = stored
          ? [form('Este é o seu combinado. Quer ajustar?', x => [area('full', x.full)], (x, f) => { x.full = f.get('full').trim(); }, {button: 'Guardar'})]
          : [ask('tempo', 'Quanto tempo juntos te faz bem?', 'Ex.: dois encontros por semana'), ask('conversa', 'Como você quer conversar quando algo incomodar?', 'Ex.: no mesmo dia, sem sumir'), ask('limite', 'O que você não aceita mais?', 'Ex.: ficar dias sem resposta')];
        const text = stored ? d.full : d.limite && `Tempo: ${d.tempo}\nConversa: ${d.conversa}\nLimite: ${d.limite}`;
        const ready = stored ? d.checked : d.limite;
        if (stored) questions[0].submit = (x, f) => { x.full = f.get('full').trim(); x.checked = true; };
        if (!ready) return questions;
        return [...questions, show('O que você definiu', 'O seu combinado', [block(null, h('p', {className: 'pre'}, text)), need && p(`No quiz você disse que precisa receber ${need}. Veja se o combinado protege isso.`, 'muted')])];
      }, finish: d => save('acordo', stored ? d.full : `Tempo: ${d.tempo}\nConversa: ${d.conversa}\nLimite: ${d.limite}`)};
    },

    async 's2-2'() {
      const notes = await api('notes');
      const day = Math.min(21, Math.max(0, ...notes.items.map(n => n.journey_day || 0)) + 1);
      const hint = perguntaDoDia(day);
      return {screens: d => {
        const list = [form(hint, () => [h('textarea', {name: 'body', rows: 6, maxLength: 5000, required: true, placeholder: 'Uma frase já vale.'})],
          async (x, f) => { await api('notes', 'POST', {day: today(), journey_day: day, body: f.get('body')}); x.written = true; }, {button: 'Guardar no diário', help: `Dia ${day} de 21. Só você lê.`})];
        if (!d.written) return list;
        return [...list, show('Registrado', `Dia ${day} de 21`, [h('div', {className: 'bar'}, h('i', {style: `width:${day / 21 * 100}%`})), p('Escrever um pouco por dia mostra padrões que a memória esconde. O próximo dia fica esperando em Diário.')])];
      }};
    },

    async 's3-1'() {
      const {tarotArcana: deck} = await material('dados-simbolos');
      return {screens: d => {
        const table = {type: 'custom', title: 'Pense na sua pergunta e escolha três cartas.', render: next => {
          const order = deck.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
          const picks = [], labels = ['Passado', 'Presente', 'Conselho'], slots = labels.map(l => h('div', null, l));
          const go = h('button', {className: 'primary', hidden: true, onclick: () => { d.picks = picks; next(); }}, 'Ler as cartas');
          const cards = h('div', {className: 'deck'}, order.slice(0, 9).map((idx, i) => h('button', {type: 'button', 'aria-label': `Virar carta ${i + 1}`, onclick: e => {
            if (picks.length >= 3) return; e.currentTarget.disabled = true; const n = picks.push(idx) - 1, c = deck[idx];
            slots[n].className = 'on'; slots[n].replaceChildren(h('b', null, c.glyph), h('span', null, c.name), h('small', null, labels[n]));
            if (picks.length === 3) { cards.hidden = true; go.hidden = false; }
          }}, '✦')));
          return [h('div', {className: 'tarot'}, slots), cards, go];
        }};
        if (!d.picks) return [table];
        const [a, b, c] = d.picks.map(i => deck[i]);
        return [table, show('Passado', a.name, [p(a.past, 'quote'), calma(a)]), show('Presente', b.name, [p(b.present, 'quote'), calma(b)]), show('Conselho', c.name, [p(c.advice, 'quote'), calma(c)])];
      }};
    },

    async 's3-2'() {
      const {dreamSymbols} = await material('dados-simbolos');
      return {screens: d => {
        const list = [form('O que apareceu no seu sonho?', () => [(campo => [campo, simbolos(dreamSymbols, campo, h)])(h('input', {name: 'dream', required: true, maxLength: 300, placeholder: 'mar, casa, viagem…'}))], (x, f) => { x.dream = f.get('dream').toLowerCase(); }, {button: 'Ver significado', skip: {label: 'Não lembro de nenhum', run: x => { x.dream = ''; }}})];
        if (d.dream === undefined) return list;
        const hits = dreamSymbols.filter(s => s.keys.some(k => d.dream.includes(k))).slice(0, 3);
        if (hits.length) return [...list, ...hits.map(s => show('No seu sonho', s.title, [p(s.meaning, 'quote'), p(s.lunar_advice, 'muted')]))];
        return [...list, show('No seu sonho', d.dream ? 'Repare no que sentiu' : 'Tudo bem não lembrar', [p(d.dream ? 'Não temos esse símbolo. A sensação ao acordar (alívio, pressa, insegurança) costuma dizer mais que o objeto.' : 'Deixe um papel perto da cama e anote a primeira imagem ao acordar. Depois volte em Sonhos.')])];
      }};
    },

    async 's3-3'() {
      const [sym, base, stored] = await Promise.all([material('dados-simbolos'), material('dados-base'), saved('mapa')]);
      return {seed: {date: stored?.date || ''}, screens: d => {
        const list = stored?.date ? [] : [form('Quando você nasceu?', () => [h('input', {name: 'date', type: 'date', required: true, max: today()})], (x, f) => { x.date = f.get('date'); })];
        if (!d.date) return list;
        const m = moonNow(new Date(d.date + 'T15:00:00Z')), n = lifePath(d.date), num = sym.numerologyLifePath[n], animal = sym.chineseZodiac[((Number(d.date.slice(0, 4)) - 1900) % 12 + 12) % 12];
        return [...list,
          show('A lua em que você nasceu', m.name, [h('div', {className: 'moon-big', svg: moonSvg(m.angle, 120)}), p(phaseOf(base, m.angle).desc)]),
          show('Pela numerologia', `Caminho de vida ${n}: ${num.title}`, [p(num.essence, 'quote')]),
          show('Pelo horóscopo chinês', animal.animal, [p(animal.love, 'quote')])];
      }};
    },

    async 's4-1'() {
      const [data, year, stored] = await Promise.all([material('almanaque'), material('dados-ano'), saved('mapa')]);
      const idx = SIGN_NAMES.indexOf(member().sign);
      return {seed: {sign: idx < 0 ? undefined : idx}, screens: d => {
        const list = idx < 0 ? [choice('sign', 'Qual é o seu signo?', data.signs.map((s, i) => [i, s.name]))] : [];
        if (d.sign === undefined) return list;
        const s = data.signs[d.sign];
        let py = null; if (stored?.date) { const [, mo, day] = stored.date.split('-').map(Number); py = day + mo + 11; while (py > 9) py = String(py).split('').reduce((x, z) => x + Number(z), 0); }
        return [...list,
          show('O tema do seu ano', `${s.name} em 2027`, [p(s.forecast.theme, 'quote')]),
          show('Mês a mês', 'Para consultar quando quiser', [s.forecast.months.map(m => block(null, p(m)))]),
          ...(py ? [show('Pela numerologia', `Ano pessoal ${py}`, [p(year.personalYear2027[py], 'quote')])] : [])];
      }};
    },

    async 's4-2'() {
      const base = await material('dados-base');
      return {screens: d => {
        const list = [form('Escolha um dia de 2027 e o que quer começar.', () => [h('input', {name: 'day', type: 'date', min: '2027-01-01', max: '2027-12-31', value: '2027-01-01', required: true}), h('textarea', {name: 'body', rows: 4, maxLength: 5000, required: true, placeholder: 'Neste dia eu quero…'})],
          async (x, f) => { x.day = f.get('day'); x.body = f.get('body'); await api('lunar', 'POST', {day: x.day, body: x.body}); }, {button: 'Guardar intenção'})];
        if (!d.body) return list;
        const m = moonNow(new Date(d.day + 'T15:00:00Z'));
        return [...list, show('A lua desse dia', m.name, [h('div', {className: 'moon-big', svg: moonSvg(m.angle, 120)}), p(phaseOf(base, m.angle).desc), block(d.day.split('-').reverse().join('/'), p(d.body))])];
      }};
    },

    async 's4-3'() {
      const ideas = ['Por que eu me afasto quando fica sério?', 'Como puxar essa conversa sem cobrar?', 'O que o meu mapa diz sobre ciúme?'];
      return {screens: d => {
        const text = h('textarea', {name: 'q', rows: 4, maxLength: 1200, required: true});
        const list = [form('O que você quer entender melhor?', () => [h('div', {className: 'options'}, ideas.map(q => h('button', {type: 'button', onclick: () => { text.value = q; text.focus(); }}, q))), text],
          async (x, f) => { x.q = f.get('q').trim(); x.reply = (await api('chat', 'POST', {message: x.q})).reply; }, {button: 'Perguntar', busy: 'Pensando na sua pergunta…', help: 'Respostas de inteligência artificial. Não substitui terapia.'})];
        if (!d.reply) return list;
        return [...list, show('Sua resposta', d.q, [h('p', {className: 'pre'}, d.reply), h('button', {type: 'button', className: 'link', onclick: () => ctx.redo({})}, 'Fazer outra pergunta')])];
      }};
    }
  };

  // ---- motor ----
  async function run(id, done, fresh) {
    const stage = STAGES.find(s => s.id === id);
    const built = await builders[id]();
    const kept = draft();
    const resume = !fresh && kept?.id === id;
    const data = fresh || (resume ? {...built.seed, ...kept.data} : {...built.seed});
    let at = resume ? kept.at : 0, busy = false;
    const sameWeek = STAGES.filter(s => s.week === stage.week), number = sameWeek.indexOf(stage) + 1;
    const root = h('section', {className: 'step'});
    ctx.redo = fields => { clearDraft(); run(id, done, fields).then(el => { root.replaceWith(el); window.scrollTo(0, 0); }); };

    const remember = () => localStorage.setItem(DRAFT, JSON.stringify({id, at, data}));
    const top = fraction => h('header', {className: 'step-top'},
      h('button', {type: 'button', className: 'link', onclick: () => { if (at > 0) { at--; paint(); } else location.hash = '#/jornada'; }}, '‹ Voltar'),
      h('span', null, `Semana ${stage.week} · Etapa ${number} de ${sameWeek.length}`),
      h('button', {type: 'button', className: 'link', onclick: () => { location.hash = '#/hoje'; }}, 'Sair'),
      h('div', {className: 'bar'}, h('i', {style: `width:${Math.round(fraction * 100)}%`})));

    function focusTitle() { window.scrollTo(0, 0); const t = root.querySelector('h1'); if (t) { t.tabIndex = -1; t.focus({preventScroll: true}); } }

    async function complete() {
      if (busy) return; busy = true;
      try {
        await built.finish?.(data);
        await api('progress', 'PUT', {item: id, done: true});
        done.add(id); clearDraft(); paintDone();
      } catch (error) { toast(error.message); } finally { busy = false; }
    }

    function paintDone() {
      const next = nextStage(access(), done), weekOver = sameWeek.every(s => done.has(s.id));
      const date = unlockDate(access()), last = stage.week >= weeksOf(access());
      const parts = [h('div', {className: 'done-mark', 'aria-hidden': 'true'}, '✓'),
        h('p', {className: 'tag'}, weekOver ? `Semana ${stage.week} concluída` : 'Etapa concluída'),
        h('h1', null, stage.title),
        p(next || !weekOver ? stage.bridge : last ? (access().plan === 'entrada' ? 'Você completou a sua coleção.' : 'Você completou a jornada.') : stage.bridge, 'quote')];
      if (next) parts.push(h('a', {className: 'button primary wide', href: '#/etapa/' + next.id}, `Próxima: ${next.cta}`), h('a', {className: 'button wide', href: '#/hoje'}, 'Parar por hoje'));
      else {
        if (date && !last) parts.push(p(`A semana ${stage.week + 1} abre ${date}. Até lá, a carta do dia, o seu dia e o diário continuam no início.`, 'muted'));
        if (last && access().plan === 'entrada') parts.push(block('Quer continuar o ano?', p(`O plano anual são 12 meses de acesso à área de membros, com o seu 2027 mês a mês, o consultor e tudo o que você já abriu. São ${ANUAL.parcelas} no cartão ou ${ANUAL.avista} à vista. Vale por 12 meses e renova até você cancelar.`, 'muted'), h('a', {className: 'button', href: club}, 'Conhecer o plano anual')));
        parts.push(h('a', {className: 'button primary wide', href: '#/hoje'}, 'Voltar ao início'), h('a', {className: 'button wide', href: '#/jornada'}, 'Ver o que já fiz'));
      }
      root.replaceChildren(h('div', {className: 'step-done'}, parts)); focusTitle();
    }

    function paint() {
      const screens = built.screens(data);
      at = Math.min(at, screens.length - 1);
      const screen = screens[at], lastOne = at === screens.length - 1;
      const forward = () => { const after = built.screens(data); if (at < after.length - 1) { at++; remember(); paint(); } else complete(); };
      // Voltou para uma pergunta já respondida: um "Continuar" poupa escolher de novo.
      const jaEscolheu = screen.type === 'choice' && data[screen.key] !== undefined;
      const body = [screen.kicker && h('p', {className: 'tag'}, screen.kicker), h('h1', null, screen.title), screen.help && p(screen.help, 'muted')];
      if (screen.type === 'choice') body.push(h('div', {className: 'options'}, screen.options.map(([value, text]) => h('button', {type: 'button', 'aria-pressed': String(data[screen.key] === value), onclick: e => {
        if (busy) return; busy = true; data[screen.key] = value; e.currentTarget.setAttribute('aria-pressed', 'true');
        setTimeout(() => { busy = false; forward(); }, 220);
      }}, text))), jaEscolheu && h('button', {type: 'button', className: 'primary wide', onclick: forward}, 'Continuar'));
      else if (screen.type === 'form') {
        const submit = h('button', {className: 'primary wide'}, screen.button || 'Continuar');
        // O aviso do navegador some rápido e às vezes nem aparece no celular: repete em um lugar fixo.
        const falta = e => toast(e.target.validity.valueMissing ? 'Falta preencher este campo.' : e.target.validationMessage);
        const folha = h('form', {onsubmit: async e => {
          e.preventDefault(); if (busy) return; busy = true; submit.disabled = true; const label = submit.textContent; submit.textContent = screen.busy || 'Guardando…';
          try { await screen.submit(data, new FormData(e.target)); busy = false; forward(); }
          catch (error) { busy = false; toast(error.message); submit.disabled = false; submit.textContent = label; }
        }}, screen.fields(data), submit, screen.skip && h('button', {type: 'button', className: 'link', onclick: () => { screen.skip.run(data); forward(); }}, screen.skip.label));
        folha.addEventListener('invalid', falta, true); body.push(folha);
      } else if (screen.type === 'custom') body.push(screen.render(forward));
      else body.push(screen.body, h('button', {type: 'button', className: 'primary wide', onclick: forward}, lastOne ? 'Concluir etapa' : 'Continuar'));
      root.replaceChildren(top((at + 1) / (screens.length + 1)), h('div', {className: 'step-body'}, body)); focusTitle();
    }
    paint();
    return root;
  }
  return {run};
}
