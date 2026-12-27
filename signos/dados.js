// Combinação entre dois signos, montada da distância entre eles, dos elementos e do ritmo de cada um.
// É leitura simbólica: serve para conversar sobre o jeito de cada um, não para prever ninguém.
import {SIGN_NAMES} from '../membros/astro.js';
import {SIGNOS} from '../experiencia/dados.js';

export const SLUG = ['aries', 'touro', 'gemeos', 'cancer', 'leao', 'virgem', 'libra', 'escorpiao', 'sagitario', 'capricornio', 'aquario', 'peixes'];
export const ELEMENTO = i => ['Fogo', 'Terra', 'Ar', 'Água'][i % 4];

// Pela distância entre os dois na roda (0 a 6).
const DISTANCIA = [
  ['Espelho', 'meio', 'Vocês se reconhecem rápido, e os defeitos também aparecem em dobro.'],
  ['Vizinhos que se estranham', 'trabalho', 'O jeito do outro é novo para você. Curiosidade no começo, ajuste depois.'],
  ['Conversa fácil', 'facil', 'A troca vem leve. O cuidado é não ficar só na leveza.'],
  ['Atrito que move', 'trabalho', 'Há faísca e há choque de tempo: um acelera quando o outro pede calma.'],
  ['Flui fácil', 'facil', 'O ritmo emocional se parece. O risco é acomodar.'],
  ['Pede ajuste', 'trabalho', 'O que é carinho para um pode soar como cobrança para o outro.'],
  ['Opostos que se atraem', 'meio', 'Um tem o que falta no outro. Sem conversa, a admiração vira disputa.']
];
const PAR_ELEMENTO = {
  'Fogo+Fogo': 'Energia, iniciativa e vontade de fazer junto.',
  'Terra+Terra': 'Constância, planos concretos e cuidado no dia a dia.',
  'Ar+Ar': 'Conversa, ideias e humor.',
  'Água+Água': 'Sensibilidade: um percebe o outro sem precisar explicar tudo.',
  'Ar+Fogo': 'Um dá o assunto e o outro dá o impulso.',
  'Terra+Água': 'Um dá chão e o outro dá afeto.',
  'Fogo+Terra': 'Um puxa para a frente, o outro segura o que construíram.',
  'Ar+Água': 'Um explica, o outro sente. Dá para aprender um com o outro.',
  'Fogo+Água': 'Intensidade: paixão rápida e sentimento fundo.',
  'Ar+Terra': 'Um traz o novo, o outro traz o que dá para cumprir.'
};
const PEGA_ELEMENTO = {
  'Fogo+Fogo': 'Os dois querem ter razão na hora.', 'Terra+Terra': 'Teimosia: ninguém cede primeiro.',
  'Ar+Ar': 'Muito assunto e pouco compromisso.', 'Água+Água': 'Os dois se recolhem esperando o outro adivinhar.',
  'Ar+Fogo': 'Pressa de um, distração do outro.', 'Terra+Água': 'Cuidado pode virar controle.',
  'Fogo+Terra': 'Um acha lento, o outro acha precipitado.', 'Ar+Água': 'Um soa frio, o outro soa exagerado.',
  'Fogo+Água': 'Uma frase dita no calor fica guardada.', 'Ar+Terra': 'Promessa solta irrita quem quer data marcada.'
};
const COMO_CHEGAR = [
  'Seja direta e proponha algo para fazer. Indireta costuma passar batido.',
  'Vá com calma e cumpra o que combinar. Presença pesa mais que mensagem.',
  'Puxe um assunto que dê conversa. Humor abre porta.',
  'Mostre cuidado e pergunte como a pessoa está, sem pressa.',
  'Reconheça o que é verdade e diga. Atenção sincera conta muito.',
  'Seja clara e objetiva. Detalhe lembrado vale mais que frase bonita.',
  'Convide para algo agradável e pergunte a opinião.',
  'Fale a verdade inteira. Teste e joguinho saem caro.',
  'Chame para algo novo e deixe espaço.',
  'Marque dia e hora, e respeite o tempo de trabalho.',
  'Comece pela amizade e não aperte o ritmo.',
  'Seja gentil e traga a conversa para o concreto: o quê e quando.'
];
const chave = (a, b) => [ELEMENTO(a), ELEMENTO(b)].sort((x, y) => ['Ar', 'Fogo', 'Terra', 'Água'].indexOf(x) - ['Ar', 'Fogo', 'Terra', 'Água'].indexOf(y)).join('+');
const par = (tabela, a, b) => tabela[chave(a, b)] || tabela[chave(a, b).split('+').reverse().join('+')];

export function combinar(eu, outro) {
  const d = Math.min((outro - eu + 12) % 12, (eu - outro + 12) % 12), [titulo, tom, resumo] = DISTANCIA[d];
  return {titulo, tom, resumo,
    puxa: par(PAR_ELEMENTO, eu, outro), pega: par(PEGA_ELEMENTO, eu, outro),
    chegar: COMO_CHEGAR[outro],
    afasta: `${SIGN_NAMES[outro]} ${SIGNOS[outro][3]}.`,
    ve: `Alguém de ${SIGN_NAMES[outro]} tende a notar primeiro em você uma pessoa ${SIGNOS[eu][0]}.`};
}
