// O que as páginas grátis dividem: barra de abas, entrada só com e-mail e as opções pagas.
import {h, estado, guardar, ceuDeFundo, campoData, isoDe, planoGuardado, ANUAL} from '../experiencia/base.js';
import {campoCidade, escolhaDe} from '../experiencia/cidades.js';
import {ABA, peca, icone} from './icones.js';
import {curtos, curto} from './curtos.js';
import {doze, precoAnual, renova, recebe} from './anual.js';
import {comOrigem, rotuloOrigem} from '../experiencia/origem.js';

export const CHECKOUT = 'https://pay.kiwify.com.br/8oQROUY', CHECKOUT_ANUAL = 'https://pay.kiwify.com.br/LtQ20i9';
const ABAS = [['mapa', 'Mapa'], ['hoje', 'Hoje'], ['combinar', 'Nós dois'], ['calendario', 'Calendário'], ['lugares', 'Lugares'], ['carta-do-dia', 'Carta']];
// Quem já tem painel volta para ele por aqui. Quem comprou vê em toda página as mesmas cinco abas da área.
const AREA = [['', 'Início', 'casa'], ['#vinculos', 'Vínculos', 'pessoa'], ['#conversa', 'Conversa', 'fala'], ['#ceu', 'Céu', 'noite'], ['#trilha', 'Trilha', 'metas']];

export function casca(atual) {
  ceuDeFundo();
  document.body.classList.add('com-barra');
  const daArea = ([aba, nome, ic]) => h('a', {href: '../experiencia/' + aba}, h('i', {'aria-hidden': 'true'}, icone(ic)), h('span', null, nome));
  const ferramenta = ([rota, nome]) => h('a', {href: `../${rota}/`, 'aria-current': rota === atual && 'page'}, h('i', {'aria-hidden': 'true'}, peca('', '0 0 48 48', ABA[ABAS.findIndex(a => a[0] === rota)], 2.2)), h('span', null, nome));
  const comprou = planoGuardado() > 0, temPainel = comprou || temEmail() || !!estado().viuPainel;
  // Com o painel, "Início" entra no lugar de "Lugares", que continua dentro dele.
  const itens = comprou ? AREA.map(daArea) : temPainel ? [daArea(AREA[0]), ...ABAS.filter(a => a[0] !== 'lugares' || atual === 'lugares').slice(0, 5).map(ferramenta)] : ABAS.map(ferramenta);
  document.body.append(h('nav', {class: comprou ? 'barra-astro da-area' : 'barra-astro', 'aria-label': comprou ? 'Minha área' : 'Ferramentas'}, itens));
}

// Quem comprou já deixou o e-mail no pagamento: não precisa deixar de novo para ler o que é de graça.
export const temEmail = () => !!estado().entrou || planoGuardado() > 0;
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

export {ANUAL};
// Garantia e pagamento. O selo é a conferência do próprio dono e diz isso; a lista do que foi conferido fica em /garantia/#verificado.
// Conferiu de novo? Mude a data aqui, em garantia/index.html e em vendas/index.html.
export const confianca = () => h('div', {class: 'confianca'},
  h('div', {class: 'garantia'}, icone('escudo'), h('p', null, h('b', null, '7 dias de garantia'), ' Mudou de ideia? Peça em até 7 dias e receba o valor de volta, sem explicar o motivo. ', h('a', {href: '../garantia/'}, 'Como funciona'))),
  h('a', {class: 'verificado', href: '../garantia/#verificado'}, icone('verificado'), h('span', null, h('b', null, 'Site verificado'), h('small', null, 'Conferido por nós em 01/01/2027. ', h('u', null, 'Ver o que foi conferido')))),
  h('ul', null, [['pix', 'Pix, cartão ou boleto'], ['cartao', 'Pagamento pela Kiwify'], ['cadeado', 'Conexão segura']].map(([i, t]) => h('li', null, icone(i), t))));
// Uma faixa baixa, sempre antes do preço: o painel já abre com o e-mail que ela deixou.
export const irAoPainel = () => h('section', {class: 'cartao ao-painel'}, h('div', null, h('h2', null, 'O seu painel está pronto'), h('p', null, 'Com o seu mapa e o céu de hoje.')), curtos(curto('Abrir', '../experiencia/', 'seta', {'aria-label': 'Abrir o meu painel'})));
function opcao(classe, nome, preco, nota, itens, link, chamada) {
  return h('div', {class: 'preco ' + classe}, h('h3', null, nome), h('p', {class: 'valor'}, preco), nota.map((n, i) => h('p', {class: i ? 'nota' : 'nota forte'}, n)), h('ul', null, itens.map(i => h('li', null, i))),
    h('a', {class: classe ? 'principal pulsa' : 'principal', href: comOrigem(link), onclick: () => evento('checkout')}, chamada));
}
export const ofertaAnual = () => h('div', {class: 'preco anual'}, h('h3', null, 'Plano anual'), doze(), h('p', {class: 'valor'}, ANUAL.parcelas), h('p', {class: 'nota forte'}, precoAnual()),
  recebe(), h('a', {class: 'principal', href: comOrigem(CHECKOUT_ANUAL), onclick: () => evento('checkout')}, `Quero os 12 meses · ${ANUAL.parcelas}`), h('p', {class: 'nota renova'}, renova));
// As opções pagas só aparecem depois do que é grátis.
export function ofertas() {
  return h('section', {class: 'ofertas'},
    temEmail() && irAoPainel(),
    h('h2', null, 'Quer ir além?'),
    opcao('melhor', 'Trilha de 7 passos', 'R$ 27,90', ['Você paga uma vez só. Sem mensalidade.'], ['7 passos para entender o vai e volta entre vocês', 'Trabalho, família e intimidade de vocês', 'Ajuda com as mensagens dele', 'Céu da semana, do mês e do ano'], CHECKOUT, 'Liberar a trilha · R$ 27,90'),
    ofertaAnual(), confianca(),
    h('p', {class: 'suave'}, 'A trilha é para quem está ficando, namorando ou num vai e volta. Sem ninguém agora? O mapa, o dia e o calendário continuam de graça.'),
    h('p', {class: 'ja-comprou'}, 'Já comprou? ', h('a', {href: '../experiencia/?comprei'}, 'Entrar com o meu e-mail')));
}

// Nas páginas de todo dia o convite é curto: a oferta inteira fica no fim do mapa, em "Vocês dois" e no painel.
// Quem já comprou a trilha não a vê de novo, e quem tem o anual não vê nada.
export function ofertaCurta(frase = 'Ele sumiu ou voltou como se nada fosse?', texto = 'A trilha mostra o que fazer e o que dizer. São 7 passos de uns 5 minutos. ') {
  const plano = planoGuardado();
  if (plano > 0) return curtos(curto('Voltar ao início', '../experiencia/', 'casa'));
  return h('section', {class: 'cartao oferta-curta'}, h('h2', null, frase), h('p', null, texto, h('b', null, 'R$ 27,90, uma vez só.')),
    h('a', {class: 'principal', href: '../experiencia/?trilha'}, 'Ver a trilha por dentro', icone('seta')), h('p', {class: 'ja-comprou'}, h('a', {href: '../experiencia/'}, 'Abrir o meu painel'), ' · ', h('a', {href: '../experiencia/?anual'}, 'Plano anual')));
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
