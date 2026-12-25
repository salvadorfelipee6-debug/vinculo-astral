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

// Quatro toques sobre o comportamento dela. A primeira resposta dá o nome do padrão.
export const PERGUNTAS = [
  {t: 'Quando ele demora, o que você faz primeiro?', o: ['Releio a conversa', 'Mando outra mensagem', 'Finjo que não ligo', 'Perco a vontade de tudo']},
  {t: 'O que passa pela sua cabeça?', o: ['Fiz algo errado', 'Ele perdeu o interesse', 'Tem outra pessoa', 'Não sei o que pensar']},
  {t: 'Quando ele volta, você...', o: ['Age como se nada fosse', 'Fica fria para ele sentir', 'Cobra explicação', 'Pergunta com calma']},
  {t: 'O que você mais quer agora?', o: ['Que ele me procure', 'Entender o que a gente é', 'Parar de sofrer com isso', 'Decidir se continuo']}
];

// Na ordem das respostas da primeira pergunta.
export const PADROES = [
  {nome: 'A que procura o erro', texto: 'Você volta nas mensagens para achar onde falhou. É um jeito de tentar ter controle quando falta resposta.',
    agir: 'Escreva em uma linha o que ele fez e, em outra, o que você concluiu. Trate a segunda como pergunta e feche a conversa antiga até amanhã.'},
  {nome: 'A que corre atrás da resposta', texto: 'Você age rápido para a espera acabar. O alívio vem na hora, e a dúvida volta se ele demora de novo.',
    agir: 'Antes da segunda mensagem, espere dez minutos com o celular longe. Se ainda quiser falar, mande uma só, dizendo o que você precisa.'},
  {nome: 'A que veste armadura', texto: 'Você mostra que não liga para não ficar exposta. Ele enxerga a armadura e não fica sabendo do que faz falta.',
    agir: 'Troque o silêncio de defesa por uma frase simples: "Senti sua falta esses dias". Uma vez, sem explicar demais.'},
  {nome: 'A que se apaga', texto: 'Quando ele esfria, o resto perde a graça. O silêncio dele passa a ocupar um espaço que é seu.',
    agir: 'Marque hoje uma coisa só sua, com hora: alguém para ver, um lugar para ir. Faça mesmo sem vontade e repare como sai de lá.'}
];
export const AO_VOLTAR = [
  'Quando ele volta, você deixa passar. Assim ele não fica sabendo que o sumiço pesou.',
  'Quando ele volta, você esfria também. Os dois acabam esperando o outro ceder.',
  'Quando ele volta, você cobra. Querer explicação é justo; um pedido costuma ser mais ouvido que uma cobrança.',
  'Quando ele volta, você pergunta com calma. Isso é um bom ponto de partida: agora repare se a atitude muda.'
];
export const OBJETIVO = [
  'Você quer que ele procure. Deixe um espaço para isso acontecer e conte quantas vezes a iniciativa parte dele.',
  'Você quer saber o que vocês são. Essa pergunta se faz uma vez, com calma, de preferência fora da briga.',
  'Você quer parar de sofrer. Comece por não decidir nada no auge da ansiedade.',
  'Você quer decidir. Escreva o que você não aceita e compare com o que tem acontecido nas últimas semanas.'
];

// Tendência de cada signo (Áries ... Peixes): a pergunta para conferir e o jeito de agir. É hipótese, não retrato dele.
export const ELE = [
  {t: 'Ele costuma se irritar quando a conversa demora a se resolver?', agir: 'Com Áries, costuma ajudar ir direto ao ponto, em poucas frases, e deixar o assunto esfriar se subir o tom.'},
  {t: 'Ele demora a mudar de ideia quando fica chateado?', agir: 'Com Touro, costuma ajudar calma e constância: diga uma vez e dê tempo, sem pressionar por resposta imediata.'},
  {t: 'Ele responde curto ou muda de assunto quando a conversa pesa?', agir: 'Com Gêmeos, costuma ajudar uma conversa leve e uma pergunta concreta, em vez de um texto longo.'},
  {t: 'Ele se recolhe quando se sente magoado, sem dizer o motivo?', agir: 'Com Câncer, costuma ajudar mostrar que é seguro falar: pergunte como ele está antes de dizer o que faltou.'},
  {t: 'Ele se fecha quando sente que foi criticado?', agir: 'Com Leão, costuma ajudar começar pelo que foi bom e depois dizer o que você precisa, sem plateia.'},
  {t: 'Ele some para organizar a cabeça antes de falar?', agir: 'Com Virgem, costuma ajudar um pedido específico e prático: o que você quer que ele faça e quando.'},
  {t: 'Ele adia a resposta para não ter de decidir ou brigar?', agir: 'Com Libra, costuma ajudar oferecer duas opções claras e dizer que discordar não é briga.'},
  {t: 'Ele fica em silêncio quando desconfia de alguma coisa?', agir: 'Com Escorpião, costuma ajudar falar a verdade sem jogo. Testar de volta tende a fechar mais a porta.'},
  {t: 'Ele se afasta quando se sente preso ou muito cobrado?', agir: 'Com Sagitário, costuma ajudar leveza e espaço, deixando claro o mínimo que você precisa.'},
  {t: 'Ele some no trabalho ou nas obrigações quando algo aperta?', agir: 'Com Capricórnio, costuma ajudar combinar um momento para conversar e observar se ele cumpre.'},
  {t: 'Ele esfria quando percebe cobrança?', agir: 'Com Aquário, costuma ajudar falar como amiga primeiro e dizer o que você quer sem exigir na hora.'},
  {t: 'Ele foge da conversa para não te decepcionar?', agir: 'Com Peixes, costuma ajudar delicadeza e clareza juntas: diga o que precisa e peça um sim ou não.'}
];
export const ELE_OPCOES = ['É bem assim', 'Às vezes', 'Não parece ele'];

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

// Conversa simulada na oferta. O impulso segue o que ela faz quando ele demora (1ª pergunta)
// e a mensagem enviada segue o que ela faz quando ele volta (3ª). A resposta dele nunca aparece.
export const IMPULSO = [
  'fiz alguma coisa errada? fiquei relendo aqui e não entendi',
  'oi?? você viu o que eu mandei?',
  'ah, tudo bem. também tô super ocupada',
  'nem tô conseguindo fazer nada hoje'
];
export const COM_CALMA = [
  'oi! bom falar com você. esses dias sem notícia me deixaram meio perdida. da próxima me avisa?',
  'quase te respondi seca, mas a verdade é que senti sua falta',
  'não quero te cobrar. só queria um aviso quando você precisar sumir um pouco',
  'senti você mais distante esses dias. tá tudo bem aí?'
];

