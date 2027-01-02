// O mapa a fundo, do plano anual: as 12 áreas da vida e as ligações entre os planetas, em português de todo dia.
// Só a conta e o texto, sem nada de tela, para dar para testar.
import {SIGN_NAMES} from '../membros/astro.js';
import {PLANETAS, MODO, casaDe} from './paginas.js';
import {tom} from './roda.js';

// [nome, o que essa área mostra, uma coisa para experimentar]
export const AREAS = [
  ['Você e a sua presença', 'O que as pessoas notam primeiro em você e o seu jeito de começar as coisas.', 'Antes de um encontro, pense em uma coisa sua que quer mostrar.'],
  ['Dinheiro e o que você valoriza', 'O que te dá segurança e o que você não troca por nada.', 'Escreva três coisas que você não aceita perder por causa de ninguém.'],
  ['Conversa e dia a dia', 'Como você conta as coisas, pergunta e escuta quem está por perto.', 'Troque uma indireta por uma pergunta simples.'],
  ['Casa e família', 'O que te faz sentir em casa e o que você aprendeu sobre amor quando era pequena.', 'Repare em qual cena da sua família você costuma repetir.'],
  ['Prazer, namoro e criação', 'O começo do namoro, a paquera e o que te diverte.', 'Marque nesta semana uma coisa só porque é gostosa.'],
  ['Rotina e saúde', 'Os seus hábitos e como o corpo avisa quando algo está pesado.', 'Escolha um horário para dormir sem o celular na mão.'],
  ['Relacionamentos', 'O que você procura em quem fica ao seu lado e o que aceita em nome disso.', 'Complete a frase: "para mim, estar junto é...".'],
  ['Intimidade e mudanças', 'O quanto você se entrega e como passa por uma perda ou uma virada.', 'Conte a alguém de confiança algo que você costuma guardar.'],
  ['Estudos e horizontes', 'O que abre a sua cabeça: viagem, curso, fé, gente diferente.', 'Anote um lugar ou um assunto que você quer conhecer neste ano.'],
  ['Trabalho e reconhecimento', 'Onde você quer ser vista e o que quer construir com o seu nome.', 'Diga em voz alta uma coisa que você fez bem neste mês.'],
  ['Amigos e projetos', 'Com quem você conta e os planos que vão além do namoro.', 'Chame uma amiga para algo que não seja falar dele.'],
  ['Descanso e o que fica guardado', 'O que você sente e não conta, e como recupera a energia.', 'Tire dez minutos sem tela e sem ninguém pedindo nada.']
];
const SUJEITO = {sun: 'O que te faz ser você', moon: 'O que você sente', mercury: 'O seu jeito de pensar e de falar', venus: 'O seu jeito de amar', mars: 'A sua iniciativa, e o que você faz quando dói',
  jupiter: 'O que cresce fácil para você', saturn: 'A cobrança que você faz a si mesma', uranus: 'A sua vontade de liberdade', neptune: 'O que você idealiza', pluto: 'O que mais te transforma'};
const TOM = {conjunção: 'andam juntos, e um reforça o outro', sextil: 'se ajudam quando você aproveita', trígono: 'fluem sem esforço', quadratura: 'puxam para lados diferentes e pedem ajuste', oposição: 'se equilibram como numa gangorra'};
// Júpiter a Plutão ficam anos no mesmo signo: a área que mais fala dela é a que tem os cinco primeiros.
const PESSOAIS = ['sun', 'moon', 'mercury', 'venus', 'mars'], pessoais = a => a.planetas.filter(p => PESSOAIS.includes(p.id)).length;
const grande = t => t[0].toUpperCase() + t.slice(1);

// m precisa do ascendente: sem a hora não há áreas. lista é o que aspectos() devolve.
export function aFundo(m, lista) {
  const areas = AREAS.map(([nome, diz, usar], casa) => {
    const signo = (m.asc.idx + casa) % 12, planetas = Object.keys(PLANETAS).filter(p => casaDe(m, m[p]) === casa);
    return {casa: casa + 1, nome, diz, usar, signo, abre: `Começa em ${SIGN_NAMES[signo]}: você vive isso ${MODO[signo]}.`,
      planetas: planetas.map(p => ({id: p, nome: PLANETAS[p][0], onde: SIGN_NAMES[m[p].idx], texto: `${SUJEITO[p]} aparece aqui ${MODO[m[p].idx]}.`}))};
  });
  const ligacao = a => ({a: a.a, b: a.b, nome: `${PLANETAS[a.a][0]} e ${PLANETAS[a.b][0]}`, texto: `${grande(PLANETAS[a.a][1])} e ${PLANETAS[a.b][1]} ${TOM[a.tipo]}.`});
  const grupo = t => lista.filter(a => tom(a) === t).map(ligacao);
  return {cheias: areas.filter(a => a.planetas.length).sort((a, b) => pessoais(b) - pessoais(a) || b.planetas.length - a.planetas.length || a.casa - b.casa), vazias: areas.filter(a => !a.planetas.length),
    juntos: grupo('junto'), flui: grupo('facil'), ajuste: grupo('tenso')};
}
