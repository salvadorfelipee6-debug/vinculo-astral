// O plano anual: 12 meses de acesso e o que ela recebe. A mesma lista em toda página que oferece.
import {h, ANUAL, RECEBE, TUDO_ABERTO} from '../experiencia/base.js';
import {icone} from './icones.js';

export const doze = () => h('p', {class: 'doze'}, h('b', null, '12 meses'), h('span', null, 'de acesso à área de membros'));
export const precoAnual = () => `No cartão, total de ${ANUAL.total}. À vista sai por ${ANUAL.avista}, o mesmo que ${ANUAL.mes} por mês.`;
export const renova = 'Vale por 12 meses e renova até você cancelar. Para cancelar, é só mandar um e\u2011mail.';
// jaTem: quem já tem a trilha vê só o que o anual soma.
export const recebe = jaTem => [
  h('h4', {class: 'recebe-titulo'}, jaTem ? 'O que o anual soma à sua trilha' : 'O que você recebe'),
  h('dl', {class: 'recebe'}, RECEBE.slice(jaTem ? 1 : 0).map(r => h('div', null, h('dt', null, icone(r.icone), h('span', null, r.titulo), r.semana > 1 && h('small', null, `semana ${r.semana}`)), h('dd', null, r.detalhe)))),
  h('p', {class: 'recebe-quando'}, `O que não tem semana marcada abre na hora. Da semana ${TUDO_ABERTO} em diante fica tudo aberto, até completar os 12 meses.`)
];
