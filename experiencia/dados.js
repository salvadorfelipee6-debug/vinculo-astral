// Textos da entrada grátis e do dia 1. Voz: estrategia/11-guia-de-voz.md.
export const CAPITAIS = [['Aracaju (SE)',-10.91,-37.07],['Belém (PA)',-1.46,-48.50],['Belo Horizonte (MG)',-19.92,-43.94],['Boa Vista (RR)',2.82,-60.67],['Brasília (DF)',-15.79,-47.88],['Campo Grande (MS)',-20.47,-54.62],['Cuiabá (MT)',-15.60,-56.10],['Curitiba (PR)',-25.43,-49.27],['Florianópolis (SC)',-27.59,-48.55],['Fortaleza (CE)',-3.73,-38.53],['Goiânia (GO)',-16.69,-49.26],['João Pessoa (PB)',-7.12,-34.86],['Macapá (AP)',0.03,-51.07],['Maceió (AL)',-9.67,-35.74],['Manaus (AM)',-3.12,-60.02],['Natal (RN)',-5.79,-35.21],['Palmas (TO)',-10.18,-48.33],['Porto Alegre (RS)',-30.03,-51.23],['Porto Velho (RO)',-8.76,-63.90],['Recife (PE)',-8.05,-34.88],['Rio Branco (AC)',-9.97,-67.81],['Rio de Janeiro (RJ)',-22.91,-43.17],['Salvador (BA)',-12.97,-38.50],['São Luís (MA)',-2.53,-44.30],['São Paulo (SP)',-23.55,-46.63],['Teresina (PI)',-5.09,-42.80],['Vitória (ES)',-20.32,-40.34]].map(([name,lat,lon])=>({name,lat,lon}));

// Ordem dos signos: Áries ... Peixes. [como você se mostra, o que sente por dentro, como se aproxima no amor, quando se afasta]
export const SIGNOS = [
  ['direta e cheia de iniciativa','sente rápido e forte, e quer resolver na hora','gosta de conquista e de resposta clara','costuma ficar impaciente e encerrar o assunto'],
  ['calma e constante','precisa de segurança para relaxar','demonstra com presença e cuidado concreto','tende a se calar e demorar a ceder'],
  ['curiosa e comunicativa','processa o que sente conversando','se aproxima pela conversa e pela leveza','costuma responder curto quando a conversa pesa'],
  ['acolhedora e sensível','guarda o que sente e lembra de tudo','cuida e quer ser cuidada','tende a se recolher quando se sente magoada'],
  ['calorosa e generosa','precisa se sentir vista','ama com entusiasmo e gosto por demonstração','pode se fechar quando o orgulho é tocado'],
  ['observadora e prática','analisa antes de se entregar','demonstra ajudando nos detalhes','tende a se distanciar para organizar os pensamentos'],
  ['gentil e conciliadora','busca equilíbrio e evita briga','valoriza parceria e delicadeza','pode adiar a resposta para não decidir'],
  ['intensa e reservada','sente fundo e testa antes de confiar','quer verdade e entrega','costuma sumir em silêncio quando desconfia'],
  ['espontânea e otimista','precisa de ar e de novidade','se aproxima pela aventura e pelo riso','tende a escapar quando se sente presa'],
  ['séria e responsável','controla a emoção para não se expor','demonstra com compromisso e tempo','costuma se refugiar no trabalho'],
  ['independente e original','precisa de espaço para sentir','começa pela amizade e pela troca de ideias','pode esfriar quando há cobrança'],
  ['sonhadora e empática','absorve o clima de quem está perto','é romântica e generosa','tende a se esquivar para não decepcionar']
];

