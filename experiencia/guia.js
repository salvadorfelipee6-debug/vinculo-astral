// "Aconteceu isso": o que dá para saber, o que fazer, o que falar e o que evitar.
// A leitura da mensagem é feita aqui no aparelho, por palavras; não sai para lugar nenhum.
export const SITUACOES = [
  {id: 'sumiu', nome: 'Ele parou de responder', saber: 'Só que ainda não respondeu. O motivo você não tem.', fazer: 'Espere o dia virar antes de decidir qualquer coisa.',
    falar: ['Oi, vi que a conversa parou. Tá tudo bem por aí?', 'Quando der, me responde. Sem pressa.'], evitar: 'Mandar várias em sequência ou perguntar o que você fez de errado.'},
  {id: 'voltou', nome: 'Voltou como se nada fosse', saber: 'Ele quer retomar contato. Não diz se quer retomar do mesmo jeito.', fazer: 'Responda leve e, na mesma mensagem, diga o que fez falta.',
    falar: ['Oi! Bom falar com você. Fiquei sem entender o silêncio. Da próxima, me avisa?', 'Oi, sumido. Senti a diferença esses dias.'], evitar: 'Fingir que não houve nada, ou descarregar tudo de uma vez.'},
  {id: 'desculpa', nome: 'Pediu desculpa ou explicou', saber: 'Ele reconheceu. O que vale agora é se a atitude muda.', fazer: 'Aceite a explicação sem prometer que está tudo resolvido.',
    falar: ['Obrigada por explicar. Me ajuda muito quando você avisa antes.', 'Entendi. Vamos combinar um aviso quando for assim?'], evitar: 'Voltar ao assunto várias vezes no mesmo dia.'},
  {id: 'calma', nome: 'Falou em ir com calma', saber: 'Não é sim nem não. "Calma" pode significar coisas diferentes.', fazer: 'Pergunte uma vez o que muda na prática.',
    falar: ['Tudo bem ir com calma. O que isso muda na prática pra você?', 'Ok. Só quero entender: a gente continua se vendo?'], evitar: 'Aceitar sem saber o que é, ou pressionar por um rótulo na hora.'},
  {id: 'seco', nome: 'Respondeu seco', saber: 'Uma resposta curta. Pode ser pressa, cansaço ou distância.', fazer: 'Não puxe assunto para consertar o clima.',
    falar: ['Tô te achando mais distante. Quando quiser conversar, me fala.', 'Beleza. Depois a gente se fala.'], evitar: 'Encher de perguntas ou responder mais seco de propósito.'},
  {id: 'grosso', nome: 'Foi grosso ou te culpou', saber: 'O tom dele foi esse. Você não precisa responder agora.', fazer: 'Encerre a conversa e volte só se houver respeito.',
    falar: ['Assim não quero conversar. A gente fala com calma outra hora.', 'Não gostei do jeito. Depois conversamos.'], evitar: 'Pedir desculpa para acabar logo, ou revidar.'},
  {id: 'ultima', nome: 'Chamou em cima da hora ou de madrugada', saber: 'Ele quer agora. Isso não diz o quanto quer depois.', fazer: 'Só vá se você também quer e não vai se sentir usada amanhã.',
    falar: ['Hoje não rola. Se quiser, marca um dia.', 'Gosto de te ver, mas prefiro combinar antes.'], evitar: 'Largar o que estava fazendo por medo de ele não chamar de novo.'},
  {id: 'carinho', nome: 'Foi carinhoso de repente', saber: 'Ele foi carinhoso agora. Uma vez ainda não é padrão.', fazer: 'Aproveite sem esquecer o que você precisa.',
    falar: ['Gostei de ouvir isso. Sinto falta quando some.', 'Que bom. Eu também gosto quando é assim.'], evitar: 'Apagar o seu critério porque hoje foi bom.'},
  {id: 'conversar', nome: 'Pediu para conversar', saber: 'Há um assunto. Você ainda não sabe qual.', fazer: 'Combine quando e onde, e durma antes se estiver agitada.',
    falar: ['Pode sim. Hoje à noite ou amanhã?', 'Claro. Prefiro por ligação ou pessoalmente.'], evitar: 'Adivinhar o fim antes de ouvir.'},
  {id: 'outra', nome: 'Você viu algo sobre outra pessoa', saber: 'Só o que você viu de fato. O resto é suposição.', fazer: 'Pare de procurar. Se precisar saber, pergunte uma vez.',
    falar: ['Preciso entender uma coisa: a gente está ficando só um com o outro?', 'Vi uma coisa que me deixou insegura. Podemos falar?'], evitar: 'Investigar perfil, mandar print ou acusar.'}
];
export const porId = id => SITUACOES.find(s => s.id === id);

