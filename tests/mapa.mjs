// O mapa novo: precisão do que aparece em graus e minutos, cidades, porcentagens e as 8 páginas.
import test from 'node:test';
import assert from 'node:assert/strict';
import {natal, completo, graus} from '../membros/astro.js';
import {CIDADES, buscarCidade, cidadeDe, escolhaDe} from '../experiencia/cidades.js';
import {CAPITAIS} from '../experiencia/dados.js';
import {porcento, pagina, TEMAS, PLANETAS} from '../mapa/paginas.js';

const DF = {name: 'Brasília (DF)', lat: -15.79, lon: -47.88};
const perto = (a, b, folga) => assert.ok(Math.abs(((a - b + 540) % 360) - 180) < folga, `${a} contra ${b}`);

test('a Lua bate com o exemplo 47.a de Meeus em menos de 2 minutos de grau', () => {
  // 12/04/1992, 0h de tempo dinâmico = 23:59:01 UTC da véspera; longitude aparente 133,167265.
  perto(natal('1992-04-11', '20:59', DF).moon.lon, 133.167, 0.033);
});
test('o Sol bate com o exemplo 25.a de Meeus', () => {
  // 13/10/1992, 0h: longitude aparente 199,90895.
  perto(natal('1992-10-12', '20:59', DF).sun.lon, 199.909, 0.02);
});
test('graus: graus e minutos dentro do signo, sem passar de 29°59’', () => {
  assert.equal(graus({lon: 22.3}), '22°18′');
  assert.equal(graus({lon: 38.45}), '08°27′');
  assert.equal(graus({lon: 59.9999}), '29°59′');
});

test('porcentagens dos elementos somam 100', () => {
  for (const c of [[4, 3, 2, 2], [1, 1, 1, 8], [3, 3, 3, 2], [11, 0, 0, 0], [3, 3, 4, 0]]) {
    const p = porcento(c);
    assert.equal(p.reduce((a, b) => a + b), 100);
    c.forEach((x, i) => c.forEach((y, j) => assert.ok(x <= y || p[i] >= p[j])));
  }
});

// Retângulo de cada estado: [sul, norte, oeste, leste].
const CAIXA = {AC: [-11.2, -7.1, -74, -66.6], AL: [-10.6, -8.8, -38.3, -35.1], AM: [-9.9, 2.3, -73.9, -56], AP: [-1.3, 4.5, -54.9, -49.8], BA: [-18.4, -8.5, -46.7, -37.3], CE: [-7.9, -2.7, -41.5, -37.2], DF: [-16.1, -15.4, -48.3, -47.3], ES: [-21.4, -17.8, -41.9, -39.6], GO: [-19.6, -12.3, -53.3, -45.9], MA: [-10.3, -1, -48.8, -41.7], MG: [-23, -14.2, -51.1, -39.8], MS: [-24.1, -17.1, -58.2, -50.9], MT: [-18.1, -7.3, -61.7, -50.2], PA: [-9.9, 2.6, -58.9, -46], PB: [-8.4, -6, -38.8, -34.7], PE: [-9.5, -7.2, -41.4, -34.8], PI: [-11, -2.7, -46, -40.3], PR: [-26.8, -22.5, -54.7, -48], RJ: [-23.4, -20.7, -44.9, -40.9], RN: [-7, -4.8, -38.6, -34.9], RO: [-13.7, -7.9, -66.9, -59.7], RR: [-1.6, 5.3, -64.9, -58.8], RS: [-33.8, -27, -57.7, -49.6], SC: [-29.4, -25.9, -53.9, -48.3], SE: [-11.6, -9.5, -38.3, -36.3], SP: [-25.4, -19.7, -53.2, -44.1], TO: [-13.5, -5.1, -50.8, -45.6]};
test('cada cidade cai dentro do próprio estado, sem repetir', () => {
  assert.ok(CIDADES.length > 400, String(CIDADES.length));
  const fora = CIDADES.filter(c => { const [s, n, o, l] = CAIXA[c.name.match(/\((\w\w)\)$/)[1]]; return !(c.lat >= s && c.lat <= n && c.lon >= o && c.lon <= l); });
  assert.deepEqual(fora.map(c => c.name), []);
  assert.equal(new Set(CIDADES.map(c => c.name)).size, CIDADES.length);
  for (const c of CAPITAIS) assert.ok(CIDADES.some(x => x.name === c.name), c.name);
});
test('busca sem acento, pelo começo do nome, com a capital na frente', () => {
  assert.equal(buscarCidade('sao paulo')[0].name, 'São Paulo (SP)');
  assert.equal(buscarCidade('goian')[0].name, 'Goiânia (GO)');
  assert.ok(buscarCidade('campinas').some(c => c.name === 'Campinas (SP)'));
  assert.ok(buscarCidade('caxias').length >= 2);
  assert.ok(buscarCidade('a').length <= 6);
  assert.deepEqual(buscarCidade('   '), []);
  assert.deepEqual(buscarCidade('xyzxyz'), []);
});
test('a cidade guardada vale em todas as ferramentas', () => {
  const campinas = buscarCidade('campinas')[0], s = escolhaDe(campinas);
  assert.equal(cidadeDe(s).name, 'Campinas (SP)');
  assert.equal(CAPITAIS[s.cidade].name, 'São Paulo (SP)', 'guarda também a capital mais próxima, para as telas antigas');
  const capital = escolhaDe(CAPITAIS[9]);
  assert.equal(capital.cidade, 9); assert.equal(capital.local, null);
  assert.equal(cidadeDe({cidade: 9, local: null}).name, 'Fortaleza (CE)');
  assert.equal(cidadeDe({}).name, 'São Paulo (SP)');
});