export const PERGUNTAS = [
  {k:'tempo', t:'Há quanto tempo vocês se envolvem?', o:['Menos de 1 mês','De 1 a menos de 6 meses','De 6 meses a menos de 2 anos','2 anos ou mais']},
  {k:'antes', t:'O que aconteceu antes de ele esfriar?', o:['Um momento muito bom','Uma conversa sobre o futuro','Eu cobrei uma resposta','Uma briga','Nada que eu veja'],
    f:['Depois de um momento muito bom','Depois de uma conversa sobre o futuro','Depois que você cobrou uma resposta','Depois de uma briga','Sem um motivo que você consiga ver']},
  {k:'como', t:'Como apareceu? Até duas.', max:2, o:['Demorou a responder','Respondeu seco','Sumiu por dias','Desmarcou o combinado','Ficou frio pessoalmente'],
    f:['demorou a responder','passou a responder seco','sumiu por dias','desmarcou o combinado','ficou frio pessoalmente']},
  {k:'fim', t:'E como ficou?', o:['Voltou como se nada fosse','Só voltou porque procurei','Voltou e explicou','Ainda não voltou'],
    f:['Depois voltou como se nada tivesse acontecido.','Só voltou depois que você procurou.','Depois voltou e explicou o que houve.','E até agora não voltou.']},
  {k:'vezes', t:'Quantas vezes já foi assim?', o:['Foi a primeira','2 ou 3','4 ou mais'], f:['Foi a primeira vez.','Não é a primeira vez.','Isso vem se repetindo.']},
  {k:'pensa', t:'O que passa pela sua cabeça?', o:['Ele perdeu o interesse','Fiz algo errado','Tem outra pessoa','Ele só queria ficar comigo','Comigo é sempre assim','Acabou','Não sei'],
    f:['que ele perdeu o interesse em você','que você fez algo errado','que existe outra pessoa','que ele só queria ficar com você','que com você é sempre assim','que acabou','']},
  {k:'sente', t:'O que vem junto? Até duas.', max:2, o:['Medo','Tristeza','Raiva','Vergonha','Ansiedade','Alívio']},
  {k:'faz', t:'O que você faz? Até duas.', max:2, o:['Mando várias mensagens','Cobro uma explicação','Releio a conversa esperando','Finjo que não ligo','Sumo também','Sigo meu dia'],
    f:['manda várias mensagens','cobra uma explicação','relê a conversa esperando resposta','finge que não liga','some também','segue o seu dia']},
  {k:'falta', t:'O que mais faz falta?', o:['Atenção','Ser aceita','Ser valorizada','Carinho','Poder ser eu'],
    f:['receber atenção','se sentir aceita','se sentir valorizada','receber carinho','poder ser você mesma']},
  {k:'disse', t:'Você já disse a ele o que quer?', o:['Sim, com clareza','Só com indiretas','Não, tenho medo','Ainda não sei o que quero']},
  {k:'semana', t:'Ultimamente, quem puxa conversa e convite?', o:['Mais ele','Os dois','Quase sempre eu']},
  {k:'nota', t:'De 0 a 10, quanta agitação agora?', o:['0','1','2','3','4','5','6','7','8','9','10']}
];

export const LEITURAS = {
  cedo:{nome:'Cedo para saber', texto:'Com pouca história, a cabeça preenche o que falta, quase sempre com o pior.', hoje:'Escreva o que você sabe de fato. O resto pode esperar.'},
  querer:{nome:'Seu querer primeiro', texto:'Quando a gente não sabe o que quer, qualquer silêncio dele vira a resposta.', hoje:'Complete para você: "o que eu gostaria de viver é...".'},
  ciclo:{nome:'O vai e volta', texto:'Ir atrás alivia por alguns minutos. Se a resposta não vem, a angústia volta maior. O sumiço é atitude dele, não culpa sua.', hoje:'Antes de mandar algo, espere 10 minutos e releia.', desenho:'ele se afasta → aperta → você vai atrás → alívio curto'},
  pouco:{nome:'Chega pouco para você', texto:'Esperar muito por um sinal faz o pouco parecer bastante. Isso não diz o que ele sente. Diz o que você está recebendo.', hoje:'Olhe a semana inteira, não só o melhor dia.'},
  naodito:{nome:'Ainda não foi dito', texto:'A indireta protege da rejeição, e também deixa fácil de não ser entendida.', hoje:'Escreva, só para você, a frase que gostaria de dizer.'},
  nenhuma:{nome:'Ainda sem padrão', texto:'Ainda não dá para ver um padrão. Os próximos dias mostram mais que a memória.', hoje:'Repare no que ele faz, sem completar o que falta.'}
};
