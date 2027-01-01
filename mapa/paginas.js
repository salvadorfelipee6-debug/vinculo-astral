// O conteúdo das páginas da interpretação, sem nada de tela, para dar para testar.
import {SIGN_NAMES} from '../membros/astro.js';
import {SIGNOS} from '../experiencia/dados.js';
import {MAIS, SOL, ASCENDENTE, CONVERSA, FECHO, FRASE, CRESCE, PESO} from './leituras.js';

export const PLANETAS = {sun: ['Sol', 'quem você é'], moon: ['Lua', 'o que você sente'], mercury: ['Mercúrio', 'como você pensa e fala'], venus: ['Vênus', 'como você ama'], mars: ['Marte', 'como você age quando dói'],
  jupiter: ['Júpiter', 'onde você cresce'], saturn: ['Saturno', 'onde você se cobra'], uranus: ['Urano', 'onde você quer liberdade'], neptune: ['Netuno', 'onde você idealiza'], pluto: ['Plutão', 'o que te transforma']};
export const TEMAS = ['Identidade', 'Suas emoções', 'Seu jeito de amar', 'Sua comunicação', 'Quando algo aperta', 'Onde você cresce', 'A sua geração', 'O céu de hoje'];
// Em qual página cada ponto do mapa é explicado.
export const PAGINA_DE = {sun: 1, asc: 1, moon: 2, venus: 3, mercury: 4, mars: 5, jupiter: 6, saturn: 6, uranus: 7, neptune: 7, pluto: 7};
const MODO = ['de um jeito direto e rápido', 'com calma e pé no chão', 'com curiosidade e muita conversa', 'com sensibilidade e proteção', 'com calor e expressão', 'com atenção aos detalhes', 'buscando equilíbrio', 'com intensidade e reserva', 'com abertura e vontade de aventura', 'com seriedade e paciência', 'de um jeito livre e próprio', 'com intuição e empatia'];
export const CASAS = ['você e a sua presença', 'dinheiro e o que você valoriza', 'conversa e vizinhança', 'casa e família', 'prazer, namoro e criação', 'rotina e saúde', 'relacionamentos', 'intimidade e mudanças', 'estudos e horizontes', 'trabalho e reconhecimento', 'amigos e projetos', 'descanso e o que fica guardado'];
export const casaDe = (m, p) => m.asc ? (p.idx - m.asc.idx + 12) % 12 : null;

