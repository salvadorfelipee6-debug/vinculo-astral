// O ritmo da área: o que é de todo dia, o que é de uma vez e qual é o próximo passo dela.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RITMO, PASSOS, todoDia, caminho, daVez, juntarEle, conforto, abriuAgora, noMeio} from '../experiencia/rotina.js';
import {revisar, versaoCalma} from '../experiencia/guia.js';
import {STAGES} from '../membros/etapas.js';

const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const agora = new Date(2027, 0, 9, 20), ontem = new Date(2027, 0, 8, 20).getTime();
const vazia = () => ({r: {}, feitos: {}, textos: {}, diario: [], feitas: {}, visto: {}});
const passos = (...n) => Object.fromEntries(n.map(x => [x, ontem]));
const ids = l => l.map(x => x.id);

test('todo dia: zera na virada do dia', () => {
  const s = {...vazia(), diario: [{quando: ontem, tipo: 'dia', texto: '7'}], diaVisto: '2027-01-08', cartaVirada: '2027-01-08', feitas: {'2027-01-08': true}};
  assert.deepEqual(ids(todoDia(s, 0, agora)), ['estou', 'dia', 'carta', 'tres']);
  assert.ok(todoDia(s, 0, agora).every(i => !i.ok));
  assert.ok(todoDia(s, 0, new Date(2027, 0, 8, 22)).every(i => i.ok));
});
test('o dia do plano entra na lista de todo dia e some quando o plano acaba', () => {
  const s = {...vazia(), plano: {id: 'aproximar7', feitos: {0: ontem}, notas: {}}};
  const item = todoDia(s, 1, agora).find(i => i.id === 'plano');
  assert.match(item.t, /Dia 2 de 7/); assert.equal(item.ok, false);
  s.plano.feitos[1] = agora.getTime(); assert.equal(todoDia(s, 1, agora).find(i => i.id === 'plano').ok, true);
  assert.ok(!ids(todoDia(s, 0, agora)).includes('plano'), 'sem a trilha o plano não aparece');
  for (let i = 0; i < 7; i++) s.plano.feitos[i] = ontem;
  assert.ok(!ids(todoDia(s, 1, agora)).includes('plano'));
});
test('quem escolheu ficar sem signos não recebe o dia nem a carta', () => assert.deepEqual(ids(todoDia({...vazia(), signos: false}, 1, agora)), ['estou', 'tres']));

test('de graça: mapa, vocês dois e cartas antes de qualquer cadeado', () => {
  const s = vazia(), l = caminho(s, 0);
  assert.deepEqual(ids(l), ['mapa', 'dois', 'cartas', 'trilha', 'jornada']);
  assert.equal(daVez(l, 0).id, 'mapa');
  s.visto = {mapa: 1, dois: 1, cartas: 1}; assert.equal(daVez(caminho(s, 0), 0).id, 'trilha');
});
test('depois de comprar, o primeiro passo é a trilha, com o número do passo', () => {
  const s = {...vazia(), situacao: 'esfriou', feitos: passos(1)}, um = daVez(caminho(s, 1), 1);
  assert.equal(um.id, 'trilha'); assert.ok(um.t.includes('Passo 2 de 7') && um.t.includes(PASSOS[2]), um.t);
  s.feitos = passos(1, 2, 3, 4, 5, 6, 7); assert.equal(daVez(caminho(s, 1), 1).id, 'dois');
});
test('o convite do anual só vira o próximo passo quando o que ela já pagou acabou', () => {
  const s = {...vazia(), situacao: 'esfriou', feitos: passos(1, 2, 3, 4, 5, 6, 7), visto: {compat: 1}, plano: {id: 'aproximar7', feitos: {}}};
  assert.equal(daVez(caminho(s, 1), 1).id, 'mapa');
  s.visto.mapa = 1; assert.equal(daVez(caminho(s, 1), 1).id, 'jornada');
});
test('quem não tem ninguém não vê passo sobre ele', () => assert.ok(!ids(caminho({...vazia(), situacao: 'solta'}, 1)).some(i => ['trilha', 'dois', 'cartas'].includes(i))));
test('quem está bem começa por vocês dois, e a trilha fica por último entre o que é dela', () => {
  const l = ids(caminho({...vazia(), situacao: 'bem'}, 1));
  assert.equal(l[0], 'dois'); assert.ok(l.indexOf('trilha') > l.indexOf('plano'));
});
test('jornada: mostra a etapa, espera a semana e termina', () => {
  const s = {...vazia(), feitos: passos(1, 2, 3, 4, 5, 6, 7), visto: {mapa: 1, compat: 1}, plano: {id: 'aproximar7', feitos: {}}, jornada: {feitas: 2, proxima: 's1-3'}};
  const j = l => l.find(x => x.id === 'jornada');
  assert.ok(j(caminho(s, 2)).t.includes('Etapa 3 de ' + STAGES.length), j(caminho(s, 2)).t); assert.equal(daVez(caminho(s, 2), 2).id, 'jornada');
  s.jornada = {feitas: 3, proxima: null, abre: 'sábado, 16 de janeiro'};
  assert.ok(j(caminho(s, 2)).pausa); assert.match(j(caminho(s, 2)).d, /sábado, 16 de janeiro/); assert.equal(daVez(caminho(s, 2), 2), null);
  s.jornada = {feitas: STAGES.length, proxima: null}; assert.ok(j(caminho(s, 2)).ok);
});

