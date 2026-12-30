// Compatibilidade por área: texto próprio para cada um dos 78 pares de signos.
// Cada linha é "amor|trabalho|família|intimidade". É leitura simbólica, não prevê ninguém.
import {SIGN_NAMES} from '../membros/astro.js';

// Ordem: Áries com Áries até Peixes, depois Touro com Touro em diante, e assim até Peixes com Peixes.
const PARES = `
Paixão que pega rápido e briga que também. Funciona quando cada um aceita perder uma discussão.|Muita iniciativa e pouca paciência. Dividam as frentes para ninguém disputar o comando.|Casa agitada, com opinião alta. Regra clara de quem decide o quê evita desgaste.|Fogo com fogo: desejo direto e sem rodeio. O risco é a pressa apagar o carinho do depois.
Áries quer agora, Touro quer ter certeza. O amor cresce quando um espera e o outro se mexe.|Um começa, o outro sustenta. Ótimo se Áries não atropelar o prazo de Touro.|Touro busca rotina, Áries quebra a rotina. Combinem o que é fixo na semana.|Áries acende rápido, Touro gosta de demorar. Quando Áries desacelera, a química fica forte.
Flerte fácil e assunto que não acaba. Para aprofundar, falem também do que sentem.|Ideias de um, arranque do outro. Precisam de alguém que lembre de terminar.|Ambiente leve e divertido. Faltam, às vezes, combinados sobre dinheiro e tarefas.|Brincadeira e novidade esquentam a relação. Palavra dita no momento certo faz diferença.
Áries vai para cima, Câncer se recolhe. Delicadeza na hora do atrito muda tudo.|Um enfrenta, o outro cuida da equipe. Cuidado com o tom direto demais.|Câncer quer ninho, Áries quer rua. Um tempo de casa marcado acalma os dois.|Câncer precisa de afeto antes; Áries, de atitude. Quando os dois recebem, o encontro é intenso.
Romance grande, cheio de gesto e coragem. Os dois querem ser admirados, então elogiem.|Dupla que puxa projeto para a frente. O problema é quem leva o crédito.|Casa calorosa e orgulhosa. Pedir desculpa primeiro é o treino de vocês.|Química alta e brincalhona. Elogio sincero é o que mais acende Leão, e Áries gosta da conquista.
Áries age por impulso, Virgem repara no detalhe. O carinho aparece quando a crítica diminui.|Um abre caminho, o outro arruma. Funciona bem com funções separadas.|Virgem organiza, Áries bagunça. Dividam a casa por área, não por cobrança.|Ritmos diferentes: um é espontâneo, o outro precisa relaxar primeiro. Confiança destrava Virgem.
Opostos que se puxam: um decide, o outro pondera. O meio do caminho é o lugar de vocês.|Áries fecha, Libra negocia. Juntos resolvem o que sozinhos travariam.|Libra quer paz, Áries fala na lata. Conversar sem plateia ajuda.|Atração forte entre contrários. Clima e conquista contam para Libra; iniciativa conta para Áries.
Intensidade dos dois lados, com ciúme por perto. Verdade inteira é o que segura.|Coragem e estratégia. Rendem muito quando confiam, e travam quando competem.|Discussão em casa pode ficar pesada. Pausa combinada antes de falar o que machuca.|Desejo muito forte e direto. Escorpião quer entrega, não só o momento.
Aventura, riso e espaço. O namoro anda bem enquanto há novidade.|Otimismo de sobra e detalhe de menos. Revisem antes de prometer.|Família que viaja e improvisa. Contas e horários pedem um combinado.|Leve, quente e sem cerimônia. Experimentar juntos mantém a chama.
Áries quer resposta já, Capricórnio responde quando tem certeza. Respeitar o tempo aproxima.|Potencial alto e disputa de comando. Áries lança, Capricórnio estrutura.|Um quer liberdade, o outro quer regra. Acordos curtos e cumpridos funcionam.|Capricórnio aquece aos poucos e depois surpreende. Áries precisa não confundir reserva com desinteresse.
Amizade com faísca. Liberdade dos dois lados, desde que haja presença.|Ousadia e invenção. Ótimos para começar coisas novas.|Casa sem muita formalidade. Lembrem de perguntar como o outro está.|Curiosidade e surpresa. Sair do roteiro é o que mais aproxima.
Áries protege, Peixes encanta. Uma resposta seca pesa muito em Peixes.|Um dá direção, o outro dá imaginação. Prazo escrito ajuda os dois.|Cuidado de um, coragem do outro. Peixes precisa de silêncio em casa.|Áries traz o fogo, Peixes traz a entrega. Calma e olhar fazem a diferença.
Amor calmo, leal e de poucos sustos. O perigo é cair na mesmice.|Constância e capricho. Mudanças chegam devagar demais.|Casa farta e estável. Ninguém gosta de ceder no jeito de fazer.|Sensualidade sem pressa, com toque e conforto. Uma novidade de vez em quando renova.
Touro quer presença, Gêmeos quer movimento. Combinem o que é sinal de interesse.|Um fala, o outro entrega. Funciona quando Gêmeos cumpre o combinado.|Ritmos diferentes em casa. Um dia calmo e um dia solto agradam aos dois.|Gêmeos se anima com conversa e variedade; Touro, com pele e tempo. Misturem os dois.
Carinho, comida boa e lealdade. Um dos melhores ninhos, se houver diálogo.|Dupla cuidadosa e confiável. Evitam risco até quando vale a pena.|Família em primeiro lugar. Cuidem para o passado não virar cobrança.|Intimidade terna e segura. Sentir-se amado vem antes de tudo.
Os dois são fiéis e teimosos. Admiração pública de um e constância do outro seguram.|Padrão alto e vaidade. Definam quem decide cada assunto.|Casa bonita e orgulho grande. Gastos podem virar discussão.|Atração forte, com gosto por agrado. Leão quer aplauso, Touro quer demora.
Amor prático, feito de atitudes. Falar do sentimento também precisa entrar na agenda.|Organização e entrega. Uma das duplas mais confiáveis.|Rotina que dá paz. Cuidado com crítica em tom de ajuda.|Vai melhorando com o tempo e a confiança. Conforto e atenção ao detalhe aquecem.
Os dois gostam de beleza e calma. Libra adia conversa, Touro guarda mágoa: falem cedo.|Bom gosto e paciência. Decisões podem ficar paradas.|Ambiente agradável, com brigas silenciosas. Digam o que incomodou no mesmo dia.|Romance, clima e toque. Vênus rege os dois: o prazer é levado a sério.
Opostos magnéticos e possessivos. Quando há confiança, é muito difícil separar.|Persistência dobrada. Também dobra a recusa em mudar de ideia.|Laço forte e silêncios longos. Segredo em casa vira problema.|Uma das químicas mais intensas da roda. Exige confiança e verdade.
Touro quer raiz, Sagitário quer estrada. O amor pede liberdade com hora de voltar.|Um segura o caixa, o outro abre mercado. Útil se houver respeito.|Planos diferentes para o fim de semana. Alternem quem escolhe.|Sagitário quer aventura, Touro quer constância. Curiosidade de um lado e calma do outro.
Relação séria, que constrói. Lembrem de se divertir, não só de planejar.|Excelente para metas longas. Cada um respeita o esforço do outro.|Segurança e responsabilidade. O afeto precisa ser dito, não só provado.|Reservada por fora, quente por dentro. A entrega cresce com os anos.
Touro quer previsibilidade, Aquário quer ar. Ciúme e distância são o ponto sensível.|Um mantém o que dá certo, o outro quer mudar tudo. Testem em pequeno.|Costume contra novidade. Aceitem que cada um tem seu jeito de amar a casa.|Aquário inventa, Touro saboreia. Funciona quando ninguém força o ritmo.
Doçura e romance com pé no chão. Um dos encontros mais gostosos.|Sensibilidade com método. Touro protege Peixes da dispersão.|Casa acolhedora. Evitem resolver tudo calados.|Lenta, envolvente e cheia de afeto. Ambiente calmo faz toda a diferença.
Conversa sem fim e pouca cobrança. Precisam marcar quando é sério.|Cheios de ideias e de abas abertas. Escolham uma e terminem.|Casa falante e bem-humorada. Alguém tem de cuidar do prático.|Jogo de palavras e curiosidade. A mente é o começo de tudo.
Gêmeos brinca, Câncer leva a sério. Explicar a intenção evita mágoa.|Comunicação e cuidado. Bons com pessoas quando se escutam.|Câncer quer todos juntos, Gêmeos quer circular. Um ritual fixo ajuda.|Câncer pede entrega, Gêmeos pede leveza. Carinho e riso na mesma noite.
Namoro animado, social e criativo. Leão quer atenção inteira.|Ótimos para vender e apresentar. Falta quem olhe a planilha.|Casa de festa e visita. Reservem um tempo só de vocês.|Divertida e expressiva. Elogio e novidade mantêm o interesse.
Os dois pensam muito. Sentir sem analisar é o desafio.|Rápidos e detalhistas. Cuidado para não virar correção sem fim.|Muita conversa sobre tarefas. Falem também de afeto.|A cabeça precisa desligar. Conversa franca sobre o que agrada ajuda muito.
Leve, charmoso e companheiro. Decidir o rumo é o que costuma faltar.|Dupla de negociação e texto. Marquem prazo para decidir.|Ambiente gentil, com assunto difícil empurrado. Toquem nele com calma.|Flerte constante e clima bom. Palavra e beleza acendem os dois.
Curiosidade de um, desconfiança do outro. Transparência resolve metade.|Gêmeos coleta, Escorpião aprofunda. Boa investigação em dupla.|Escorpião guarda, Gêmeos conta. Combinem o que é só de vocês.|Atração misteriosa. Escorpião quer intensidade, Gêmeos quer brincar antes.
Opostos que riem juntos. Liberdade é amor, sumiço não.|Ensino, vendas e viagem. Alguém precisa fechar o que abriu.|Casa aberta e cheia de planos. Poucos duram sem agenda.|Espontânea e curiosa. Lugar novo, clima novo.
Capricórnio quer compromisso, Gêmeos quer entender primeiro. Clareza de intenção aproxima.|Um comunica, o outro executa. Funciona com papéis definidos.|Um é sério, o outro é solto. O humor pode amolecer a rigidez.|Começa tímida e melhora com intimidade. Conversar antes solta os dois.
Amizade, ideias e zero sufoco. Para virar par, mostrem sentimento.|Inovação e rede de contatos. Criatividade alta.|Família diferente do padrão, e feliz assim. Presença conta.|Mental e experimental. Vontade de testar o novo em comum.
Encanto e confusão. O que não é dito vira imaginação.|Palavra e sensibilidade. Bom para criar, difícil para cumprir hora.|Carinho com desorganização. Anotem os combinados.|Peixes quer sonho e sentimento, Gêmeos quer variedade. Fantasia une os dois.
Muito afeto e muita memória. Perguntar é melhor que adivinhar.|Equipe que cuida. Levam crítica para o lado pessoal.|Laço familiar fortíssimo. Cuidado para não se fechar do mundo.|Emocional e profunda. Segurança é o que solta o desejo.
Câncer cuida, Leão ilumina. Os dois precisam ouvir que são importantes.|Um lidera, o outro sustenta o clima. Reconheçam isso em voz alta.|Casa generosa e calorosa. Drama cresce quando falta atenção.|Leão traz paixão, Câncer traz ternura. Valorização mútua esquenta.
Cuidado que aparece em detalhe. Amor discreto e sólido.|Atenção e método. Ótima dupla para serviço e saúde.|Lar organizado e protetor. A preocupação pode virar controle.|Gentil e atenciosa. Sem pressa e sem julgamento, flui bem.
Libra quer leveza, Câncer quer profundidade. Digam o que esperam de um namoro.|Diplomacia e intuição. Evitam confronto até tarde demais.|Querem harmonia, mas medem de jeitos diferentes. Um jantar por semana ajuda.|Romântica e delicada. Clima preparado vale mais que ousadia.
Entrega total e leitura de pensamento. Ciúme é o ponto a cuidar.|Faro afiado e lealdade. Guardam rancor de erro antigo.|Proteção intensa. Perdoar é o exercício de vocês.|Muito intensa e emotiva. Corpo e sentimento andam juntos.
Um quer colo, o outro quer mundo. Avisar que vai e que volta muda o jogo.|Sagitário arrisca, Câncer protege. Equilibram se houver conversa.|Distância pesa para Câncer. Fotos, ligações e data de volta.|Ritmos distintos. Afeto primeiro, aventura depois.
Opostos que se completam: lar e futuro. Funciona quando ninguém é só o provedor.|Gestão e cuidado. Boa parceria de negócio de família.|Tradição e responsabilidade. Separem tempo sem dever nenhum.|Capricórnio se solta com confiança, Câncer também. Constância vira desejo.
Câncer quer proximidade, Aquário quer espaço. Combinar frequência evita susto.|Um pensa no grupo, o outro em cada pessoa. Complemento útil.|Aquário parece distante, Câncer parece exigente. Traduzam um ao outro.|Precisa de ponte: carinho para um, novidade para o outro.
Um sente o que o outro sente. Lindo, se alguém também puser limite.|Intuição e criação. Falta objetividade em dia de prazo.|Casa de afeto e arte. Cuidem das contas juntos.|Terna e envolvente, quase sem precisar de palavra.
Paixão de filme e dois protagonistas. Revezem o palco.|Brilho e comando em dobro. Separem territórios.|Casa vibrante. O orgulho é o único hóspede difícil.|Calorosa, intensa e generosa. Os dois gostam de ser desejados.
Leão quer declaração, Virgem prova com atitude. Traduzam os gestos.|Um apresenta, o outro garante a qualidade. Ótima dobradinha.|Gasto e economia em disputa. Façam um orçamento de prazer.|Paciência abre Virgem, elogio abre Leão. Peçam o que gostam.
Elegância, festa e romance. Um casal que gosta de ser visto junto.|Liderança com diplomacia. Muito bons com público.|Ambiente bonito e sociável. Guardem um espaço para o assunto sério.|Charmosa e quente. Sedução é parte do dia, não só da noite.
Atração forte e disputa de poder. Ceder não é perder.|Ambição dos dois. Juntos vão longe, contra o outro cansam.|Vontades firmes demais. Decidam por assunto quem tem a palavra.|Magnética e exigente. Desejo alto, ciúme também.
Alegria, coragem e admiração. Um dos pares mais animados.|Visão grande e entusiasmo. Contratem alguém para os detalhes.|Casa de risada e passeio. Disciplina é o ponto fraco.|Quente e aventureira. Raramente falta vontade.
Leão quer calor agora, Capricórnio demonstra devagar. O tempo mostra a lealdade.|Carisma com estratégia. Respeito é essencial.|Status e dever pesam nas escolhas. Lembrem do carinho simples.|Melhora com confiança. Admiração pelo que o outro conquistou acende.
Opostos: coração e razão. A amizade é a cola.|Palco e bastidor de ideias. Criam coisas fora do comum.|Um quer exclusividade, o outro é do mundo. Marquem o tempo de vocês.|Faísca de contrários. Novidade com atenção verdadeira.
Encantamento e generosidade. Peixes não pode virar só plateia.|Criação artística em alta. Falta pé no chão.|Casa afetuosa. Digam quando precisarem de ajuda.|Leão conduz, Peixes se entrega. Romance alimenta o resto.
Amor de cuidado e conversa prática. Relaxem a régua.|Precisão em dobro. Perfeccionismo atrasa entrega.|Tudo no lugar, até demais. Deixem uma bagunça permitida.|Discreta e atenta. Fica ótima quando a autocrítica sai do quarto.
Virgem aponta, Libra suaviza. Gentileza na crítica faz o par durar.|Análise e acordo. Boa dupla para contratos e detalhes.|Ordem e harmonia. Indireta não resolve, frase clara sim.|Estética e cuidado. Ambiente agradável solta os dois.
Profundidade com lealdade. Poucas palavras, muito entendimento.|Investigadores natos. Resolvem o que ninguém resolveu.|Privacidade respeitada. Cuidem da desconfiança.|Começa contida e fica intensa. Confiança é a chave.
Um repara, o outro generaliza. Rir das diferenças salva.|Sagitário sonha, Virgem faz o plano. Útil quando se escutam.|Organização contra improviso. Poucas regras, mas cumpridas.|Sagitário traz ousadia, Virgem traz atenção. Aprendem um com o outro.
Parceria séria e confiável. O amor aparece no que se faz.|Dupla de ouro para trabalho: prazo, qualidade e meta.|Lar estável. Agendem diversão para não virar empresa.|Sem pressa e cuidadosa. Cresce com a convivência.
Virgem quer rotina, Aquário quer surpresa. Mentes que se respeitam.|Método e invenção. Um testa o que o outro imagina.|Cada um no seu jeito. Espaço pessoal é necessário.|Precisa de conversa aberta. Curiosidade compensa a reserva.
Opostos: cuidado e sonho. Ternura quando ninguém tenta consertar o outro.|Peixes imagina, Virgem executa. Excelente se houver gratidão.|Um organiza, o outro acolhe. Ambos se doam demais.|Toque atento e entrega emocional. Um equilíbrio bonito.
Gentileza e romance. Falta quem diga o que não gostou.|Ótimo clima e decisões lentas. Definam um desempate.|Casa de paz e boa conversa. Conflito escondido cresce.|Suave, sensual e combinada. Perguntar o que o outro quer anima.
Libra flerta por educação, Escorpião leva a sério. Deixem os limites claros.|Charme e estratégia. Negociam muito bem juntos.|Um quer leveza, o outro verdade crua. Dosem.|Sedução e mistério. A tensão entre os dois esquenta.
Companhia alegre, com liberdade. Bons amigos que namoram.|Público, viagem e ideia. Vendem qualquer projeto.|Casa sociável. Dinheiro precisa de atenção.|Divertida e sem peso. Clima de viagem ajuda sempre.
Libra quer romance, Capricórnio quer futuro. Mostrem os dois.|Imagem e estrutura. Parceria de negócio promissora.|Aparência e dever na frente. Perguntem como o outro está por dentro.|Libra aquece o clima, Capricórnio sustenta. Elogio solta a reserva.
Conversa brilhante e respeito ao espaço. Um dos pares mais fáceis.|Colaboração natural. Projetos coletivos fluem.|Família amiga, justa e aberta. Emoção também merece vez.|Criativa e leve. A ligação mental acende o corpo.
Delicadeza dos dois lados. Indecisão dupla pede coragem.|Arte e atendimento. Precisam de prazo firme.|Ambiente suave. Evitam problema até ele crescer.|Romântica e sonhadora. Música e clima fazem diferença.
Tudo ou nada. Confiança é o que separa amor de guerra.|Foco assustador. Disputa de controle derruba.|Laço profundo e segredos guardados. Falar cura.|Intensidade máxima. Exige respeito aos limites de cada um.
Escorpião quer exclusividade, Sagitário quer horizonte. Honestidade sem crueldade.|Aprofundar e expandir. Bons se não competirem.|Franqueza de um fere o outro. Escolham o momento.|Paixão e aventura. A química é forte, a calma é rara.
Lealdade e ambição. Par discreto e muito firme.|Estratégia de longo prazo. Poucos os param.|Proteção e responsabilidade. Falem de medo, não só de plano.|Reservada em público, intensa a dois.
Atração de mundos distintos. Controle não funciona com nenhum dos dois.|Profundidade e inovação. Teimosia nas duas pontas.|Aquário quer explicar, Escorpião quer sentir. Tentem os dois.|Imprevisível e elétrica. Funciona com liberdade combinada.
Conexão profunda, quase sem palavras. Cuidado para não se isolar.|Intuição forte. Criação e cuidado em alta.|Acolhimento total. Alguém precisa trazer o prático.|Uma das entregas mais completas: corpo, sonho e sentimento.
Aventura a dois e pouca raiz. Escolham ficar de propósito.|Entusiasmo em dobro. Terminar é o desafio.|Casa de malas prontas. Contas em dia evitam susto.|Solta, alegre e quente. Rotina é o único inimigo.
Sagitário aposta, Capricórnio calcula. Admiração mútua segura.|Visão e execução. Grande dupla se houver paciência.|Otimismo contra cautela. Decidam juntos o que é risco.|Um é espontâneo, o outro gradual. Humor quebra o gelo.
Liberdade e amizade. Amor sem coleira, com presença combinada.|Ideias grandes e causas. Inspiram os outros.|Família aberta e pouco formal. Datas importantes merecem lembrete.|Curiosa e sem tabu de conversa. Novidade é o combustível.
Sagitário fala na lata, Peixes sente fundo. Suavidade muda tudo.|Fé no projeto e criatividade. Faltam números.|Generosidade dos dois. Limite com os de fora ajuda.|Aventura com sentimento. Quando há ternura, encanta.
Compromisso sólido e afeto contido. Digam o que sentem.|Disciplina máxima. Lembrem de descansar.|Casa bem cuidada e um pouco séria. Riso é necessário.|Paciente e constante. Fica melhor com o tempo.
Capricórnio quer plano, Aquário quer liberdade. Respeito é a ponte.|Estrutura e futuro. Um moderniza o outro.|Regra e exceção. Negociem sem querer converter.|Reserva e experimento. Curiosidade paciente funciona.
Capricórnio dá chão, Peixes dá colo. Um par que se cura.|Meta com inspiração. Muito boa combinação.|Segurança e sensibilidade. Ninguém deve carregar tudo.|Calor que vem da confiança. Firmeza e entrega.
Amigos acima de tudo. Romance precisa ser lembrado.|Laboratório de ideias. Falta rotina.|Cada um com seu espaço e muito respeito. Abraço também vale.|Livre e inventiva. O desejo começa na conversa.
Aquário pensa no mundo, Peixes sente o mundo. Presença é o que une.|Invenção e imaginação. Organizem o calendário.|Casa solidária. Cuidem de vocês antes dos outros.|Sonho e experimento. Carinho evita que pareça distância.
Romance sem fronteira. Falem do real, não só do ideal.|Muita inspiração e pouco relógio. Criem rotina.|Ternura e compaixão. Alguém precisa dizer não.|Fusão emocional. Delicada, intensa e imaginativa.
`.trim().split('\n');

