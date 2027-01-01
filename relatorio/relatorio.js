// Página da dona: quantas pessoas cada anúncio trouxe e até onde elas foram. Só números.
const tela = document.getElementById('tela');
const h = (tag, attrs, ...filhos) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : v !== false && v != null && el.setAttribute(k, v === true ? '' : v);
  el.append(...filhos.flat().filter(f => f !== null && f !== undefined && f !== false));
  return el;
};
const post = (rota, corpo, metodo = 'POST') => fetch(rota, {method: metodo, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo)});
const NOMES = [['contatos', 'Deixaram o e-mail'], ['oferta', 'Viram o preço'], ['checkout', 'Tocaram em comprar'], ['compraram', 'Compraram'], ['passo1', 'Fizeram o passo 1'], ['reembolsos', 'Pediram reembolso']];
const cartao = (titulo, dados) => h('section', {class: 'anuncio'}, h('h2', null, titulo), h('dl', null, NOMES.flatMap(([k, nome]) => [h('dt', null, nome), h('dd', null, String(dados[k]))])));

function entrar(aviso) {
  const email = h('input', {type: 'email', required: true, autocomplete: 'email', placeholder: 'e-mail da dona', 'aria-label': 'E-mail da dona'});
  const codigo = h('input', {inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 7, required: true, placeholder: '000000', 'aria-label': 'Código de 6 números'});
  const retorno = h('p', {class: 'suave', role: 'status'}, aviso || '');
  const passo2 = h('form', {hidden: true, onsubmit: async e => {
    e.preventDefault();
    const r = await post('/api/session', {email: email.value, code: codigo.value}).catch(() => null);
    if (r?.ok) ver(); else retorno.textContent = r ? (await r.json()).error : 'Sem conexão.';
  }}, codigo, h('button', {class: 'principal'}, 'Ver o resultado'));
  tela.replaceChildren(h('h1', null, 'Resultado dos anúncios'), h('form', {onsubmit: async e => {
    e.preventDefault();
    const r = await post('/api/member-login', {email: email.value}).catch(() => null);
    retorno.textContent = r?.ok ? 'Se esse for o e-mail da dona, o código chega em instantes.' : 'Não consegui pedir o código.';
    if (r?.ok) { passo2.hidden = false; codigo.focus(); }
  }}, email, h('button', {class: 'principal'}, 'Enviar meu código')), passo2, retorno);
}

async function ver(dias = 30) {
  const r = await fetch('/api/relatorio?dias=' + dias).catch(() => null);
  if (!r) return tela.replaceChildren(h('p', null, 'Sem conexão. Abra de novo.'));
  if (r.status === 401) return entrar();
  const sair = h('button', {type: 'button', class: 'volta', onclick: async () => { await post('/api/session', {}, 'DELETE'); entrar(); }}, 'Sair');
  if (!r.ok) return tela.replaceChildren(h('p', null, 'Esta conta não é a da dona.'), sair);
  const {linhas, total} = await r.json();
  const comContato = linhas.reduce((n, x) => n + x.compraram, 0);
  tela.replaceChildren(
    h('h1', null, 'Resultado dos anúncios'),
    h('div', {class: 'grade tres'}, [7, 30, 90].map(n => h('button', {type: 'button', class: 'chip', 'aria-pressed': String(n === dias), onclick: () => ver(n)}, n + ' dias'))),
    h('p', null, `Compras no período: ${total.compradoras}. Sem anúncio identificado: ${Math.max(0, total.compradoras - comContato)} (pagaram sem deixar o e-mail antes, ou com outro e-mail).`),
    h('p', {class: 'suave'}, 'Conta quem deixou o e-mail no período. "Sem anúncio" é quem chegou por um link sem marcação.'),
    ...(linhas.length ? linhas.map(x => cartao(x.origem || 'Sem anúncio', x)) : [h('p', null, 'Ninguém deixou o e-mail neste período.')]),
    sair);
}
ver();
