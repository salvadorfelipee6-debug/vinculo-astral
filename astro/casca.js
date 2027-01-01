// O que as páginas grátis dividem: barra de abas, entrada só com e-mail e as opções pagas.
import {h, estado, guardar, ceuDeFundo, campoData, isoDe} from '../experiencia/base.js';
import {campoCidade, escolhaDe} from '../experiencia/cidades.js';
import {ABA, peca} from './icones.js';
import {comOrigem, rotuloOrigem} from '../experiencia/origem.js';

export const CHECKOUT = 'https://pay.kiwify.com.br/8oQROUY', CHECKOUT_ANUAL = 'https://pay.kiwify.com.br/LtQ20i9';
const ABAS = [['mapa', 'Mapa'], ['hoje', 'Hoje'], ['combinar', 'Nós dois'], ['calendario', 'Calendário'], ['lugares', 'Lugares'], ['carta-do-dia', 'Carta']];

export function casca(atual) {
  ceuDeFundo();
  document.body.classList.add('com-barra');
  document.body.append(h('nav', {class: 'barra-astro', 'aria-label': 'Ferramentas'},
    ABAS.map(([rota, nome], i) => h('a', {href: `../${rota}/`, 'aria-current': rota === atual && 'page'}, h('i', {'aria-hidden': 'true'}, peca('', '0 0 48 48', ABA[i], 2.2)), h('span', null, nome)))));
}

export const temEmail = () => !!estado().entrou;
export function evento(step) {
  const id = estado().lead;
  if (id) fetch('/api/lead', {method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id, step})}).catch(() => {});
}

// Só o e-mail, sem senha: libera o resto do que é grátis neste aparelho.
export function portao(titulo, itens, depois) {
  const email = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'seu@email.com', 'aria-label': 'Seu e-mail'});
  const idade = h('input', {type: 'checkbox', required: true});
  const aviso = h('p', {class: 'suave', role: 'alert'});
  return h('section', {class: 'portao'},
    h('h2', null, titulo),
    h('ul', null, itens.map(i => h('li', null, i))),
    h('form', {onsubmit: async e => {
      e.preventDefault();
      let id = null;
      try {
        const r = await fetch('/api/lead', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({email: email.value, entrada: 'mapa', origem: rotuloOrigem()})});
        if (!r.ok) throw 0;
        id = (await r.json()).id;
      } catch {
        if (!['localhost', '127.0.0.1'].includes(location.hostname)) { aviso.textContent = 'Não consegui registrar agora. Tente de novo em instantes.'; return; }
      }
      guardar({entrou: true, ...(id && {lead: id})});
      depois();
    }},
      email, h('label', {class: 'aceite'}, idade, ' Tenho 18 anos ou mais'), aviso,
      h('button', {class: 'principal pulsa'}, 'Ver o resto de graça')),
    h('p', {class: 'suave'}, 'Sem senha e sem cartão. Usamos o e-mail para falar do Vínculo Astral. ', h('a', {href: '../privacidade/'}, 'Privacidade')));
}

// As opções pagas só aparecem depois do que é grátis.
export function ofertas() {
  const opcao = (classe, nome, preco, nota, itens, link, chamada) => h('div', {class: 'preco ' + classe},
    h('h3', null, nome), h('p', {class: 'valor'}, preco, h('small', null, nota)), h('ul', null, itens.map(i => h('li', null, i))),
    h('a', {class: classe ? 'principal pulsa' : 'principal', href: comOrigem(link), onclick: () => evento('checkout')}, chamada));
  return h('section', {class: 'ofertas'},
    h('h2', null, 'Quer ir além?'),
    opcao('melhor', 'Trilha', 'R$ 27,90', 'uma vez só', ['7 passos para entender o vai e volta', 'Trabalho, família e intimidade de vocês', 'Ajuda com as mensagens dele', 'Céu da semana, do mês e do ano'], CHECKOUT, 'Liberar a trilha · R$ 27,90'),
    opcao('', 'Plano anual', 'R$ 118,80', 'por ano, renova até cancelar', ['Tudo da trilha', 'Casas e aspectos do mapa explicados', 'Jornada semanal, tarô de três cartas, sonhos e meditações'], CHECKOUT_ANUAL, 'Assinar o anual · R$ 118,80 por ano'),
    h('p', {class: 'suave'}, 'A trilha é para quem está ficando, namorando ou num vai e volta. Sem ninguém agora? O mapa, o dia e o calendário continuam de graça.'),
    h('p', {class: 'suave'}, '7 dias para pedir reembolso. Já comprou? ', h('a', {href: '../experiencia/?comprei'}, 'Entrar')));
}

// Hora digitada (24 h): "730" vira 07:30 e "14:37" passa direto.
export function campoHora(valor, attrs = {}) {
  const el = h('input', {type: 'text', inputmode: 'numeric', maxlength: 5, placeholder: '--:--', autocomplete: 'off', 'aria-label': 'Hora do nascimento', ...attrs});
  el.value = valor || '';
  const conferir = () => el.setCustomValidity(!el.value || horaDe(el.value) ? '' : 'Escreva a hora de 00:00 a 23:59, como 14:37.');
  el.addEventListener('input', e => {
    if (!e.inputType?.startsWith('delete')) {
      let n = el.value.replace(/\D/g, '');
      if (/^[3-9]/.test(n) || /^\d\D/.test(el.value)) n = '0' + n;
      n = n.slice(0, 4); el.value = n.length > 2 || (n.length === 2 && /\D$/.test(el.value)) ? `${n.slice(0, 2)}:${n.slice(2)}` : n;
    }
    conferir();
  });
  conferir();
  return el;
}
export const horaDe = t => /^([01]\d|2[0-3]):[0-5]\d$/.test((t || '').trim()) ? t.trim() : '';

// Data, hora e cidade: o mesmo formulário em todas as ferramentas que pedem nascimento.
export function formNascimento(depois, {chamada = 'Calcular', comHora = true} = {}) {
  const s = estado();
  const data = campoData(s.data, {required: true}), hora = campoHora(s.hora), cidade = campoCidade(s);
  return h('form', {class: 'cartao', onsubmit: e => {
    e.preventDefault();
    if (comHora && hora.value && !cidade.valor()) { cidade.campo.setCustomValidity('Escolha a cidade: o ascendente depende dela.'); cidade.campo.reportValidity(); return; }
    guardar({data: isoDe(data.value), ...(comHora && {hora: horaDe(hora.value), ...(cidade.valor() && escolhaDe(cidade.valor()))})}); depois();
  }},
    h('label', {class: 'campo'}, 'Sua data de nascimento', data),
    comHora && [h('label', {class: 'campo'}, 'Hora, se souber', hora), h('label', {class: 'campo'}, 'Cidade onde nasceu', cidade.campo), cidade.lista],
    h('button', {class: 'principal'}, chamada));
}
