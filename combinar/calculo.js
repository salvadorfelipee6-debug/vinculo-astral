// A sintonia entre dois mapas. Cada par de planetas vale pela distância entre os signos (0 a 6 casas da roda),
// como na tradição: trígono e sextil fluem, quadratura pede ajuste, oposição atrai. Nada aqui é sorteado.
// Conta só com signos, e não com graus, para dar o mesmo número no aparelho dela e no dele.
import {completo} from '../membros/astro.js';

const PLANETAS = ['sun', 'moon', 'venus', 'mercury', 'mars'];
export const distancia = (a, b) => Math.min((a - b + 12) % 12, (b - a + 12) % 12);
//                mesmo, vizinho, sextil, quadratura, trígono, quincúncio, oposto
const ATRACAO = [82, 56, 74, 72, 92, 48, 96], CONVERSA = [86, 58, 94, 50, 86, 50, 70], RITMO = [93, 55, 82, 46, 96, 48, 64];
// [planeta de um, planeta do outro, peso]
const PARES = {
  atracao: [ATRACAO, [['venus', 'mars', 3], ['mars', 'venus', 3], ['venus', 'venus', 2], ['venus', 'sun', 1], ['sun', 'venus', 1], ['sun', 'sun', 1]]],
  conversa: [CONVERSA, [['mercury', 'mercury', 3], ['mercury', 'sun', 1], ['sun', 'mercury', 1], ['sun', 'sun', 1]]],
  ritmo: [RITMO, [['moon', 'moon', 4], ['moon', 'sun', 1], ['sun', 'moon', 1]]]
};
export function ceuDe(data, hora, cidade) { const m = completo(data, hora || '12:00', cidade); return Object.fromEntries(PLANETAS.map(p => [p, m[p].idx])); }
export const soSigno = sun => ({sun, moon: null, venus: null, mercury: null, mars: null});
// O convite leva os signos separados por ponto. Os antigos tinham três.
export const escreverCeu = c => (c.mercury == null ? [c.sun, c.moon, c.venus] : PLANETAS.map(p => c[p])).join('.');
export function lerCeu(texto) {
  const v = (texto || '').split('.').map(Number);
  if (![3, 5].includes(v.length) || !v.every(n => Number.isInteger(n) && n >= 0 && n < 12)) return null;
  return Object.fromEntries(PLANETAS.map((p, i) => [p, v[i] ?? null]));
}
function media([tabela, pares], a, b) {
  let soma = 0, peso = 0;
  for (const [p, q, n] of pares) if (a[p] != null && b[q] != null) { soma += tabela[distancia(a[p], b[q])] * n; peso += n; }
  return soma / peso;
}
export function sintonia(a, b) {
  const [atracao, conversa, ritmo] = ['atracao', 'conversa', 'ritmo'].map(k => media(PARES[k], a, b)), um = (t, p) => a[p] == null || b[p] == null ? null : t[distancia(a[p], b[p])];
  return {total: Math.round(atracao * .35 + conversa * .3 + ritmo * .35), atracao: Math.round(atracao), conversa: Math.round(conversa), ritmo: Math.round(ritmo), lua: um(RITMO, 'moon'), venus: um(ATRACAO, 'venus')};
}
export const faixa = n => n >= 74 ? 'Sintonia alta' : n >= 64 ? 'Boa sintonia' : 'Sintonia que pede tradução';
