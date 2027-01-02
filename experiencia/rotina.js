// O ritmo da área. Três tipos de coisa: a que muda todo dia, a que se faz uma vez e a que fica à mão.
// Aqui só a conta, sem nada de tela, para dar para testar.
import {natal} from '../membros/astro.js';
import {STAGES} from '../membros/etapas.js';
import {iso} from './ceu.js';
import {PLANOS} from './planos.js';
import {ATIVIDADES} from './guia.js';

// Aparece embaixo do nome de cada item do painel.
export const RITMO = {dia: 'todo dia', semana: 'toda semana', mes: 'todo mês', uma: 'uma vez', livre: 'quando quiser'};
export const PASSOS = [null, 'Sua leitura', 'O fato e o que você imaginou', 'O que você quer', 'Seu pedido', 'Seu vai e volta', 'Seu critério', 'Seu relatório'];
const de = q => iso(new Date(q));
export const feitosDaTrilha = s => [1, 2, 3, 4, 5, 6, 7].filter(n => s.feitos?.[n]).length;

// O plano de 7 ou 21 dias dela, se houver um em andamento.
export function planoDela(s, agora = new Date()) {
  const p = s.plano && PLANOS[s.plano.id];
  if (!p) return null;
  const n = Object.keys(s.plano.feitos).length, hoje = iso(agora);
  return {nome: p.nome, total: p.dias.length, feitos: n, acabou: n >= p.dias.length, feitoHoje: Object.values(s.plano.feitos).some(q => de(q) === hoje), tarefa: p.dias[n]?.[0], depois: p.dias[n]?.[0]};
}

// ---------- o que muda todo dia ----------
export function todoDia(s, plano, agora = new Date()) {
  const hoje = iso(agora), semSignos = s.signos === false, p = plano >= 1 && planoDela(s, agora);
  return [
    {id: 'estou', t: 'Como você está?', d: 'De 0 a 10, quanta agitação. Um toque.', ok: (s.diario || []).some(d => d.tipo === 'dia' && de(d.quando) === hoje)},
    p && !p.acabou && {id: 'plano', t: p.feitoHoje ? `Seu plano: ${p.feitos} de ${p.total} dias` : `Dia ${p.feitos + 1} de ${p.total}: ${p.tarefa}`, d: p.feitoHoje ? `Amanhã: ${p.depois}.` : p.nome, ok: p.feitoHoje},
    !semSignos && {id: 'dia', t: 'O seu dia', d: 'O que fazer e o que evitar hoje.', ok: s.diaVisto === hoje},
    !semSignos && {id: 'carta', t: 'Carta do dia', d: 'Vire uma. Amanhã tem outra.', ok: s.cartaVirada === hoje},
    {id: 'tres', t: 'Três minutos para você', d: ATIVIDADES[Math.floor(agora.getTime() / 86400000) % ATIVIDADES.length], ok: !!s.feitas?.[hoje]}
  ].filter(Boolean);
}

