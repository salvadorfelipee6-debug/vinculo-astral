// O "mapa a fundo" do plano anual: toda área da vida aparece uma vez e nenhum planeta some.
import test from 'node:test';
import assert from 'node:assert/strict';
import {completo, aspectos} from '../membros/astro.js';
import {PLANETAS} from '../mapa/paginas.js';
import {aFundo, AREAS} from '../mapa/fundo.js';

const LUGARES = [{name: 'São Paulo (SP)', lat: -23.55, lon: -46.63}, {name: 'Recife (PE)', lat: -8.05, lon: -34.9}];
const NASC = [['1998-08-14', '14:30'], ['1985-02-03', '03:10'], ['2004-11-29', '23:55'], ['1979-06-21', '09:00']];
const mapas = NASC.flatMap(([d, t]) => LUGARES.map(l => completo(d, t, l)));
const tudo = m => aFundo(m, aspectos(m, Object.keys(PLANETAS)));

test('cada um dos 10 planetas aparece em uma área, e só em uma', () => {
  for (const m of mapas) {
    const nomes = tudo(m).cheias.flatMap(c => c.planetas.map(p => p.nome));
    assert.deepEqual([...nomes].sort(), Object.values(PLANETAS).map(p => p[0]).sort());
  }
});
test('as 12 áreas aparecem, com planeta ou sem', () => {
  assert.equal(AREAS.length, 12);
  for (const m of mapas) { const f = tudo(m); assert.deepEqual([...f.cheias, ...f.vazias].map(c => c.casa).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); }
});
test('a primeira área é a que mais fala dela, e não a da geração', () => {
  const pessoal = c => c.planetas.filter(p => ['sun', 'moon', 'mercury', 'venus', 'mars'].includes(p.id)).length;
  for (const m of mapas) { const n = tudo(m).cheias.map(pessoal); assert.ok(n[0] > 0); assert.deepEqual(n, [...n].sort((a, b) => b - a)); }
});
test('toda ligação do mapa entra em um dos três grupos', () => {
  for (const m of mapas) { const l = aspectos(m, Object.keys(PLANETAS)), f = aFundo(m, l); assert.equal(f.juntos.length + f.flui.length + f.ajuste.length, l.length); }
});
test('nada de palavra técnica nem frase quebrada', () => {
  for (const m of mapas) {
    const texto = JSON.stringify(tudo(m));
    assert.doesNotMatch(texto, /sextil|trígono|quadratura|conjunção|oposição|aspecto|undefined|null|NaN/);
  }
});
