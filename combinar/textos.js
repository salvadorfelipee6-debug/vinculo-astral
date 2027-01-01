// Os textos de "Vocês dois". Voz (docs: guia de voz): tendência, nunca promessa; signo não explica nem desculpa atitude.
import {SIGN_NAMES} from '../membros/astro.js';
import {SOL} from '../mapa/leituras.js';
import {combinar} from '../signos/dados.js';
import {distancia} from './calculo.js';

// Um veredito por casal, na mesma ordem de signos/areas.js: Áries com Áries até Peixes com Peixes.
const VEREDITOS = `
Ninguém espera ninguém|os dois quererem mandar na mesma hora
Um acende, o outro mantém a chama|a pressa de um atropelar o tempo do outro
Vocês não ficam sem assunto nem sem plano|pular a parte séria
Coragem de um lado, colo do outro|a frase dura que fica guardada
Quando vocês entram, a sala percebe|o orgulho falar primeiro
Um faz, o outro conserta|a ajuda soar como crítica
Um decide, o outro pondera, e isso atrai|a briga que só um quer ter
Vocês não sabem gostar pela metade|o confronto virar prova de força
Juntos, vocês topam antes de perguntar|prometer mais do que cumprem
Vocês dois querem chegar lá|um correr enquanto o outro calcula
Vocês se atraem por quem não obedece|a liberdade virar distância
Um protege, o outro amolece|um falar alto e o outro sumir por dentro
Vocês constroem devagar e para durar|ninguém ceder primeiro
Um traz chão, o outro traz vento|a conversa andar e o combinado ficar parado
Vocês sabem fazer casa um no outro|o conforto esconder o que incomoda
Os dois gostam do que é bom e do que é deles|a teimosia em dose dupla
O carinho de vocês aparece no que é feito|esquecer de dizer
Vocês gostam do que é bonito e do que dá paz|um adiar enquanto o outro espera
A atração entre vocês é de corpo e de silêncio|o cuidado virar posse
Um quer ficar, o outro quer ir ver|um chamar de prisão o que o outro chama de amor
Vocês levam a palavra a sério|a vida virar só obrigação
Dois teimosos com mapas diferentes|cada um esperar que o outro mude
Um segura a mão, o outro amacia o dia|o que dói ficar sem nome
Vocês terminam a frase um do outro|falar de tudo, menos do que sentem
Um explica, o outro sente|a piada chegar na hora errada
Um conta, o outro brilha, e os dois riem|a atenção dividida doer
Duas cabeças que não desligam|analisar até cansar o carinho
A conversa de vocês já é um encontro|deixar a decisão para amanhã
Um pergunta, o outro guarda a resposta|o mistério virar desconfiança
Vocês se divertem até discutindo|os dois escaparem quando fica sério
Um improvisa, o outro planeja|a leveza parecer descaso
Vocês inventam um jeito só de vocês|entender tudo e não sentir junto
Imaginação não falta entre vocês|ninguém dizer o que ficou combinado
Vocês se cuidam antes de pedir|os dois se fecharem na mesma mágoa
Um dá ninho, o outro dá festa|um querer colo quando o outro quer plateia
Vocês cuidam nos detalhes|a preocupação soar como cobrança
Vocês dois querem paz|guardar a mágoa para não estragar o clima
Confiança, entre vocês, vira raiz|a mágoa antiga voltar na briga nova
Um quer voltar para casa, o outro quer a estrada|a saudade de um parecer peso para o outro
Um dá afeto, o outro dá estrutura|um pedir carinho e o outro entregar solução
Um chega perto, o outro precisa de ar|a distância ser lida como desamor
A ternura entre vocês vem fácil|adivinhar em vez de perguntar
Dois sóis no mesmo céu|disputar quem brilha em vez de aplaudir
Um aparece, o outro repara|a crítica chegar antes do elogio
Vocês ficam bem juntos, e sabem disso|cuidar da imagem e esquecer a conversa
Intensidade dos dois lados|ninguém querer dar o braço a torcer
Vocês riem alto e sonham grande|a rotina ficar sem dono
Ambição e respeito aproximam vocês|o trabalho ganhar do carinho
Um quer ser único, o outro trata todo mundo igual|a admiração virar disputa
Um ilumina, o outro encanta|um cobrar presença e o outro se esconder
Vocês reparam no que ninguém vê|procurar defeito onde já está bom
Capricho e delicadeza combinam|um corrigir e o outro só concordar por fora
Pouca conversa fiada, muita lealdade|investigar em vez de perguntar
Um olha o detalhe, o outro olha o horizonte|um parecer chato e o outro, irresponsável
Vocês confiam em quem cumpre|o carinho entrar na lista de tarefas
Método de um lado, invenção do outro|explicar demais e acolher de menos
Um organiza, o outro sonha, e isso se completa|um querer salvar e o outro se perder
Entre vocês tudo é gentil|ninguém dizer o que incomoda
Charme encontra profundidade|um querer leveza quando o outro quer a verdade inteira
Vocês são boa companhia em qualquer lugar|o compromisso ficar subentendido
Elegância e seriedade se respeitam|um esperar romance e o outro mostrar serviço
Vocês se entendem pela cabeça|discutir a relação sem sentir a relação
Romance não falta|os dois fugirem da conversa difícil
Vocês se reconhecem no olhar|os dois testarem em vez de confiar
Um quer o fundo, o outro quer o longe|um apertar quando o outro solta
Vocês não entram em nada para brincar|o silêncio dos dois virar muro
Um sente tudo, o outro pensa em tudo|a frieza de um acender a desconfiança do outro
Vocês se leem sem falar|os dois se calarem ao mesmo tempo
Com vocês sempre tem próxima viagem|ninguém ficar para resolver
Um aposta, o outro garante|um se sentir freado e o outro, sozinho
Vocês se dão espaço, e isso aproxima|o espaço crescer sem ninguém notar
Fé e imaginação puxam vocês|a franqueza de um ferir o outro em silêncio
Vocês sabem esperar pelo que vale|esperar demais para dizer que sentem
Um segue a regra, o outro reescreve|cada um achar que está certo sozinho
Um dá direção, o outro dá sentido|um carregar tudo e o outro pedir desculpa
Vocês são amigos antes de tudo|esquecer de ser casal
Um enxerga o futuro, o outro sente o agora|um explicar o que o outro está chorando
Vocês sonham na mesma língua|os dois se perderem no que poderia ser
`.trim().split('\n').map(l => l.split('|'));
export function veredito(a, b) {
  const [i, j] = a <= b ? [a, b] : [b, a], [bom, risco] = VEREDITOS[i * 12 - i * (i - 1) / 2 + (j - i)];
  return `${bom}. O risco é ${risco}.`;
}
export const DATAS = ['21 mar a 19 abr', '20 abr a 20 mai', '21 mai a 20 jun', '21 jun a 22 jul', '23 jul a 22 ago', '23 ago a 22 set', '23 set a 22 out', '23 out a 21 nov', '22 nov a 21 dez', '22 dez a 19 jan', '20 jan a 18 fev', '19 fev a 20 mar'];