const SP = CAPITAIS[24], texto = p => JSON.stringify(p);
test('as 8 páginas existem para qualquer mapa, com e sem hora, e sem pedaço vazio', () => {
  assert.equal(TEMAS.length, 8);
  for (let mes = 1; mes <= 12; mes++) for (const hora of ['', '03:10', '11:40', '19:20']) {
    const data = `1994-${String(mes).padStart(2, '0')}-08`, m = completo(data, hora, SP);
    for (let n = 1; n <= 7; n++) {
      const p = pagina(n, m);
      assert.ok(!/undefined|null,null|\bnull\./.test(texto(p)), texto(p));
      assert.ok(p.titulo.length && p.paragrafos.length && p.frase.length === 2, `página ${n}`);
      for (const t of p.paragrafos) assert.match(t, /[.!?]$/, t);
    }
  }
});
test('página 1: com hora junta Sol e ascendente; sem hora fala só do Sol', () => {
  const com = pagina(1, {sun: {idx: 0}, asc: {idx: 1}}), sem = pagina(1, {sun: {idx: 0}, asc: null});
  assert.equal(com.titulo.map(t => t[0]).join(''), 'Sol em Áries, ascendente em Touro');
  assert.deepEqual(com.frase, ['Você começa rápido, mas', 'só fica onde se sente segura.']);
  assert.deepEqual(com.destaque, ['É uma combinação bonita:', 'impulso com presença.']);
  assert.equal(sem.titulo.map(t => t[0]).join(''), 'Sol em Áries');
  assert.ok(!/ascendente em/.test(texto(sem)));
  const igual = pagina(1, {sun: {idx: 4}, asc: {idx: 4}});
  assert.ok(!/brilho com brilho/.test(texto(igual)));
});
test('Lua que muda de signo no dia, sem hora: mostra os dois', () => {
  const p = pagina(2, {moon: {idx: 3}}, {duvida: () => [3, 4]});
  assert.match(p.titulo.map(t => t[0]).join(''), /Câncer ou Leão/);
  assert.match(texto(p), /hora/);
});
test('todo planeta tem nome e tema', () => { for (const n of Object.values(PLANETAS)) assert.equal(n.length, 2); });
test('no plano anual, a casa vem com o artigo certo', () => {
  const m = completo('1998-04-12', '14:37', DF), texto = n => pagina(n, m, {duvida: () => null, casas: true}).paragrafos.join(' ');
  assert.match(texto(1), /O Sol está na sua casa \d+/); assert.match(texto(2), /A Lua está na sua casa \d+/); assert.match(texto(3), /(^|\s)Vênus está na sua casa \d+/);
});
