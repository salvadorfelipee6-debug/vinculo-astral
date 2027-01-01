// Os quatro capítulos de "Vocês dois". A abertura é o texto do par (78 pares, em signos/areas.js);
// o que vem depois é de cada signo. Voz: tendência, nunca promessa, e nada de jogo.
import {combinar} from '../signos/dados.js';
import {porArea, AREAS} from '../signos/areas.js';
import {distancia} from './calculo.js';

// Uma linha por signo, de Áries a Peixes. Serve para "você" e para "ele": trabalho|família|intimidade.
const JEITO = `
resolve na hora e se irrita com demora.|defende os seus na hora e fala alto quando discorda.|mostra o que quer logo e gosta de iniciativa.
segue no próprio ritmo e não gosta de mudança em cima da hora.|gosta de casa com rotina, comida boa e poucas surpresas.|precisa de tempo, toque e ambiente bom.
faz três coisas juntas e resolve tudo por mensagem.|quer casa com conversa e se cansa do silêncio.|se aproxima pela conversa e pela brincadeira.
cuida do time e leva o clima do trabalho para casa.|coloca a família no centro e guarda cada palavra.|precisa de carinho antes e de ficar junto depois.
puxa a frente e precisa ouvir que foi bem.|recebe todo mundo e quer ter o próprio lugar reconhecido.|gosta de ouvir elogio e de sentir que é prioridade.
repara no que faltou e custa a desligar.|mostra amor arrumando, consertando e lembrando dos detalhes.|relaxa quando não se sente em avaliação.
faz acordo com todo mundo e demora para dizer não.|evita briga na mesa e engole o que incomodou.|entra no clima aos poucos, com gentileza e romance.
entra de cabeça e conta pouco do que está acontecendo.|protege a vida de casa e conta pouco aos outros.|quer entrega inteira e percebe quando a cabeça do outro está longe.
se anima com ideia nova e perde o fôlego na rotina.|precisa de porta aberta e de plano para o fim de semana.|gosta de leveza, riso e novidade.
coloca a meta na frente e mergulha no trabalho quando aperta.|assume a responsabilidade e esquece de pedir ajuda.|demora a se abrir e se solta com confiança.
faz do seu jeito e não gosta de cobrança de perto.|gosta de casa sem regra demais e de um canto só para si.|precisa de liberdade e de curiosidade dos dois lados.
sente o clima do lugar e se perde no prazo.|acolhe quem chega e precisa de silêncio para descansar.|mistura sentimento com tudo e estranha quando falta carinho.
`.trim().split('\n').map(l => l.split('|'));

// Pela distância entre os dois signos, de 0 a 6.
const TENTAR = `
Contem um ao outro qual é a semana mais cheia do mês. Assim ninguém precisa adivinhar por que o outro ficou quieto.|Escolham uma regra da casa que vale para os dois.|Perguntem o que cada um gosta hoje, sem supor que é igual.
Combinem um horário do dia para conversar sem trabalho no meio.|Antes de um encontro de família, combinem quanto tempo ficam.|Diga uma coisa que te agrada, em vez de esperar que ele perceba.
Peça a opinião dele em uma decisão sua e dê a sua em uma dele.|Façam um programa simples por mês com quem importa para cada um.|Marquem uma noite sem celular e sem pressa.
Quando o dia pesar, avisem antes: "hoje estou sem cabeça, falo amanhã".|Assunto de família que pesa fica para uma conversa só de vocês dois, sem plateia.|Se um quiser e o outro não, digam com calma e marquem outro dia.
Comemorem uma conquista de cada um neste mês, mesmo pequena.|Conte a ele uma lembrança boa da sua casa e pergunte uma da dele.|Conte o que te faz sentir perto dele fora do quarto.
Um conta o problema, o outro pergunta: "quer ajuda ou só quer falar?"|Troquem: numa semana o jeito de um, na outra o jeito do outro.|Combinem uma palavra para "mais devagar", sem precisar explicar na hora.
Cada um cuida do que faz melhor e não refaz a parte do outro.|Digam em voz alta o que cada um precisa de uma casa: calma ou movimento.|Revezem quem toma a iniciativa.
`.trim().split('\n').map(l => l.split('|'));