test('o signo e a data dele valem para a área inteira', () => {
  const s = {...vazia(), apelido: 'Rafa', signoDele: null, dataDele: '1992-11-02', pessoas: [{id: 'p1', nome: 'Rafa', signo: null}, {id: 'p2', nome: 'Léo', signo: null}]};
  juntarEle(s);
  assert.equal(s.signoDele, 7); assert.equal(s.pessoas[0].signo, 7); assert.equal(s.pessoas[0].nascimento, '1992-11-02'); assert.equal(s.pessoas[1].signo, null);
  const b = juntarEle({...vazia(), pessoas: [{id: 'p1', nome: 'Rafa', signo: 7, nascimento: '1992-11-02'}]});
  assert.equal(b.dataDele, '1992-11-02'); assert.equal(b.signoDele, 7);
  const c = juntarEle({...vazia(), signoDele: 3, pessoas: [{id: 'p1', nome: 'Rafa', signo: 7}]});
  assert.equal(c.pessoas[0].signo, 7, 'o que ela escreveu no perfil não é trocado');
  assert.equal(juntarEle(vazia()).signoDele, undefined, 'sem nada, a pergunta do signo ainda aparece');
});
test('marcar de 0 a 10 tem resposta, e a nota alta oferece esperar', () => {
  for (let n = 0; n <= 10; n++) assert.ok(conforto(n).texto.length > 20);
  assert.ok(conforto(9).esperar && !conforto(2).esperar);
});
test('avisa só o que abriu desde a última vez', () => {
  assert.deepEqual(abriuAgora({nivel: 2, nivelVisto: 2}, 2), null); assert.equal(abriuAgora({nivel: 2, nivelVisto: 1}, 1), null);
  const a = abriuAgora({nivel: 3, nivelVisto: 1}, 2); assert.equal(a.semana, 3); assert.equal(a.itens.length, 2);
});
test('todo item do painel diz o ritmo dele', () => {
  const grupos = ler('experiencia/area.js').split('const GRUPOS')[1].split('const abrir')[0], linhas = grupos.split('\n').filter(l => /^\s{6}\['/.test(l));
  assert.ok(linhas.length >= 28, String(linhas.length));
  for (const l of linhas) assert.match(l, new RegExp(`'(${Object.keys(RITMO).join('|')})'`), l);
});

test('antes de enviar: reconhece acusação e cobrança', () => {
  const t = 'oi?? vc sumiu de novo, ta com outra??', a = revisar(t, 15).join(' ');
  assert.match(a, /acusação/); assert.match(a, /cobrança/); assert.ok(versaoCalma(t));
  assert.equal(versaoCalma('Oi, quer sair na sexta às 20h?'), null);
  assert.equal(revisar('Oi, quer sair na sexta às 20h?', 15).length, 1);
});

test('quem já comprou não vê a oferta de novo nas páginas do dia', () => {
  for (const f of ['hoje/hoje.js', 'carta-do-dia/carta-do-dia.js', 'lugares/lugares.js', 'calendario/calendario.js']) { assert.ok(ler(f).includes('ofertaCurta('), f); assert.ok(!/\bofertas\(\)/.test(ler(f)), f); }
  assert.match(ler('astro/casca.js').split('export function ofertaCurta')[1].slice(0, 400), /planoGuardado\(\)/);
});
test('o que se vê no painel leva ao conteúdo pago completo', () => {
  const a = ler('experiencia/area.js');
  assert.ok(a.includes('../combinar/#capitulos')); assert.ok(a.includes('../mapa/#fundo')); assert.ok(ler('mapa/mapa.js').includes("onde === 'fundo'")); assert.ok(ler('combinar/combinar.js').includes("'#capitulos'"));
});
test('o que ela já contou não é perguntado de novo na jornada do anual', () => {
  const t = ler('membros/trilha.js');
  assert.match(t, /dele\.signo != null && \{how:/); assert.match(t, /!d\.sei && choice\('sign'/);
});
test('o menu da área de membros leva às mesmas cinco abas do painel', () => {
  const t = ler('membros/index.html'), menu = t.slice(t.indexOf('<nav id="menu"'), t.indexOf('</nav>', t.indexOf('<nav id="menu"')));
  assert.deepEqual([...menu.matchAll(/href="([^"]+)"/g)].map(m => m[1]), ['../experiencia/', '../experiencia/#vinculos', '../experiencia/#conversa', '../experiencia/#ceu', '../experiencia/#trilha']);
});
test('quem compra o anual sabe como cancelar antes e depois de pagar', () => {
  assert.match(ler('astro/anual.js'), /Para cancelar, é só mandar um e.{1,6}mail/); assert.match(ler('garantia/index.html'), /id="cancelar"/); assert.match(ler('membros/membros.js'), /garantia\/#cancelar/);
});
test('o que o painel promete em "Vocês dois" é o que os capítulos entregam', async () => {
  const {capitulos} = await import('../combinar/capitulos.js');
  assert.deepEqual(capitulos(4, 0).map(c => c.titulo), ['Trabalho', 'Família', 'Intimidade', 'O que falar quando ele some']);
  for (const f of ['experiencia/area.js', 'experiencia/rotina.js', 'experiencia/base.js']) assert.doesNotMatch(ler(f), /amor, (no )?trabalho/i, f);
});
test('quem ficou semanas sem entrar também fica sabendo do que abriu antes', () => {
  const a = abriuAgora({nivel: 4, nivelVisto: 1}, 2);
  assert.equal(a.semana, 4); assert.deepEqual(a.antes.map(x => x.semana), [2, 3]);
  assert.deepEqual(abriuAgora({nivel: 2, nivelVisto: 1}, 2).antes, []); assert.equal(abriuAgora({nivel: 4, nivelVisto: 4}, 2), null);
});
test('o número da etapa é o lugar dela na jornada, mesmo se ela usou ferramentas fora de ordem', () => {
  const t = (proxima, feitas) => caminho({visto: {}, feitos: {}, jornada: {feitas, proxima}}, 2).find(p => p.id === 'jornada').t;
  assert.match(t('s1-2', 4), /^Etapa 2 de 12/); assert.match(t('s1-1', 0), /^Etapa 1 de 12/);
});
test('o pedido pronto lê bem com o que ela digita', () => {
  const d = {apelido: 'Rafa'};
  assert.equal(noMeio('Você some por dias.', d.apelido), 'você some por dias'); assert.equal(noMeio('Rafa some', d.apelido), 'Rafa some'); assert.equal(noMeio('ansiosa', d.apelido), 'ansiosa');
});