// Como cada signo trava: [um só, os dois].
const TRAVA = [['atropela', 'atropelam'], ['empaca', 'empacam'], ['muda de assunto', 'mudam de assunto'], ['se fecha', 'se fecham'], ['se ofende', 'se ofendem'], ['critica', 'criticam'], ['adia', 'adiam'], ['pressiona', 'pressionam'], ['escapa', 'escapam'], ['endurece', 'endurecem'], ['se distancia', 'se distanciam'], ['foge', 'fogem']];
const ARTIGO = ['o', 'a', 'a', 'o', 'o', 'o', 'a', 'a', 'a', 'a', 'a', 'a'];
// A Lua de cada um: completa "precisa ..." e "quando dói, tende a ...".
export const LUA = [
  ['de resposta rápida', 'resolver na hora'], ['de calma e rotina', 'se calar e esperar'], ['conversar sobre o que sente', 'explicar demais'], ['sentir cuidado', 'se recolher'],
  ['de atenção e reconhecimento', 'fingir que não ligou'], ['entender o que houve', 'procurar o erro'], ['de um clima leve', 'concordar para não brigar'], ['de verdade e confiança', 'guardar e observar'],
  ['de espaço para respirar', 'mudar de ares'], ['de segurança e respeito', 'engolir e seguir'], ['de liberdade para pensar', 'se afastar para entender'], ['de delicadeza', 'sumir por dentro']
];
// Vênus de cada um: o que conquista.
export const VENUS = ['iniciativa', 'presença e toque', 'conversa boa', 'cuidado nos detalhes', 'admiração dita em voz alta', 'ajuda de verdade', 'gentileza', 'entrega e exclusividade', 'riso e novidade', 'compromisso com o tempo', 'amizade e espaço', 'romance e delicadeza'];
const par = (a, b, igual, outro) => a === b ? igual(a) : outro(a, b);
export function puxa(eu, ele) {
  const c = combinar(eu.sun, ele.sun), [i, j] = [eu.sun, ele.sun];
  return [
    i === j ? `Duas vezes ${SOL[i][2]}: ${SIGN_NAMES[i]} com ${SIGN_NAMES[j]}` : `${SOL[i][2][0].toUpperCase()}${SOL[i][2].slice(1)} de ${SIGN_NAMES[i]} com ${ARTIGO[j]} ${SOL[j][2]} de ${SIGN_NAMES[j]}`,
    c.puxa.replace(/\.$/, ''),
    ele.venus == null ? `O que costuma conquistar ${SIGN_NAMES[j]}: ${VENUS[j]}` : par(eu.venus, ele.venus, v => `Os dois se encantam com ${VENUS[v]}`, (v, w) => `Você se encanta com ${VENUS[v]}; ele, com ${VENUS[w]}`)
  ];
}
export function pega(eu, ele) {
  const c = combinar(eu.sun, ele.sun), [i, j] = [eu.sun, ele.sun];
  return [
    i === j ? `${SIGN_NAMES[i]} com ${SIGN_NAMES[j]}: na hora difícil, os dois ${TRAVA[i][1]}` : `${SIGN_NAMES[i]} ${TRAVA[i][0]}, ${SIGN_NAMES[j]} ${TRAVA[j][0]}`,
    c.pega.replace(/\.$/, ''),
    ele.moon == null ? `Quando dói, ${SIGN_NAMES[j]} tende a ${LUA[j][1]}` : par(eu.moon, ele.moon, v => `Quando dói, os dois tendem a ${LUA[v][1]}`, (v, w) => `Quando dói, você tende a ${LUA[v][1]}; ele, a ${LUA[w][1]}`)
  ];
}
const FECHO_LUA = ['Um costuma entender o outro sem legenda.', 'Parece perto, mas o tempo de cada um é outro.', 'Um abre espaço para o outro falar.', 'O que acalma um pode inquietar o outro. Perguntar resolve mais que adivinhar.', 'O ritmo combina: dá para baixar a guarda.', 'Cada um pede carinho de um jeito que o outro não reconhece de cara.', 'Um tem o que falta no outro, e isso aproxima e cansa.'];
const FECHO_VENUS = ['Vocês demonstram do mesmo jeito.', 'O gesto de um pode passar batido para o outro. Vale dizer.', 'Um gosta do jeito do outro gostar.', 'Há faísca, e há gesto mal entendido.', 'O carinho chega sem tradução.', 'O que é prova de amor para um é detalhe para o outro.', 'Atrai justamente por ser diferente.'];
export const lerLua = (a, b) => `${a === b ? `Os dois precisam ${LUA[a][0]}.` : `Você precisa ${LUA[a][0]}; ele, ${LUA[b][0]}.`} ${FECHO_LUA[distancia(a, b)]}`;
export const lerVenus = (a, b) => `${a === b ? `Os dois se encantam com ${VENUS[a]}.` : `Você se encanta com ${VENUS[a]}; ele, com ${VENUS[b]}.`} ${FECHO_VENUS[distancia(a, b)]}`;