// Porcentagens inteiras que somam 100: a sobra vai para quem perdeu mais no arredondamento.
export function porcento(conta) {
  const total = conta.reduce((a, b) => a + b, 0), exato = conta.map(c => c / total * 100), p = exato.map(Math.floor);
  const ordem = exato.map((x, i) => [x - p[i], conta[i], i]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  for (let falta = 100 - p.reduce((a, b) => a + b, 0), k = 0; falta > 0; falta--, k++) p[ordem[k][2]]++;
  return p;
}

// Como cada um dos planetas pessoais começa a ser contado.
const ABRE = {moon: i => `Por dentro, você ${SIGNOS[i][1]}.`, venus: i => `No amor, você ${SIGNOS[i][2]}.`, mars: i => `Quando algo aperta, você ${SIGNOS[i][3]}.`, mercury: i => `Na conversa, você ${CONVERSA[i]}.`};
const PESSOAIS = {2: 'moon', 3: 'venus', 4: 'mercury', 5: 'mars'};
const ATALHOS = {1: ['venus', 'moon', 'mercury'], 2: ['sun', 'venus', 'mars'], 3: ['moon', 'mercury', 'mars'], 4: ['venus', 'mars', 'jupiter'], 5: ['moon', 'venus', 'jupiter'], 6: ['uranus', 'sun', 'moon'], 7: ['sun', 'venus', 'mercury']};

// Devolve {tema, titulo: [[texto, dourado?]], emblema: [signos], paragrafos, destaque: [rótulo, texto] ou null, frase: [clara, dourada], atalhos}.
// duvida(planeta) diz os dois signos possíveis quando falta a hora; casa liga a explicação das casas (plano anual).
export function pagina(n, m, {duvida = () => null, casas = false} = {}) {
  const tema = TEMAS[n - 1], atalhos = ATALHOS[n] || [], S = x => SIGN_NAMES[x.idx];
  const casa = (...pontos) => casas && m.asc ? pontos.map(x => { const c = casaDe(m, m[x]); return `${x === 'sun' ? 'O ' : x === 'moon' ? 'A ' : ''}${PLANETAS[x][0]} está na sua casa ${c + 1}: isso aparece em ${CASAS[c]}.`; }) : [];
  if (n === 1) {
    const sol = SOL[m.sun.idx], jeito = ASCENDENTE[(m.asc || m.sun).idx], ou = duvida('sun');
    if (ou) return {tema, atalhos, emblema: ou, titulo: [['Sol em ', 0], [SIGN_NAMES[ou[0]], 1], [' ou ', 0], [SIGN_NAMES[ou[1]], 1]], semHora: true,
      paragrafos: ['Nesse dia o Sol mudou de signo. Só a hora do nascimento diz qual é o seu.', ...ou.map(i => `Se for ${SIGN_NAMES[i]}: você tem ${SOL[i][0]}.`)], destaque: null, frase: ['Um dia, dois signos:', 'a hora conta qual é o seu.']};
    if (!m.asc) return {tema, atalhos, emblema: [m.sun.idx], titulo: [['Sol em ', 0], [S(m.sun), 1]], semHora: true,
      paragrafos: [`Você tem ${sol[0]}.`, `Na prática, ${sol[1]}.`], destaque: ['O seu Sol em uma palavra:', `${sol[2]}.`], frase: [`Você ${sol[3]} e`, `${jeito[3]}.`]};
    const igual = m.sun.idx === m.asc.idx, contraste = m.sun.idx % 2 !== m.asc.idx % 2;
    return {tema, atalhos, emblema: [m.sun.idx, m.asc.idx], titulo: [['Sol em ', 0], [`${S(m.sun)},`, 1], [` ascendente em ${S(m.asc)}`, 0]],
      paragrafos: [`Você tem ${sol[0]}. ${igual ? `O seu ascendente também é em ${S(m.asc)}: o que você mostra de cara é muito parecido com o que você é.` : `${contraste ? 'Ao mesmo tempo, o' : 'E o'} seu ascendente em ${S(m.asc)} ${jeito[0]}.`}`, `Na prática, ${sol[1]}. Quem acaba de te conhecer ${jeito[1]}.`, ...casa('sun')],
      destaque: igual ? ['Sol e ascendente no mesmo signo:', `${sol[2]} por dentro e por fora.`] : ['É uma combinação bonita:', sol[2] === jeito[2] ? `${sol[2]} em dobro.` : `${sol[2]} com ${jeito[2]}.`],
      frase: contraste ? [`Você ${sol[3]}, mas`, `${jeito[3]}.`] : [`Você ${sol[3]} e`, `${jeito[3]}.`]};
  }
  if (PESSOAIS[n]) {
    const p = PESSOAIS[n], [nome] = PLANETAS[p], i = m[p].idx, ou = duvida(p);
    if (ou) return {tema, atalhos, emblema: ou, titulo: [[`${nome} em `, 0], [SIGN_NAMES[ou[0]], 1], [' ou ', 0], [SIGN_NAMES[ou[1]], 1]], semHora: true,
      paragrafos: [`Nesse dia ${p === 'moon' ? 'a Lua' : nome} mudou de signo. Só a hora do nascimento diz qual é o seu.`, ...ou.map(k => `Se for ${SIGN_NAMES[k]}: ${ABRE[p](k)[0].toLowerCase() + ABRE[p](k).slice(1)}`)],
      destaque: null, frase: ['Leia os dois', 'e repare em qual parece mais com você.']};
    return {tema, atalhos, emblema: [i], titulo: [[`${nome} em `, 0], [SIGN_NAMES[i], 1]], paragrafos: [ABRE[p](i), MAIS[p][i], ...casa(p)], destaque: [FECHO[p][0], FECHO[p][1][i]], frase: FRASE[p][i].split('|')};
  }
  if (n === 6) {
    const j = m.jupiter.idx, s = m.saturn.idx;
    return {tema, atalhos, emblema: [j, s], titulo: [['Júpiter em ', 0], [`${SIGN_NAMES[j]},`, 1], [` Saturno em ${SIGN_NAMES[s]}`, 0]],
      paragrafos: [`Júpiter mostra onde a vida costuma abrir: para você, quando ${CRESCE[j]}.`, `Saturno mostra onde você se cobra demais: a ideia de ${PESO[s][0]}. Ele não castiga. Ele pede tempo.`, ...casa('jupiter', 'saturn')],
      destaque: ['O que o tempo te ensina:', PESO[s][1]], frase: [`Você cresce quando ${CRESCE[j]},`, `e fica mais leve quando solta a ideia de ${PESO[s][0]}.`]};
  }
  if (n === 7) {
    const linha = (p, t) => `${PLANETAS[p][0]} em ${S(m[p])}: ${t} ${MODO[m[p].idx]}.`;
    return {tema, atalhos, emblema: [m.uranus.idx, m.neptune.idx], titulo: [['O céu da ', 0], ['sua geração', 1]],
      paragrafos: ['Urano, Netuno e Plutão andam devagar e ficam anos no mesmo signo. Eles falam mais de quem nasceu perto de você do que só de você.', linha('uranus', 'a sua geração busca liberdade'), linha('neptune', 'a sua geração sonha'), linha('pluto', 'a sua geração se transforma'), ...casa('uranus', 'neptune', 'pluto')],
      destaque: null, frase: ['Uma parte é do seu tempo.', 'O que você faz com ela é só seu.']};
  }
  return {tema, atalhos: [], emblema: [m.sun.idx], titulo: [['O céu de ', 0], ['hoje', 1], [' no\u00a0seu\u00a0mapa', 0]], paragrafos: [], destaque: null, frase: null};
}