const PADROES = [
  ['grosso', /\b(chata|louca|surtad|que saco|dramatic|drama|cobra demais|cobranca|enche|encheu|culpa (e )?(sua|tua)|me deixa em paz|para de)/],
  ['calma', /\b(com calma|ir (mais )?devagar|sem pressa|nao (quero|to pronto|estou pronto)( pra| para)?( um| nada)? ?(serio|compromisso|rotulo|namoro|relacionamento)|preciso (de )?(um )?(tempo|espaco)|nao e voce)/],
  ['desculpa', /\b(desculpa|desculpe|perdao|foi mal|mals|sumi porque|semana (foi |ta |esta )?(pesada|corrida|punk|dificil)|(tava|estava|ando|to) (muito )?(corrido|enrolado|ocupado|atolado|sem cabeca|sem tempo)|nao (vou|vai) (conseguir|dar|poder)|desmarcar|remarcar)/],
  ['conversar', /\b(precis(a|amos|o) (muito )?(conversar|falar)|podemos (conversar|falar)|quero (conversar|falar) com|temos que (conversar|falar))/],
  ['ultima', /\b((ta|esta|tu ta) (acordada|em casa|por ai)|vem (aqui|pra ca|ca)|to (ai|perto|na area)|agora\?|hoje (a noite)?\?|passa aqui|posso ir ai|bora hoje)/],
  ['carinho', /(saudade|sdds|te adoro|te amo|amo voce|gosto (muito )?de (voce|vc|ti)|penso em (voce|vc|ti)|pensei em (voce|vc|ti)|linda|gata|❤|😍|🥰|😘)/],
  ['voltou', /^\s*(oi+|oie|e ai|eae|opa|ola|sumida|bom dia|boa (noite|tarde)|tudo (bem|bom|certo)|como (voce |vc )?(ta|esta|vai))\b/],
  ['seco', /^\s*(ok|blz|beleza|sim|s|nao|n|hum+|k+|aham|uhum|pode ser|sla|sei la|ta|tmj|show|top|entendi|👍)[\s.!]*$/]
];

export function lerMensagem(texto) {
  const cru = texto.trim();
  if (!cru) return null;
  // Sem acento e sem letra repetida ("oiii", "saudadeee"), para pegar o jeito que se escreve no celular.
  const t = cru.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/([a-z])\1{2,}/g, '$1');
  return porId(PADROES.find(([, re]) => re.test(t))?.[0] || (t.length < 12 ? 'seco' : null));
}

const ACUSA = /\b(com outr[ao]|tem outr[ao]|outra (pessoa|mulher|menina)|(t[aá]|est[aá]|tava) (me )?(traindo|enganando|mentindo)|mentiros[oa])\b/i;
const COBRA = /\b(de novo|sumiu|some sempre|cad[eê] (voc[eê]|vc)|me ignor\w*|n[aã]o me responde|vai me responder)\b/i;
// A mesma conversa, dita com calma. Só quando a mensagem dela acusa ou cobra.
export const versaoCalma = texto => ACUSA.test(texto) ? porId('outra').falar[0] : COBRA.test(texto) ? porId('sumiu').falar[0] : null;
// Revisão do que ela escreveu, antes de enviar.
export function revisar(texto, hora = new Date().getHours()) {
  const t = texto.trim(), avisos = [];
  if (!t) return avisos;
  if (/\b(voc[eê]|vc) (sempre|nunca)\b/i.test(t)) avisos.push('"Você sempre" ou "você nunca" soa como acusação. Fale do fato de agora.');
  if ((t.match(/\?/g) || []).length > 1) avisos.push('São várias perguntas. Deixe só a mais importante.');
  if (t.length > 280) avisos.push('Está longa. Três frases costumam ser lidas até o fim.');
  if (ACUSA.test(t)) avisos.push('Falar de outra pessoa sem saber soa como acusação. Se precisa saber, pergunte uma vez, sem adivinhar.');
  if (COBRA.test(t)) avisos.push('"De novo", "sumiu" e "cadê você" soam como cobrança. Diga o que fez falta.');
  if (/\b(desculpa|perd[aã]o)\b/i.test(t)) avisos.push('Você está pedindo desculpa. Confira se há mesmo algo para desculpar.');
  if (/\b(se (voc[eê]|vc) n[aã]o|ent[aã]o esquece|tanto faz|deixa pra l[aá]|some de vez)/i.test(t)) avisos.push('Isso soa como ultimato ou teste. Diga o que você quer.');
  if (hora >= 23 || hora < 6) avisos.push('É tarde. A mesma mensagem amanhã cedo costuma sair melhor.');
  if (!avisos.length) avisos.push('Está curta e clara. Se ainda quiser mandar daqui a dez minutos, mande.');
  return avisos;
}

export const ATIVIDADES = [
  'Escreva o que ele fez hoje, só o que dá para ver. Depois, o que você concluiu.',
  'Respire contando quatro para entrar e seis para sair, por três minutos.',
  'Liste três coisas suas que não dependem dele.',
  'Mande uma mensagem para uma amiga sobre outro assunto.',
  'Silencie a conversa por duas horas e marque o que você fez nelas.',
  'Escreva a mensagem que você quer mandar e não mande.',
  'Caminhe dez minutos sem levar o celular na mão.',
  'Anote um dia em que você se sentiu tranquila. O que havia nele?',
  'Complete: "eu me sinto querida quando...".',
  'Releia o que você não aceita. Continua valendo?',
  'Arrume um canto pequeno do seu quarto.',
  'Ouça uma música inteira sem fazer mais nada.',
  'Escreva o que você diria a uma amiga na sua situação.',
  'Escolha uma coisa boa para fazer amanhã e marque o horário.'
];