// Pelo signo dele.
export const MENSAGEM = [
  'Oi. Você sumiu e eu prefiro perguntar direto: ainda quer conversar?',
  'Oi. Sem pressa, mas quero saber se você quer continuar conversando.',
  'Oi, a conversa parou do nada. Aconteceu alguma coisa ou você perdeu a vontade?',
  'Oi. Senti falta de notícia sua. Quero entender como ficamos.',
  'Oi. Gosto das nossas conversas e senti falta. Você quer continuar?',
  'Oi. Faz uns dias sem resposta. Me diz com calma: você quer seguir conversando?',
  'Oi. Pode falar a verdade comigo: você quer continuar ou prefere parar por aqui?',
  'Oi. Não quero adivinhar. Se você quiser conversar, me fala com verdade.',
  'Oi! Se você ainda tiver vontade, vamos marcar um dia. Se não, me avisa.',
  'Oi. Quero me organizar: você ainda quer me ver? Pode responder com calma.',
  'Oi. Respeito o seu espaço. Só quero saber se você ainda quer conversar.',
  'Oi. Percebi a distância. Se quiser falar, eu escuto. Se não quiser, me diz também.'
];
// Pelo signo dela.
const ANTES = [
  'Espere 10 minutos. A primeira versão costuma sair mais dura do que você quer.',
  'Veja se você quer uma resposta ou se quer que tudo volte a ser como era.',
  'Mande uma mensagem só. Cinco seguidas escondem a pergunta.',
  'Tire o que é mágoa antiga. Pergunte só sobre agora.',
  'Troque a indireta por uma pergunta simples.',
  'Não releia a conversa inteira. Escreva em uma frase o que você quer saber.',
  'Diga o que você quer, e não só o que acha que ele quer ouvir.',
  'Não teste. Se você quer saber, pergunte.',
  'Corte a piada que esconde o que você sentiu.',
  'Você não precisa fazer de conta que não ligou. Uma frase honesta basta.',
  'Diga que sentiu falta, se sentiu. Frieza confunde.',
  'Escreva o que aconteceu, não o que você imaginou.'
];
const SEM_RESPOSTA = 'Mande uma vez. Se ele ler e passar dias sem responder, isso também é uma resposta. Você pode parar por aqui.';

export function capitulos(eu, ele) {
  const textos = porArea(eu, ele), c = combinar(eu, ele), d = distancia(eu, ele);
  const cap = (titulo, arte, inteiro, dentro, partes) => {
    // Texto de uma frase só: a prévia para na primeira pausa.
    const frase = inteiro.match(/^.+?[.!?](?=\s|$)/)[0];
    return {titulo, arte, inteiro, dentro, partes, previa: frase === inteiro ? inteiro.match(/^.{9,}?(?=[:;,] )/)[0] : frase};
  };
  const tema = (i, arte) => cap(AREAS[i], arte, textos[i], 'Dentro: como você age, como ele age e o que tentar.',
    [['Você', `Você ${JEITO[eu][i - 1]}`], ['Ele', `Ele ${JEITO[ele][i - 1]}`], ['Para tentar', TENTAR[d][i - 1]]]);
  return [tema(1, 'metas'), tema(2, 'casa'), tema(3, 'amor'),
    cap('O que falar quando ele some', 'fala', `${c.chegar} ${c.afasta}`, 'Dentro: uma mensagem pronta, o que rever antes de mandar e o que fazer se ele não responder.',
      [['Uma mensagem possível', MENSAGEM[ele]], ['Antes de mandar', ANTES[eu]], ['Se ele não responder', SEM_RESPOSTA]])];
}
