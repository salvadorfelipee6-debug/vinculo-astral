// As linhas de astrocartografia batem com o ascendente calculado pelo resto do site.
import test from 'node:test';
import assert from 'node:assert/strict';
import {natal, completo, julian} from '../membros/astro.js';
import {linhas, perto} from '../lugares/linhas.js';

const casa = {name: 'São Paulo (SP)', lat: -23.55, lon: -46.63};
test('na linha do Sol nascendo, o ascendente é o Sol', () => {
  const mapa = completo('1994-09-05', '14:30', casa), ls = linhas(mapa, julian('1994-09-05', '14:30', casa));
  assert.equal(ls.length, 20);
  for (const angulo of ['nasce', 'poe']) {
    const l = ls.find(x => x.planeta === 'sun' && x.angulo === angulo);
    for (const [lat, lon] of l.pontos.filter((_, i) => i % 10 === 0)) {
      const asc = natal('1994-09-05', '14:30', {name: 'x (SP)', lat, lon}).asc.lon;
      const esperado = (mapa.sun.lon + (angulo === 'poe' ? 180 : 0)) % 360;
      assert.ok(Math.abs((asc - esperado + 540) % 360 - 180) < 0.5, `${angulo} ${lat}: ${asc} x ${esperado}`);
    }
  }
  assert.ok(perto(ls).every(c => c.km <= 800));
});
