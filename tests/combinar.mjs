// Vocês dois: a conta da sintonia e os textos por casal.
import test from 'node:test';
import assert from 'node:assert/strict';
import {SIGN_NAMES} from '../membros/astro.js';
import {ceuDe, lerCeu, sintonia, faixa} from '../combinar/calculo.js';
import {veredito, puxa, pega, CASAL, cartaDoCasal, LUA, VENUS, DATAS} from '../combinar/textos.js';
import {VAIVEM} from '../combinar/vaivem.js';
import {capitulos} from '../combinar/capitulos.js';

const ela = ceuDe('1998-04-12'), ele = ceuDe('1994-11-02'), so = sun => ({sun, moon: null, venus: null, mercury: null, mars: null});

test('a mesma dupla dá o mesmo número, na ordem que for', () => {
  const a = sintonia(ela, ele), b = sintonia(ele, ela);
  assert.deepEqual([a.total, a.atracao, a.conversa, a.ritmo], [b.total, b.atracao, b.conversa, b.ritmo]);
  for (const k of ['total', 'atracao', 'conversa', 'ritmo', 'lua', 'venus']) assert.ok(Number.isInteger(a[k]) && a[k] >= 40 && a[k] <= 96, `${k} ${a[k]}`);
});
test('o número muda de casal para casal', () => {
  const datas = Array.from({length: 40}, (_, i) => ceuDe(new Date(Date.UTC(1985, i * 4, 3 + i % 25)).toISOString().slice(0, 10))), vistos = new Set();
  let menor = 100, maior = 0;
  for (const a of datas) for (const b of datas) { const t = sintonia(a, b).total; vistos.add(t); menor = Math.min(menor, t); maior = Math.max(maior, t); }
  assert.ok(vistos.size >= 25 && menor < 60 && maior > 82, `${vistos.size} valores, de ${menor} a ${maior}`);
});
test('só com o signo dele ainda há conta, sem Lua nem Vênus', () => {
  const r = sintonia(ela, so(7));
  assert.ok(r.total >= 40 && r.total <= 96); assert.equal(r.lua, null); assert.equal(r.venus, null);
});
test('o convite leva só signos e o número bate dos dois lados; convite antigo de três signos ainda abre', () => {
  const texto = [ela.sun, ela.moon, ela.venus, ela.mercury, ela.mars].join('.');
  assert.deepEqual(lerCeu(texto), ela); assert.equal(sintonia(lerCeu(texto), ele).total, sintonia(ela, ele).total);
  assert.deepEqual(lerCeu('0.7.11'), {sun: 0, moon: 7, venus: 11, mercury: null, mars: null});
  for (const ruim of ['', '12.0.0', '1.2', 'a.b.c', null]) assert.equal(lerCeu(ruim), null);
});
test('as faixas não prometem nem condenam', () => { assert.notEqual(faixa(90), faixa(50)); for (const t of [45, 65, 90]) assert.doesNotMatch(faixa(t), /perfeit|impossível|ruim|alma/i); });
test('78 vereditos, um por casal, todos com o risco', () => {
  const todos = new Set();
  for (let i = 0; i < 12; i++) for (let j = i; j < 12; j++) { const v = veredito(i, j); assert.equal(v, veredito(j, i)); assert.match(v, /\. O risco é .+\.$/, SIGN_NAMES[i] + SIGN_NAMES[j]); todos.add(v); }
  assert.equal(todos.size, 78);
});
test('o que puxa e onde pega citam os dois signos e têm três itens', () => {
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) for (const [lista, nome] of [[puxa({...ela, sun: i}, {...ele, sun: j}), 'puxa'], [pega({...ela, sun: i}, so(j)), 'pega']]) {
    assert.equal(lista.length, 3, nome); assert.ok(lista.every(t => t && !/undefined|null/.test(t)), lista.join(' / '));
    assert.ok(lista[0].includes(SIGN_NAMES[i]) && lista[0].includes(SIGN_NAMES[j]), lista[0]);
  }
});
test('textos por signo completos, sem promessa e sem desculpa', () => {
  for (const t of [VAIVEM, LUA, VENUS, DATAS]) assert.equal(t.length, 12);
  assert.equal(CASAL.length, 22); assert.ok(VAIVEM.every(v => v.length === 4));
  const tudo = JSON.stringify([VAIVEM, CASAL, LUA, VENUS]); assert.doesNotMatch(tudo, /vai voltar|ele te ama|com certeza|destinad|culpa sua/i);
  assert.equal(cartaDoCasal(ela, ele), cartaDoCasal(ele, ela)); assert.ok(cartaDoCasal(ela, ele) >= 0 && cartaDoCasal(ela, ele) < 22);
});
test('capítulos: a prévia é a primeira linha do texto de verdade', () => {
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const c = capitulos(i, j); assert.equal(c.length, 4); for (const x of c) assert.ok(x.previa.length > 8 && x.inteiro.startsWith(x.previa) && x.inteiro.length > x.previa.length, JSON.stringify(x)); }
});
test('capítulo aberto entrega mais do que a prévia: você, ele e o que fazer', () => {
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) for (const [n, c] of capitulos(i, j).entries()) {
    const nomes = c.partes.map(p => p[0]), textos = c.partes.map(p => p[1]);
    assert.deepEqual(nomes, n < 3 ? ['Você', 'Ele', 'Para tentar'] : ['Uma mensagem possível', 'Antes de mandar', 'Se ele não responder'], c.titulo);
    assert.ok(textos.every(t => t.length > 20 && !/undefined|null/.test(t)), textos.join(' / ')); assert.match(c.dentro, /^Dentro: /);
    assert.doesNotMatch(textos.join(' '), /vai voltar|ciúme nele|ignore|suma|finja|com certeza|cobrado|cobrada/i);
  }
  assert.notEqual(capitulos(0, 7)[3].partes[0][1], capitulos(0, 6)[3].partes[0][1]);
  assert.notEqual(capitulos(0, 7)[0].partes[0][1], capitulos(1, 7)[0].partes[0][1]);
});
