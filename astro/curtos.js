// Botões curtos, lado a lado, para os caminhos que não são o principal da tela.
// O brilho e os pontinhos que sobem adaptam a ideia do "Floating Dots CTA" (21st.dev, @mengto), sem React.
import {h} from '../experiencia/base.js';
import {icone} from './icones.js';

export const curtos = (...itens) => h('div', {class: 'curtos'}, itens);
// para: um endereço (vira link) ou o que fazer no toque (vira botão).
export const curto = (texto, para, ic = 'seta', attrs = {}) => typeof para === 'string'
  ? h('a', {class: 'curto', href: para, ...attrs}, h('span', null, texto), icone(ic))
  : h('button', {type: 'button', class: 'curto', onclick: para, ...attrs}, h('span', null, texto), icone(ic));
