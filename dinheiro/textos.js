// Textos da trilha de dinheiro. Leitura astrológica para reflexão: sem promessa de ganho e sem indicar investimento.
// Ordem dos signos: Áries ... Peixes. [talento no trabalho (Sol), como gasta (Vênus), onde trava (Marte)]
export const SIGNOS = [
  ['começar o que ninguém teve coragem de começar','compra no impulso, principalmente o que é novo','larga no meio quando o resultado demora'],
  ['construir com paciência e entregar bem feito','gasta com conforto e qualidade','demora a mudar mesmo quando já não serve'],
  ['comunicar, explicar e conectar gente','gasta em várias coisas pequenas que somam','começa muitas frentes ao mesmo tempo'],
  ['cuidar de pessoas e perceber o que elas precisam','compra para agradar quem ama','tem dificuldade de cobrar o que vale'],
  ['liderar, apresentar e dar brilho ao que faz','gasta para se sentir especial','espera reconhecimento antes de pedir'],
  ['organizar, revisar e melhorar processos','pesquisa muito e gasta com o útil','adia até ficar perfeito'],
  ['negociar, mediar e fazer ficar bonito','gasta com aparência e programas','demora a decidir e perde a hora'],
  ['investigar a fundo e resolver o que é difícil','alterna controle total e compra por emoção','guarda o plano só para si e não pede ajuda'],
  ['vender uma ideia e enxergar longe','gasta com experiências sem olhar a conta','promete mais do que o tempo permite'],
  ['planejar, cumprir prazo e assumir responsabilidade','segura o gasto, às vezes até com você','carrega tudo sozinha e cansa'],
  ['inventar jeito novo de fazer','gasta com tecnologia e novidades','perde o interesse na rotina que paga as contas'],
  ['criar, imaginar e acolher','gasta para aliviar o que sente','evita olhar os números']
];
export const METAS = [
  ['guardar','Fazer o dinheiro sobrar'], ['vender','Vender ou abrir meu negócio'], ['emprego','Crescer no emprego'], ['rumo','Descobrir meu caminho']
];
const BASE = [
  'Anote tudo o que gastar hoje, até o café.', 'Olhe o extrato da semana e circule três gastos que você não lembrava.', 'Liste as contas fixas e a data de cada uma.', 'Escreva quanto entra por mês, somando tudo.', 'Separe o que é precisar do que é querer na lista de ontem.', 'Escolha um gasto pequeno para pausar por 7 dias.', 'Releia suas anotações e diga em uma frase para onde vai o dinheiro.',
  'Cancele ou pause uma assinatura que não usa.', 'Antes de comprar hoje, espere 24 horas.', 'Se houver conta atrasada, pergunte ao credor as condições para acertar.', 'Faça uma refeição com o que já tem em casa.', 'Separe um valor pequeno, qualquer um, assim que o dinheiro entrar.', 'Combine com alguém de confiança contar sua meta.', 'Compare a semana 2 com a semana 1.'
];
const METAS_TEXTO = {
  guardar: ['Dê um nome ao que você quer guardar.', 'Defina um valor possível por semana.', 'Deixe esse valor separado da conta do dia a dia.', 'Venda ou doe uma coisa parada.', 'Planeje as compras da semana antes de sair.', 'Escolha um dia sem gasto.', 'Reveja uma conta que dá para renegociar.', 'Guarde hoje, mesmo que pouco.'],
  vender: ['Escreva o que você sabe fazer e alguém pagaria.', 'Pergunte a três pessoas qual problema delas isso resolve.', 'Calcule o custo de fazer uma unidade ou um atendimento.', 'Defina um preço que cubra o custo e o seu tempo.', 'Mostre para uma pessoa e peça opinião sincera.', 'Publique uma foto ou um texto oferecendo.', 'Faça a primeira oferta direta a alguém.', 'Anote o que perguntaram e melhore a oferta.'],
  emprego: ['Liste três coisas que você resolveu no trabalho este mês.', 'Descubra o que sua chefia mais cobra.', 'Escolha uma habilidade que a vaga acima pede.', 'Estude 20 minutos dessa habilidade.', 'Peça um retorno sobre o seu trabalho.', 'Atualize seu currículo com um resultado concreto.', 'Ofereça ajuda em algo que dê visibilidade.', 'Marque a conversa sobre crescimento e leve seus resultados.'],
  rumo: ['Escreva o que você fazia quando perdia a hora.', 'Liste o que as pessoas pedem sua ajuda para fazer.', 'Escolha duas áreas para testar, não para decidir.', 'Procure três vagas e anote o que pedem.', 'Converse com alguém que trabalha em uma delas.', 'Faça uma aula ou vídeo curto da área.', 'Compare as duas: qual deu vontade de voltar?', 'Escolha o próximo teste de 30 dias.']
};
const FECHO = ['Releia a meta que você escolheu.', 'Repita a tarefa que mais rendeu.', 'Conte para alguém o que você já fez.', 'Separe de novo um valor, como na semana 2.', 'Tire uma coisa do caminho: um app, um grupo, uma desculpa.', 'Escreva o que mudou desde o dia 1.', 'Planeje os próximos 30 dias em três linhas.', 'Comemore sem gastar.'];
export const plano = meta => [...BASE, ...METAS_TEXTO[meta].flatMap((t, i) => [t, FECHO[i]])];
