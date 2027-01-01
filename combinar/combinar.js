// Vocês dois: ela preenche os dados dele ou manda um link para ele preencher.
// O link leva só os signos (Sol, Lua e Vênus) depois do #, que não chega ao servidor. Datas não saem do aparelho.
import {natal, SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import {h, estado, guardar, planoAtual, campoData, isoDe} from '../experiencia/base.js';
import {blocoAreas} from '../signos/areas.js';
import {combinar} from '../signos/dados.js';
import {casca, temEmail, portao, ofertas, evento, CHECKOUT} from '../astro/casca.js';
import {comOrigem} from '../experiencia/origem.js';

const tela = document.getElementById('tela');
let plano = 0;
const tres = data => { const n = natal(data, '12:00'); return [n.sun.idx, n.moon.idx, n.venus.idx]; };
const ler = t => { const v = (t || '').split('.').map(Number); return v.length === 3 && v.every(n => Number.isInteger(n) && n >= 0 && n < 12) ? v : null; };
const link = (de, nome, com, nomeDele) => `${location.origin}/combinar/#${new URLSearchParams({de: de.join('.'), ...(nome && {n: nome}), ...(com && {com: com.join('.')}), ...(nomeDele && {m: nomeDele})})}`;
async function mandar(botao, url, texto) {
  try {
    if (navigator.share) await navigator.share({text: texto, url});
    else { await navigator.clipboard.writeText(`${texto} ${url}`); botao.textContent = 'Link copiado'; }
  } catch {}
}
const nomeCurto = t => (t || '').trim().slice(0, 24);

const TOQUE = {0: 'O mesmo signo: vocês se entendem sem explicar.', 2: 'Conversa fácil entre os dois.', 3: 'Puxam para lados diferentes: pede tradução.', 4: 'No mesmo ritmo.', 6: 'Opostos: atrai e desafia.'};
const entre = (a, b) => TOQUE[Math.min((a - b + 12) % 12, (b - a + 12) % 12)] || 'Diferentes: um ajuste pequeno resolve.';

// nomes: [de quem é o primeiro trio, de quem é o segundo]
function resultado(eu, ele, nomes) {
  const c = combinar(eu[0], ele[0]);
  const linha = (k, titulo) => ele[k] != null && h('p', null, h('b', null, `${titulo}: `), `${SIGN_NAMES[eu[k]]} e ${SIGN_NAMES[ele[k]]}. ${entre(eu[k], ele[k])}`);
  return [
    h('div', {class: 'cartao'}, h('p', {class: 'rotulo'}, `${SIGN_GLYPHS[eu[0]]} ${nomes[0]} e ${SIGN_GLYPHS[ele[0]]} ${nomes[1]}`), h('h2', null, c.titulo), h('p', null, c.resumo)),
    temEmail()
      ? h('div', {class: 'cartao', id: 'resto'}, h('h2', null, 'O que puxa e onde pega'), h('p', null, c.puxa), h('p', null, c.pega), linha(1, 'Lua, o que cada um sente'), linha(2, 'Vênus, como cada um ama'), h('p', {class: 'suave'}, ele[1] == null ? 'Só com o signo dá para comparar o Sol. Com a data dele aparecem também a Lua e Vênus.' : 'Sem a hora de nascimento, a Lua é aproximada.'))
      : portao('Ver o resto da combinação', ele[1] == null ? ['O que puxa e onde pega'] : ['O que puxa e onde pega', 'A Lua: o que cada um sente', 'Vênus: como cada um ama'], () => { desenhar(); document.getElementById('resto')?.scrollIntoView({behavior: 'smooth'}); }),
    blocoAreas(h, eu[0], ele[0], plano >= 1, () => { evento('checkout'); location.href = comOrigem(CHECKOUT); }),
    temEmail() && plano < 1 && ofertas()
  ].flat().filter(Boolean);
}

// Quem abriu o link que ela mandou.
function convidado(de, nome) {
  const quem = nome || 'Alguém';
  const meu = campoData('', {required: true}), apelido = h('input', {maxlength: 24, placeholder: 'Seu nome, se quiser', 'aria-label': 'Seu nome'});
  const saida = h('div');
  tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'Convite'), h('h1', null, `${quem} quer ver a combinação de vocês`),
    h('p', {class: 'suave'}, 'Coloque a sua data. Ela não é enviada: o link de volta leva só os seus signos.'),
    h('form', {class: 'cartao', onsubmit: e => {
      e.preventDefault();
      const eu = tres(isoDe(meu.value)), meuNome = nomeCurto(apelido.value);
      saida.replaceChildren(h('div', {class: 'cartao'}, h('h2', null, `${SIGN_NAMES[de[0]]} e ${SIGN_NAMES[eu[0]]}`), h('p', null, combinar(de[0], eu[0]).resumo),
        h('button', {type: 'button', class: 'principal pulsa', onclick: ev => mandar(ev.target, link(de, nome, eu, meuNome), 'Olha a nossa combinação:')}, `Mandar de volta para ${quem}`)),
        h('p', null, h('a', {class: 'principal', href: '../mapa/'}, 'Ver o meu mapa astral')));
      saida.scrollIntoView({behavior: 'smooth'});
    }}, h('label', {class: 'campo'}, 'Sua data de nascimento', meu), apelido, h('button', {class: 'principal'}, 'Ver a combinação')),
    saida));
}

