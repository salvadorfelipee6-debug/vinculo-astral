// O céu do dia, da semana, do mês e do ano, calculado no aparelho.
// Regra: a Lua do dia (e Vênus no mês) caindo numa "casa" contada a partir do signo dela.
// É leitura simbólica: descreve o clima para ela, nunca o que ele vai fazer.
import {natal, moonNow, SIGN_NAMES} from '../membros/astro.js';

const z = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const meio = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
export const somar = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const casa = (idx, signo) => (idx - signo + 12) % 12;

// Uma entrada por casa: título, leitura e uma coisa para fazer.
const CASAS = [
  ['Dia de se ouvir', 'O foco volta para você. O que você sente aparece mais alto que o que ele faz.', 'Antes de olhar o celular, diga em uma frase como você está.'],
  ['Dia de valor próprio', 'Bom para lembrar o que você oferece e o que merece receber.', 'Anote uma coisa sua que não depende de resposta nenhuma.'],
  ['Dia de conversa', 'As palavras saem mais fáceis. Perguntas curtas funcionam melhor que textões.', 'Se for falar com ele, faça uma pergunta só.'],
  ['Dia sensível', 'Saudade e memória ficam fortes. Sentir não é o mesmo que precisar agir.', 'Procure um lugar ou uma pessoa que te faça sentir em casa.'],
  ['Dia de leveza', 'Há espaço para brincar e se divertir, com ele ou sem ele.', 'Faça algo que você faria se não estivesse esperando nada.'],
  ['Dia de rotina', 'Cuidar do básico acalma mais que analisar a conversa.', 'Coma, beba água e termine uma tarefa que ficou parada.'],
  ['Dia de olhar o par', 'A relação pede atenção. Bom para falar do que vocês são, com calma.', 'Escreva o que você quer perguntar, antes de perguntar.'],
  ['Dia intenso', 'Ciúme e desconfiança podem crescer. Separe o que você viu do que imaginou.', 'Se vier a vontade de investigar, espere dez minutos.'],
  ['Dia de horizonte', 'A vida é maior que essa conversa. Vale olhar para longe.', 'Faça um plano para a semana que seja só seu.'],
  ['Dia de clareza', 'Bom para decidir o que você aceita e o que não aceita mais.', 'Releia o seu critério.'],
  ['Dia de amigas', 'Quem gosta de você ajuda a ver o que de dentro não se vê.', 'Mande mensagem para uma amiga, sobre qualquer coisa.'],
  ['Dia de descanso', 'Energia baixa e cabeça cheia. Decisões podem esperar.', 'Deite mais cedo e deixe o celular longe.']
];
const BOAS = [2, 4, 6, 10], CALMAS = [7, 11, 3];
export const tipoDoDia = c => BOAS.includes(c) ? 'bom' : CALMAS.includes(c) ? 'calmo' : 'neutro';
export const ROTULO = {bom: 'bom para conversar', calmo: 'melhor esperar', neutro: 'dia comum'};

export function dia(data, signo) {
  const d = meio(data), lua = natal(iso(d), '12:00').moon.idx, c = casa(lua, signo), fase = moonNow(d);
  const [titulo, texto, fazer] = CASAS[c];
  return {data: d, titulo, texto, fazer, tipo: tipoDoDia(c), lua: SIGN_NAMES[lua], fase};
}
export const semana = (hoje, signo) => Array.from({length: 7}, (_, i) => dia(somar(hoje, i), signo));

// Luas novas, quartos e cheias do período: o dia em que o ângulo cruza 0, 90, 180 ou 270.
export function viradas(de, dias) {
  const nomes = ['Lua nova', 'Quarto crescente', 'Lua cheia', 'Quarto minguante'];
  const sentido = ['começar de outro jeito', 'agir com uma coisa pequena', 'ver com clareza o que está acontecendo', 'soltar o que pesa'];
  const q = d => Math.floor(moonNow(meio(d)).angle / 90), out = [];
  for (let i = 0; i < dias; i++) {
    const d = somar(de, i), agora = q(d);
    if (agora !== q(somar(d, -1))) out.push({data: d, nome: nomes[agora], para: sentido[agora]});
  }
  return out;
}

export function mes(hoje, signo) {
  const primeiro = new Date(hoje.getFullYear(), hoje.getMonth(), 1, 12), total = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
  const dias = Array.from({length: total}, (_, i) => dia(somar(primeiro, i), signo));
  const venus = casa(natal(iso(somar(primeiro, 14)), '12:00').venus.idx, signo);
  return {dias, viradas: viradas(primeiro, total), tema: CASAS[venus], inicio: primeiro.getDay()};
}

const ANO = [
  ['Coragem com calma', 'Um ano para não responder no impulso. O que é seu volta a ter prioridade.'],
  ['Segurança de verdade', 'Constância vale mais que promessa. Observe quem faz o que diz.'],
  ['Conversa clara', 'Perguntar de forma direta resolve mais que adivinhar o tom.'],
  ['Cuidado que volta', 'Você cuida muito. Este ano pede que você receba também.'],
  ['Brilho próprio', 'Menos espera por aplauso dele, mais vida que te dá orgulho.'],
  ['Menos cobrança', 'Nem tudo é erro seu. Trocar a análise sem fim por um critério simples.'],
  ['Escolher um lado', 'Adiar para não incomodar cansa. Ano de dizer o que você quer.'],
  ['Confiança com prova', 'Intensidade não é intimidade. Procure o que se sustenta no tempo.'],
  ['Espaço e presença', 'Liberdade dos dois, sem sumiço. Combine o que é aviso.'],
  ['Afeto sem armadura', 'Dizer que sente falta não é perder. Peça o que precisa.'],
  ['Perto sem se perder', 'Dar espaço ao outro sem fingir que não liga.'],
  ['Limite gentil', 'Sentir muito não obriga a aceitar tudo.']
];
// Os períodos de Vênus no signo dela: a "temporada de afeto" de cada ano.
export function ano(qual, signo) {
  const primeiro = new Date(qual, 0, 1, 12), temporadas = [];
  let dentro = null;
  for (let i = 0; i < 365; i++) {
    const d = somar(primeiro, i), aqui = natal(iso(d), '12:00').venus.idx === signo;
    if (aqui && !dentro) temporadas.push(dentro = {de: d, ate: d});
    else if (aqui) dentro.ate = d;
    else dentro = null;
  }
  return {tema: ANO[signo], temporadas, cheias: viradas(primeiro, 365).filter(v => v.nome === 'Lua cheia')};
}
