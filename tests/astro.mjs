// Posições conhecidas em 1º de janeiro de 2000, 12h UTC (efemérides tropicais geocêntricas).
import test from 'node:test';
import assert from 'node:assert/strict';
import {completo, aspectos} from '../membros/astro.js';

const esperado = {sun: 280.4, moon: 223.3, mercury: 271.9, venus: 241.6, mars: 328, jupiter: 25.3, saturn: 40.4, uranus: 314.8, neptune: 303.2, pluto: 251.5};
// 09:00 em São Paulo (UTC-2 no horário de verão da época é 11:00; usa Belém, UTC-3, para dar 12:00 UTC).
const mapa = completo('2000-01-01', '09:00', {name: 'Belém (PA)', lat: -1.46, lon: -48.5});

test('os dez pontos batem com a efeméride em menos de 1 grau', () => {
  for (const [nome, lon] of Object.entries(esperado)) {
    const erro = Math.abs(((mapa[nome].lon - lon + 540) % 360) - 180);
    assert.ok(erro < 1, `${nome}: ${mapa[nome].lon.toFixed(2)} contra ${lon}`);
  }
});
test('aspectos: ângulos corretos entre os pontos', () => {
  const tem = (a, b, tipo) => aspectos(mapa, Object.keys(esperado)).some(x => x.a === a && x.b === b && x.tipo === tipo);
  assert.ok(!tem('moon', 'sun', 'conjunção'));
  assert.ok(tem('mars', 'jupiter', 'sextil'), 'Marte 328 e Júpiter 25 fazem 57 graus');
  assert.ok(tem('sun', 'jupiter', 'trígono') === (Math.abs(Math.abs(((mapa.sun.lon - mapa.jupiter.lon + 540) % 360) - 180) - 120) <= 6));
});
test('sem hora não há ascendente nem meio do céu', () => {
  const s = completo('2000-01-01', '', null);
  assert.equal(s.asc, null); assert.equal(s.mc, null);
});
test('o selo de site verificado diz quem conferiu, com a mesma data nas três páginas', async () => {
  const {readFile} = await import('node:fs/promises'), ler = p => readFile(new URL('../' + p, import.meta.url), 'utf8');
  const [casca, garantia, vendas] = await Promise.all(['astro/casca.js', 'garantia/index.html', 'vendas/index.html'].map(ler));
  const data = casca.match(/Conferido por nós em (\d\d\/\d\d\/\d{4})/)?.[1];
  assert.ok(data); assert.ok(vendas.includes(`Conferido por nós em ${data}`)); assert.match(garantia, /id="verificado"/);
  assert.ok(garantia.includes(`em ${data}. Não é selo de outra empresa.`));
});