// O vai e volta dele, pela Lua (ou pelo Sol, quando só há o signo): [nome, quando esfria, por quê, o que costuma vir depois].
export const VAIVEM = [
  ['O fogo que apaga rápido', 'Quando a conquista vira rotina ou a conversa vira cobrança.', 'Tende a sentir tudo de uma vez e perder o fôlego na mesma velocidade.', 'Se reaparece, costuma ser de repente, sem falar do intervalo.'],
  ['O silêncio que empaca', 'Quando se sente pressionado a decidir.', 'Tende a travar em vez de dizer que não gostou.', 'Pode ficar dias no mesmo lugar, esperando o assunto passar sozinho.'],
  ['O some e puxa assunto', 'Quando a conversa fica séria ou repetida.', 'Tende a fugir do peso mudando de tema.', 'Se reaparece, costuma ser com uma piada, como se nada tivesse acontecido.'],
  ['A concha', 'Quando se magoa e acha que você deveria ter percebido.', 'Tende a se recolher em vez de contar o que doeu.', 'Costuma testar de longe, com um sinal pequeno, antes de falar.'],
  ['O orgulho na porta', 'Quando se sente criticado ou deixado de lado.', 'Tende a esperar que o outro dê o primeiro passo.', 'Costuma mostrar que está ótimo e demorar a admitir que sentiu.'],
  ['A lista em silêncio', 'Quando algo pequeno incomoda e ele não fala.', 'Tende a analisar sozinho e se distanciar para organizar a cabeça.', 'Se reaparece, costuma ser prático: resolve uma coisa e pula a conversa.'],
  ['O talvez sem fim', 'Quando precisa escolher e não quer desagradar.', 'Tende a adiar em vez de dizer não.', 'Costuma responder gentil e vago, e o assunto fica aberto.'],
  ['O sumiço de teste', 'Quando desconfia ou se sente exposto.', 'Tende a se fechar e observar em vez de perguntar.', 'Se reaparece, costuma vir intenso, com a desconfiança ainda ali.'],
  ['A porta entreaberta', 'Quando a relação começa a ter hora e cobrança.', 'Tende a confundir combinado com prisão.', 'Se reaparece, costuma vir leve e com convite, sem falar de compromisso.'],
  ['O muro do trabalho', 'Quando a vida aperta ou o sentimento fica visível.', 'Tende a se esconder na obrigação para não se expor.', 'Costuma retomar como se só tivesse faltado tempo.'],
  ['O modo avião', 'Quando se sente cobrado ou perto demais.', 'Tende a precisar de espaço e não avisar.', 'Se reaparece, costuma vir como amigo, e o resto fica no ar.'],
  ['A neblina', 'Quando não sabe dizer não.', 'Tende a se esquivar para não decepcionar, e acaba confundindo.', 'Costuma mandar um sinal carinhoso que não esclarece nada.']
];
// A carta do casal: uma linha por arcano, na ordem de carta-do-dia/arcanos.js.
export const CASAL = [
  'O que vocês fariam diferente se começassem hoje, sem repetir o roteiro?', 'Os dois têm recurso para conversar. Falta alguém usar primeiro.', 'Há algo que os dois já perceberam e ninguém disse.', 'O que vocês alimentam cresce: o carinho e a mágoa também.',
  'Um combinado claro vale mais que dez conversas soltas.', 'Repare de quem é a voz que decide por vocês dois.', 'Não é sobre sentir. É sobre escolher, e a escolha é dos dois.', 'Dois na direção, um só volante. Para onde cada um está puxando?',
  'Firmeza com calma. Dá para dizer a verdade sem levantar a voz.', 'Um tempo cada um não é fim, se os dois souberem até quando.', 'Vocês estão em uma fase, não no resto da história.', 'Quem dá mais? Quem espera mais? Olhe a balança sem pressa.',
  'Insistir do mesmo jeito dá o mesmo resultado. Mude o ângulo.', 'Um hábito entre vocês já acabou. Falta os dois admitirem.', 'Nem tudo, nem nada. Procurem a medida que cabe nos dois.', 'O que prende vocês é vontade ou é costume?',
  'Uma verdade pode sacudir. O que fica de pé é o que era firme.', 'Há leveza possível aqui, com o pé no chão.', 'O que você imagina sobre ele e o que ele disse são coisas diferentes.', 'O que é bom entre vocês aguenta ser dito com todas as letras.',
  'Vale rever o que houve, sem tribunal.', 'Vocês já atravessaram um ciclo. O que aprenderam com ele?'
];
// A mesma dupla tira sempre a mesma carta, na ordem que for.
export const cartaDoCasal = (a, b) => { const s = c => c.sun * 7 + (c.moon ?? 5) * 3 + (c.venus ?? 2); return (s(a) + s(b) + a.sun * b.sun) % 22; };
