// Cartas e revelações. Voz: estrategia/11-guia-de-voz.md (devolver, reconhecer, separar, oferecer).
// Nada aqui afirma o que ele sente ou vai fazer.

// porta: 'sumico' é o caminho principal; 'voce' é a autoestima, que desemboca na mesma trilha.
export const BARALHO = [
  {porta: 'sumico', arte: 'lua', rotulo: 'O silêncio', pergunta: 'Ele some depois de um dia bom. Por que isso mexe tanto com você?'},
  {porta: 'voce', arte: 'sol', rotulo: 'Você', pergunta: 'Quando você começou a se medir pelo tempo que ele leva para responder?'},
  {porta: 'sumico', arte: 'olho', rotulo: 'A mensagem', pergunta: 'Antes de mandar a próxima, o que você ainda não viu?'},
  {porta: 'voce', arte: 'flor', rotulo: 'O seu valor', pergunta: 'O que em você continua inteiro, mesmo sem resposta?'},
  {porta: 'sumico', arte: 'no', rotulo: 'O vai e volta', pergunta: 'Ele volta como se nada fosse. E você, volta igual?'}
];

export const QUANDO_DEMORA = [
  ['Releio a conversa', 'Reler é procurar o ponto em que você errou. Nem sempre existe um.'],
  ['Mando outra mensagem', 'Mandar de novo é tentar acabar logo com a espera. Faz sentido querer isso.'],
  ['Finjo que não ligo', 'Fingir protege por fora e cansa por dentro.'],
  ['Perco a vontade de tudo', 'Quando tudo perde a graça, o silêncio dele está ocupando espaço que é seu.']
];

// Índice do elemento: 0 fogo, 1 terra, 2 ar, 3 água (idx do signo % 4).
export const CARTAS = {
  acorda: {
    titulo: 'O que o silêncio acorda em você',
    elemento: [
      'A vontade de resolver agora. Esperar parece perder, então a mão vai no celular.',
      'A falta de chão. Quando o combinado some, você procura algo firme para segurar.',
      'A cabeça que não para. Você monta cinco explicações e acredita na pior.',
      'O aperto no peito. Você sente antes de entender, e sente como se já fosse despedida.'
    ],
    signo: 1, abre: 'sua Lua', inicio: 'Por dentro, você',
    gancho: 'Mas por que você aceita esperar tanto? A próxima carta responde.'
  },
  aceita: {
    titulo: 'O que você costuma aceitar por carinho',
    elemento: [
      'Migalha com brilho. Uma mensagem animada apaga três dias de frieza.',
      'A promessa de que depois melhora. Você investe, constrói, e custa soltar o que construiu.',
      'A conversa boa no lugar da presença. Se ele fala bonito, você adia a pergunta.',
      'Cuidar sozinha. Você entende o lado dele tão bem que o seu fica para depois.'
    ],
    signo: 2, abre: 'sua Vênus', inicio: 'No amor, você',
    gancho: 'Falta a carta que ele não alcança. Vire a próxima.'
  },
  inteiro: {
    titulo: 'O que em você não depende dele',
    elemento: [
      'Sua coragem de começar. Ela já existia antes dele e continua sua.',
      'Sua constância. Você sabe cuidar do que importa, e você também importa.',
      'Sua curiosidade. O mundo é maior que uma conversa sem resposta.',
      'Sua profundidade. Quem sente assim tem muito a dar, e pode escolher a quem.'
    ],
    signo: 0, abre: 'seu Sol', inicio: 'Você se mostra',
    gancho: 'Se isso é seu, por que o silêncio dele consegue esconder? Vire a próxima.'
  }
};

// A porta escolhida muda só a ordem; as três cartas e a trilha são as mesmas.
export const ORDEM = {sumico: ['acorda', 'aceita', 'inteiro'], voce: ['inteiro', 'acorda', 'aceita']};
// A terceira carta, qualquer que seja, aponta para o que vem depois.
export const GANCHO_FINAL = 'Agora a pergunta prática: o que fazer quando o celular ficar quieto de novo?';