function desenhar() {
  const q = new URLSearchParams(location.hash.slice(1)), de = ler(q.get('de')), com = ler(q.get('com'));
  if (de && !com) return convidado(de, nomeCurto(q.get('n')));
  if (de && com) return tela.replaceChildren(h('div', {class: 'entra estreito'}, h('h1', null, 'A combinação de vocês'), resultado(de, com, [nomeCurto(q.get('n')) || 'Você', nomeCurto(q.get('m')) || 'Ele']),
    h('p', null, h('button', {type: 'button', onclick: () => { history.replaceState(null, '', location.pathname); desenhar(); }}, 'Fazer outra combinação'))));
  const s = estado();
  const meu = campoData(s.data, {required: true}), dele = campoData(s.dataDele, {'aria-label': 'Data de nascimento dele'});
  const nome = h('input', {maxlength: 24, value: s.nome, placeholder: 'Seu nome, se quiser', 'aria-label': 'Seu nome'});
  const signoDele = h('select', {'aria-label': 'Signo dele'}, h('option', {value: ''}, 'Não sei a data: escolher o signo'),
    SIGN_NAMES.map((n, i) => h('option', {value: i, selected: !s.dataDele && s.signoDele === i}, `${SIGN_GLYPHS[i]}\uFE0E ${n}`)));
  const saida = h('div');
  // A data, quando existe, vale mais que o signo.
  const ver = () => { const d = estado(); saida.replaceChildren(...resultado(tres(d.data), d.dataDele ? tres(d.dataDele) : [d.signoDele, null, null], [d.nome || 'Você', 'Ele'])); };
  const convite = h('button', {type: 'button', onclick: e => {
    if (!isoDe(meu.value)) { meu.reportValidity(); meu.focus(); return; }
    guardar({data: isoDe(meu.value), nome: nomeCurto(nome.value)});
    mandar(e.target, link(tres(isoDe(meu.value)), nomeCurto(nome.value)), 'Coloca a sua data aqui para ver a nossa combinação:');
  }}, 'Mandar o link para ele preencher');
  dele.addEventListener('input', () => dele.setCustomValidity(!dele.value || isoDe(dele.value) ? '' : 'Escreva dia, mês e ano, como 05/09/1994.'));
  tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'De graça'), h('h1', null, 'Vocês dois'),
    h('p', {class: 'suave'}, 'Preencha os dois, ou mande um link para ele colocar os dados dele.'),
    h('form', {class: 'cartao', onsubmit: e => {
      e.preventDefault();
      const signo = signoDele.value === '' ? null : Number(signoDele.value);
      if (!isoDe(dele.value) && (dele.value || signo == null)) { dele.setCustomValidity('Escreva a data dele, escolha o signo ou mande o link.'); dele.reportValidity(); return; }
      guardar({data: isoDe(meu.value), dataDele: isoDe(dele.value) || '', signoDele: signo, nome: nomeCurto(nome.value)}); ver(); saida.scrollIntoView({behavior: 'smooth'});
    }}, nome, h('label', {class: 'campo'}, 'Sua data de nascimento', meu), h('label', {class: 'campo'}, 'A data dele, se você sabe', dele), h('label', {class: 'campo'}, 'Ou o signo dele', signoDele), h('button', {class: 'principal'}, 'Ver a combinação'),
      convite, h('small', {class: 'suave'}, 'Só mande se for leve para você. Dá para preencher sozinha.')),
    saida));
  signoDele.addEventListener('change', () => dele.setCustomValidity(''));
  if (s.data && (s.dataDele || s.signoDele != null)) ver();
}
casca('combinar');
window.addEventListener('hashchange', desenhar);
planoAtual().then(p => { plano = p; desenhar(); });