export const AREAS = ['Amor', 'Trabalho', 'Família', 'Intimidade'];
// Posição do par (a, b) na lista, sem depender de quem é quem.
export function porArea(a, b) {
  const [i, j] = a <= b ? [a, b] : [b, a];
  return PARES[i * 12 - i * (i - 1) / 2 + (j - i)].split('|');
}

// Amor é aberto; as outras três pedem a trilha. h é o criador de elementos da página.
export function blocoAreas(h, meu, dele, liberado, liberar) {
  const textos = porArea(meu, dele);
  return h('section', {class: 'areas'},
    h('h2', null, `${SIGN_NAMES[meu]} com ${SIGN_NAMES[dele]}`),
    AREAS.map((nome, k) => {
      const aberta = liberado || k === 0;
      return h('div', {class: aberta ? 'area' : 'area fechada'},
        h('h3', null, `${aberta ? '✦' : '🔒'} ${nome}`),
        h('p', null, aberta ? textos[k] : k === 3 ? 'A química de vocês dois: o que acende e o que esfria.' : k === 1 ? 'Como vocês funcionam juntos no dia a dia e no dinheiro.' : 'Como seria dividir casa, rotina e parentes.'));
    }),
    !liberado && h('button', {type: 'button', class: 'principal pulsa', onclick: liberar}, 'Ver a compatibilidade completa · R$ 27,90'),
    h('p', {class: 'suave'}, 'Leitura simbólica dos signos, para refletir.'));
}
