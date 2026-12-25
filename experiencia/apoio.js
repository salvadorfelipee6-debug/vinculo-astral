// Apoio por regras: nada sai do aparelho e nada afirma o que ele sente.
export const RISCO = /me mat|suic|n[aã]o quero (mais )?viver|me machuc|me cortar|me bate|me bateu|amea[cç]|agredi|for[cç]ou|enforc/i;

// [nome, padrão no texto dele, o que dá para ver, versão leve, versão firme]
export const MENSAGENS = [
  ['Me ofendeu ou me culpou', /louca|doida|chata|culpa (é )?sua|para de|enche|sufoc|drama/i, 'Você não precisa responder agora, nem aceitar esse tom.', 'Prefiro conversar outra hora, com calma.', 'Assim eu não converso. Quando der para falar com respeito, me chama.'],
  ['Pediu desculpa ou explicou', /desculpa|foi mal|perd[aã]o|correria|trabalh|ocupad|sem tempo|problema/i, 'Ele deu uma explicação. O que conta é se a atitude muda.', 'Tudo bem, obrigada por explicar. Da próxima me dá um toque?', 'Entendo. Só que sumir sem avisar não funciona pra mim.'],
  ['Falou em ir com calma', /calma|devagar|press[aã]o|sem r[oó]tulo|n[aã]o sei o que quero|confus/i, 'Não é sim nem não. Vale perguntar uma vez.', 'Tudo bem ir com calma. O que isso muda na prática?', 'Posso ir devagar, mas não no escuro. O que você quer com a gente?'],
  ['Chamou como se nada fosse', /sumid|saudade|e a[ií]|^oi|^oie|^ei|bom dia|boa noite|como (vc|voc[eê]) (t[aá]|est)/i, 'Dá para ser leve sem fingir que não houve nada.', 'Oi! Sumido foi você, rs. Tava tudo bem?', 'Oi. Fiquei sem entender o sumiço. Quer me contar?'],
  ['Só mandou meme, figurinha ou reação', /k{2,}|\brs+\b|(ha){2,}|\bmeme\b|figurinha|^[^\p{L}\p{N}]+$/iu, 'É um contato, ainda não é uma conversa.', 'Rsrs, boa. E você, como tá?', 'Legal. Mas queria conversar de verdade quando der.'],
  ['Marcou ou chamou para sair', /\bsair\b|\bbora\b|te ver|passo a[ií]|\bvem\b|vamos (sair|se ver|no |na )|se encontrar|hoje [aà] noite|fim de semana/i, 'Ele propôs algo. Você pode aceitar, negociar ou recusar.', 'Bora. Que horas fica bom?', 'Posso, mas quero conversar sobre os dias sem resposta.'],
  ['Respondeu curto', /^(ok|blz|beleza|sim|n[aã]o|aham|tá|ta|uhum|pode ser)\W*$/i, 'Não precisa puxar assunto para consertar o clima.', 'Beleza. Quando quiser conversar, me fala.', 'Tô sentindo você distante. Aconteceu alguma coisa?'],
  ['Quer conversar', /convers|precisamos falar|te explicar/i, 'Ele abriu espaço. Dá para aceitar e dizer quando você pode.', 'Vamos, sim. Quando fica bom pra você?', 'Vamos. Quero falar sobre os dias sem resposta.'],
  ['Só visualizou', /$a/, 'Visualizar sem responder também informa, mas não diz o motivo.', 'Não mande outra hoje. Se quiser, amanhã: "Tudo bem por aí?"', 'Se passar do seu limite: "Vou entender o silêncio como uma resposta."']
];
export const classificar = texto => MENSAGENS.findIndex(m => m[1].test(texto.trim()));

export const PASSOS_CRISE = [
  ['Respire comigo', 'Solte os ombros. Puxe o ar contando até 4, segure até 4, solte até 6. Três vezes.'],
  ['O que aconteceu de fato?', 'Só o que dava para ver ou ouvir. Ex.: "não respondeu desde as 15h".'],
  ['O que a sua cabeça está dizendo?', 'Escreva do jeito que vier.'],
  ['Que outra explicação existe?', 'Não precisa acreditar nela. Só escreva uma.'],
  ['Escreva a mensagem aqui', 'Nada é enviado. Depois releia como se fosse de uma amiga.']
];
export const CALMA_FE = 'Se a fé te sustenta, faça agora uma oração curta, do seu jeito, pedindo calma para a próxima hora.';

export const CUIDADOS = ['Beba um copo de água e guarde o celular em outro cômodo por 15 minutos.', 'Mande um oi para uma amiga, sem falar dele.', 'Coloque uma música que você gostava antes de conhecer ele.', 'Tome um banho sem levar o celular.', 'Escreva três coisas suas que não dependem dele.', 'Ande por 10 minutos, mesmo que seja no quarteirão.', 'Faça uma coisa pendente que leve 5 minutos.'];

export const PROXIMOS = {
  Conversar: ['Escolha um momento calmo, de preferência por voz ou pessoalmente.', 'Leve um pedido só.', 'Depois, observe o que ele faz na semana seguinte.'],
  'Observar mais': ['Marque uma data: daqui a 14 dias.', 'Anote cada sumiço e cada iniciativa dele.', 'Na data, compare com o seu limite.'],
  'Me afastar': ['Silencie as notificações dele, sem precisar avisar nada hoje.', 'Combine com uma amiga de chamá-la quando der vontade de escrever.', 'Releia o seu limite quando bater saudade. Saudade não é sinal de que deve voltar.'],
  'Ainda não sei': ['Não decidir hoje é permitido.', 'Volte daqui a três dias e olhe seus registros.', 'Pergunte a si mesma: se continuar igual por três meses, como eu fico?']
};