// ---------- o que se faz uma vez, na ordem em que faz sentido ----------
const INTEIRO = STAGES.length;
export function caminho(s, plano) {
  const v = s.visto || {}, n = feitosDaTrilha(s), prox = [1, 2, 3, 4, 5, 6, 7].find(x => !s.feitos?.[x]), j = s.jornada || {feitas: 0}, etapa = STAGES.find(e => e.id === j.proxima) || STAGES[Math.min(j.feitas, INTEIRO - 1)];
  const item = {
    mapa: {min: 0, t: 'Conheça o seu mapa', d: 'Como você sente e o que procura no amor. Leva 2 minutos.', acao: 'Ver meu mapa', ok: !!v.mapa},
    dois: plano >= 1 ? {min: 1, t: 'Leia os capítulos de vocês dois', d: 'Trabalho, família, intimidade e uma mensagem pronta para quando ele some.', acao: 'Ver vocês dois', ok: !!v.compat}
      : {min: 0, t: 'Veja vocês dois', d: 'Quanto combinam, o que puxa e onde pega. É de graça.', acao: 'Ver vocês dois', ok: !!v.dois},
    cartas: {min: 0, t: 'Veja como agir com ele', d: 'Quatro perguntas e três cartas. No fim, o que fazer agora.', acao: 'Virar as minhas cartas', ok: !!v.cartas},
    trilha: plano >= 1 ? {min: 1, t: prox ? `Passo ${prox} de 7: ${PASSOS[prox]}` : 'Trilha de 7 passos', d: 'Uns 5 minutos. Você lê, toca e escreve.', acao: n ? 'Continuar a trilha' : 'Começar a trilha', ok: n === 7}
      : {min: 1, t: 'Entenda o vai e volta de vocês', d: '7 passos de uns 5 minutos. No fim, o seu relatório e um pedido pronto para falar com ele.', acao: 'Liberar a trilha · R$ 27,90', ok: false},
    plano: {min: 1, t: 'Escolha um plano de 7 ou 21 dias', d: 'Para seguir em frente ou se aproximar. Uma tarefa curta por dia.', acao: 'Escolher meu plano', ok: !!s.plano},
    jornada: plano < 2 ? {min: 2, t: 'Continue semana a semana', d: `Jornada de ${INTEIRO} etapas, tarô, sonhos, meditações e o consultor.`, acao: 'Ver o plano anual', ok: false}
      : j.feitas >= INTEIRO ? {min: 2, t: 'Jornada semanal', d: `As ${INTEIRO} etapas estão feitas.`, acao: 'Rever a jornada', ok: true}
      : j.feitas && !j.proxima ? {min: 2, t: `Jornada: ${j.feitas} de ${INTEIRO} etapas`, d: j.abre ? `A próxima abre ${j.abre}.` : 'A próxima abre na semana que vem.', acao: 'Ver a jornada', ok: false, pausa: true}
      : {min: 2, t: `Etapa ${STAGES.indexOf(etapa) + 1} de ${INTEIRO}: ${etapa.title}`, d: `Jornada semanal. ${etapa.minutes} minutos.`, acao: j.feitas ? 'Continuar a jornada' : 'Começar a jornada', ok: false}
  };
  const ordem = plano < 1 ? ['mapa', 'dois', 'cartas', 'trilha', 'jornada']
    : s.situacao === 'solta' ? ['mapa', 'plano', 'jornada']
    : s.situacao === 'bem' ? ['dois', 'plano', 'mapa', 'trilha', 'jornada']
    : plano === 2 ? ['trilha', 'dois', 'jornada', 'plano', 'mapa'] : ['trilha', 'dois', 'plano', 'mapa', 'jornada'];
  return ordem.map(id => ({id, ...item[id]}));
}
// O que ela já pode fazer vem antes de qualquer cadeado. Nada a fazer: null.
export const daVez = (lista, plano) => lista.find(p => !p.ok && !p.pausa && plano >= p.min) || lista.find(p => !p.ok && plano < p.min) || null;

// ---------- o que ela contou dele vale para a área inteira ----------
export function juntarEle(s) {
  const p = s.pessoas?.[0], signoDe = d => natal(d, '12:00').sun.idx;
  if (!s.dataDele && p?.nascimento) s.dataDele = p.nascimento;
  if (s.dataDele) s.signoDele = signoDe(s.dataDele);
  else if (s.signoDele == null && p?.signo != null) s.signoDele = p.signo;
  if (p && p.signo == null && s.signoDele != null) { p.signo = s.signoDele; if (s.dataDele) p.nascimento ||= s.dataDele; }
  return s;
}

// O que ela digitou entra no meio de uma frase: sem maiúscula no começo nem ponto no fim. O nome dele fica como está.
export const noMeio = (t = '', nome = '') => { const x = t.trim().replace(/[.;,]+$/, ''); return !x || (nome && x.startsWith(nome)) ? x : x[0].toLowerCase() + x.slice(1); };

// A resposta de quem marcou de 0 a 10.
export const conforto = n => n >= 7 ? {texto: `${n} de 10. Está alto. Antes de mandar mensagem, espere 10 minutos.`, esperar: true}
  : n >= 4 ? {texto: `${n} de 10. Dá para deixar a decisão para amanhã.`} : {texto: `${n} de 10. Está calmo. Bom dia para cuidar do que é seu.`};

// O que abre em cada semana do plano anual: [nome, rota na área de membros].
export const SEMANAS = [
  {semana: 1, texto: 'Jornada semanal, mapa a fundo e o primeiro livro', itens: [['Jornada semanal', 'jornada']]},
  {semana: 2, texto: 'Distância e término, e o diário de 21 dias', itens: [['Diário de 21 dias', 'diario'], ['Distância e término', 'termino']]},
  {semana: 3, texto: 'Tarô, sonhos, meditações, lua e números', itens: [['Tarô', 'taro'], ['Meditar', 'sons']]},
  {semana: 4, texto: 'Seu 2027 e o consultor', itens: [['Consultor', 'consultor'], ['Seu 2027', 'almanaque']]}
];
export const abriuAgora = (s, plano) => plano === 2 && (s.nivel || 1) > (s.nivelVisto || 1) ? {...SEMANAS[Math.min(4, s.nivel) - 1], antes: SEMANAS.slice(s.nivelVisto || 1, Math.min(4, s.nivel) - 1)} : null;
