// O que a oferta do anual promete tem de existir na área de membros.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STAGES} from '../membros/etapas.js';
import {ANUAL, RECEBE, TUDO_ABERTO} from '../experiencia/base.js';

const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), reais = t => Number(t.replace(/[^\d,]/g, '').replace(',', '.'));
const item = trecho => { const i = RECEBE.find(r => (r.titulo + ' ' + r.detalhe).includes(trecho)); assert.ok(i, `falta "${trecho}" na lista`); return i; };

test('a conta por mês é o valor à vista dividido por 12', () => assert.equal(reais(ANUAL.mes), Math.round(reais(ANUAL.avista) / 12 * 100) / 100));
test('a lista diz o que ela recebe e em que semana abre', () => {
  for (const r of RECEBE) { assert.ok(r.titulo && r.detalhe && r.icone, JSON.stringify(r)); assert.ok(r.semana >= 1 && r.semana <= TUDO_ABERTO, r.titulo); }
  assert.deepEqual(RECEBE.map(r => r.semana), RECEBE.map(r => r.semana).sort(), 'na ordem em que abre');
});
test('as etapas da jornada são as que existem', () => {
  assert.equal(Number(item('etapas').titulo.match(/\d+/)[0]), STAGES.length);
  assert.equal(Math.max(...STAGES.map(s => s.week)), TUDO_ABERTO);
});
test('o consultor responde o número de perguntas prometido, na semana prometida', () => {
  const r = item('Consultor'), chat = ler('functions/api/chat.js');
  assert.equal(r.detalhe.match(/\d+/)[0], chat.match(/used<(\d+)/)[1]);
  assert.equal(String(r.semana), chat.match(/requireMember\(request,env,(\d)\)/)[1]);
});
test('cada ferramenta abre na semana que a oferta diz', () => {
  const rotas = ler('membros/membros.js'), semana = rota => Number(rotas.match(new RegExp(`\\b${rota}: \\[\\w+, (\\d)\\]`))[1]);
  for (const [trecho, rota] of [['Jornada', 'jornada'], ['livros', 'biblioteca'], ['Distância e término', 'termino'], ['diário de 21', 'diario'], ['Tarô', 'taro'], ['onhos', 'sonhos'], ['meditações', 'sons'], ['números', 'lua'], ['2027 mês', 'almanaque']]) assert.equal(item(trecho).semana, semana(rota), rota);
});
test('os livros abrem nas semanas escritas', () => {
  const r = item('livros'), volumes = [...ler('membros/membros.js').matchAll(/\['\w+-pages', '([^']+)', (\d)\]/g)].map(v => Number(v[2]));
  assert.equal(Number(r.titulo.match(/\d+/)[0]), volumes.length); assert.match(r.detalhe, new RegExp(`na hora.*semanas ${volumes[1]} e ${volumes[2]}$`)); assert.equal(volumes[0], 1);
});
test('tudo o que a oferta promete está no painel dela', () => {
  const painel = ler('experiencia/area.js');
  for (const rota of ['jornada', 'biblioteca', 'termino', 'diario', 'taro', 'sonhos', 'sons', 'lua', 'almanaque', 'consultor']) assert.ok(painel.includes(`noAnual('${rota}')`), rota);
});
test('o preço do anual só é escrito num lugar', () => {
  for (const f of ['astro/casca.js', 'astro/anual.js', 'experiencia/area.js', 'experiencia/experiencia.js', 'mapa/mapa.js', 'membros/trilha.js', 'combinar/combinar.js']) assert.ok(!/42,40|127,20|118,80/.test(ler(f)), f);
});
test('quem carrega as ofertas já adianta os dois arquivos novos', () => {
  for (const p of ['calculadoras', 'calendario', 'carta-do-dia', 'combinar', 'hoje', 'lugares', 'mapa']) for (const a of ['anual', 'curtos']) assert.ok(ler(p + '/index.html').includes(`modulepreload" href="../astro/${a}.js"`), `${p}: ${a}`);
});
test('a faixa do painel vem antes do preço', () => {
  const o = ler('astro/casca.js').split('export function ofertas()')[1], c = ler('combinar/combinar.js');
  assert.ok(o.indexOf('irAoPainel()') > 0 && o.indexOf('irAoPainel()') < o.indexOf('R$ 27,90'));
  assert.ok(c.indexOf('irAoPainel(), capitulosDeVoces(') > 0);
});
