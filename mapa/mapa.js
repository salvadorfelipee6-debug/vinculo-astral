// Seu mapa astral em três momentos: os dados, o céu dela e a leitura página por página.
// Tudo é calculado no aparelho. A data de nascimento não sai daqui.
import {completo, aspectos, transits, natal, graus, SIGN_NAMES} from '../membros/astro.js';
import {h, estado, guardar, planoAtual, campoData, isoDe} from '../experiencia/base.js';
import {campoCidade, cidadeDe, escolhaDe} from '../experiencia/cidades.js';
import {SLUG} from '../signos/dados.js';
import {casca, temEmail, portao, ofertas, evento, campoHora, horaDe} from '../astro/casca.js';
import {curtos, curto} from '../astro/curtos.js';
import {icone, signo, fio, voluta, traco, laco, disco, rodaFundo, constelacao, emblema} from '../astro/icones.js';
import {PLANETAS, TEMAS, PAGINA_DE, pagina, porcento, casaDe} from './paginas.js';
import {roda, tom} from './roda.js';
import {aFundo} from './fundo.js';
import {imagem, enviar} from './guardar.js';

const tela = document.getElementById('tela'), NOMES = Object.keys(PLANETAS), TOTAL = TEMAS.length, LIVRES = 2;
const ELEMENTOS = [['Fogo', 'fogo'], ['Terra', 'terra'], ['Ar', 'ar'], ['Água', 'agua']];
const EXPLICA = {conjunção: 'junto de', sextil: 'se ajuda com', trígono: 'flui com', quadratura: 'em tensão com', oposição: 'de frente para'};
// O ícone de cada página, para a lista de reler.
const ICONE_DE = ['sun', 'moon', 'amor', 'fala', 'mars', 'cresce', 'uranus'];
// Quem chegou pelo endereço direto (#ceu) já está no destino: sem troca de endereço, a tela não se redesenhava.
const ir = onde => { if (location.hash === '#' + onde) desenhar(); else location.hash = onde; };
function recado(texto) {
  document.querySelector('.recado')?.remove();
  const el = h('p', {class: 'recado', role: 'status'}, texto);
  document.body.append(el); setTimeout(() => el.remove(), 3200);
}

// ---------- 1. Os dados ----------
function formulario() {
  const s = estado();
  const caixa = (nome, campo, depois) => h('div', {class: depois ? 'caixa depois' : 'caixa'}, icone(nome), campo);
  const nome = h('input', {type: 'text', maxlength: 30, value: s.nome, placeholder: 'Ex.: Ana', autocomplete: 'given-name', id: 'nome'});
  const data = campoData(s.data, {required: true, id: 'data'}), hora = campoHora(s.hora, {id: 'hora'}), cidade = campoCidade(s, {id: 'cidade'});
  const enviarForm = e => {
    e.preventDefault();
    if (hora.value && !cidade.valor()) { cidade.campo.setCustomValidity('Escolha a cidade: o ascendente depende dela.'); cidade.campo.reportValidity(); return; }
    guardar({nome: nome.value.trim() || undefined, data: isoDe(data.value), hora: horaDe(hora.value), ...(cidade.valor() && escolhaDe(cidade.valor()))});
    ir('ceu');
  };
  hora.addEventListener('input', () => { if (!hora.value && !cidade.campo.value) cidade.campo.setCustomValidity(''); });
  tela.replaceChildren(h('div', {class: 'form-mapa entra'},
    disco(), rodaFundo(), constelacao(0, 'c1'), constelacao(1, 'c2'), constelacao(2, 'c3'),
    fio(), h('p', {class: 'chamada'}, 'De graça, sem cadastro'),
    h('h1', null, 'Seu mapa ', h('span', {class: 'com-traco'}, h('em', null, 'astral'), traco())),
    h('p', {class: 'explica'}, 'Descubra seu ', h('b', null, 'Sol, sua Lua e seu ascendente'), ' e o que isso diz do seu jeito de amar.'),
    h('form', {class: 'vidro', onsubmit: enviarForm},
      h('label', {for: 'nome'}, 'Como quer ser chamada'), caixa('pessoa', nome),
      h('label', {for: 'data'}, 'Data de nascimento'), caixa('data', data, true),
      h('div', {class: 'linha-rotulo'}, h('label', {for: 'hora'}, 'Hora, se souber'), h('span', {class: 'pilula'}, 'Opcional')), caixa('hora', hora, true),
      h('p', {class: 'dica'}, h('span', {'aria-hidden': 'true'}, '✦'), ' Está na certidão. Sem ela, ', h('b', null, 'sem ascendente'), '.'),
      h('label', {for: 'cidade'}, 'Cidade onde nasceu'), caixa('busca', cidade.campo, true), cidade.lista,
      h('button', {class: 'principal'}, 'Ver meu mapa', icone('noite'))),
    h('p', {class: 'seguro'}, icone('escudo'), h('span', null, 'Cálculo no seu aparelho.', h('br'), 'Seus dados não são enviados.')),
    s.data && h('p', {class: 'rodape-mapa'}, h('button', {type: 'button', class: 'texto', onclick: () => ir('ceu')}, 'Voltar ao meu céu'))));
}

// ---------- o que as telas 2 e 3 precisam ----------
function calcular() {
  const s = estado(), cidade = cidadeDe(s), m = completo(s.data, s.hora, cidade);
  // Sem a hora, o que muda no correr do dia fica em aberto: a Lua anda uns 13 graus por dia.
  const duvida = n => { if (s.hora) return null; const a = completo(s.data, '00:00', cidade)[n].idx, b = completo(s.data, '23:59', cidade)[n].idx; return a !== b ? [a, b] : null; };
  return {s, cidade, m, duvida, lista: aspectos(m, s.hora ? NOMES : NOMES.filter(n => n !== 'moon'))};
}
const guardadas = () => (estado().paginas || []).filter(n => n >= 1 && n <= TOTAL).sort((a, b) => a - b);

// ---------- 2. O céu dela ----------
// Toque num planeta: as linhas dele acendem e o meio da roda conta o que são.
function toqueNaRoda(caixa, m, lista) {
  const balao = h('div', {class: 'conta-planeta', role: 'status', hidden: true});
  let atual = null;
  const mostrar = n => {
    atual = atual === n ? null : n;
    caixa.classList.toggle('foco', !!atual);
    caixa.querySelectorAll('.asp').forEach(x => x.classList.toggle('on', x.dataset.a === atual || x.dataset.b === atual));
    caixa.querySelectorAll('.ponto').forEach(x => x.classList.toggle('on', x.dataset.p === atual));
    balao.hidden = !atual; if (!atual) return;
    const dele = lista.filter(a => a.a === atual || a.b === atual).slice(0, 3);
    balao.replaceChildren(h('b', null, `${PLANETAS[atual][0]} em ${SIGN_NAMES[m[atual].idx]}`), h('small', null, PLANETAS[atual][1]),
      ...dele.map(a => h('span', {class: tom(a)}, `${EXPLICA[a.tipo]} ${PLANETAS[a.a === atual ? a.b : a.a][0]}`)),
      h('button', {type: 'button', class: 'texto', onclick: () => ir('p' + PAGINA_DE[atual])}, 'Ler'));
  };
  const svg = caixa.querySelector('svg');
  // Os planetas são pequenos no celular: vale o mais próximo do dedo.
  svg.addEventListener('click', e => {
    let perto = null, menor = 34;
    caixa.querySelectorAll('.ponto').forEach(x => { const r = x.querySelector('.alvo').getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < menor) { menor = d; perto = x.dataset.p; } });
    perto ? mostrar(perto) : atual && mostrar(atual);
  });
  svg.addEventListener('keydown', e => { const p = e.target.closest?.('.ponto'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); mostrar(p.dataset.p); } });
  caixa.append(balao);
}

function caixaDeGuardados(dados) {
  const lista = guardadas(), caixa = h('dialog', {class: 'vidro guardados', 'aria-label': 'Guardados'});
  const fechar = () => caixa.close();
  caixa.append(h('button', {type: 'button', class: 'redondo', 'aria-label': 'Fechar', onclick: fechar}, icone('fechar')), h('h2', null, 'Guardados'),
    h('p', null, 'O seu mapa já fica guardado neste aparelho. É só voltar aqui.'),
    h('button', {type: 'button', class: 'principal', onclick: async e => {
      const botao = e.currentTarget; botao.disabled = true;
      const url = await imagem(dados);
      if (!url) { botao.disabled = false; botao.after(h('p', {role: 'alert'}, 'Não consegui montar a imagem neste navegador.')); return; }
      // Dentro do Instagram o botão de baixar costuma falhar calado. Com a imagem na tela, ela toca e segura.
      botao.replaceWith(h('img', {class: 'previa-mapa', src: url, alt: 'Imagem do seu mapa astral'}), h('a', {class: 'principal', href: url, download: 'meu-mapa-astral.png'}, icone('baixar'), 'Baixar'), h('p', {class: 'suave', role: 'status'}, 'Se não baixar, toque e segure na imagem.'));
      caixa.addEventListener('close', () => setTimeout(() => URL.revokeObjectURL(url), 30000));
    }}, icone('baixar'), 'Fazer a imagem do mapa'),
    lista.length ? h('ul', null, lista.map(n => h('li', null, h('a', {href: '#p' + n, onclick: fechar}, h('small', null, `${n} de ${TOTAL}`), TEMAS[n - 1], icone('abrir')))))
      : h('p', {class: 'suave'}, 'Na leitura, toque no marcador da página que quiser reler. Ela aparece aqui.'));
  caixa.addEventListener('click', e => { if (e.target === caixa) fechar(); });
  caixa.addEventListener('close', () => caixa.remove());
  document.body.append(caixa); caixa.showModal();
}

let contou = false;
function ceu() {
  const dados = calcular(), {s, cidade, m, duvida, lista} = dados;
  guardar({visto: {...s.visto, mapa: Date.now()}});
  if (!contou) { contou = true; evento('mapa'); }
  const caixa = h('div', {class: 'roda-ceu'}); caixa.innerHTML = roda(m, lista); toqueNaRoda(caixa, m, lista);
  const conta = ELEMENTOS.map((_, e) => [...NOMES, 'asc'].filter(n => m[n] && m[n].idx % 4 === e).length), pct = porcento(conta);
  const dia = new Date(s.data + 'T12:00:00').toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric'});
  const ponto = () => h('i', {'aria-hidden': 'true'}, '•');
  const cartao = (n, nome, p) => {
    const ou = n !== 'asc' && duvida(n), falta = n === 'asc' && !p;
    return h('button', {type: 'button', class: 'vidro astro', onclick: () => falta ? ir('dados') : ir('p' + PAGINA_DE[n])}, icone(n === 'sun' ? 'sol' : n, 'astro-icone m-' + n, n === 'sun' ? 1.1 : 1.6),
      h('span', null, nome), h('b', {class: ou || falta ? 'duplo' : ''}, falta ? 'Falta a hora' : ou ? `${SIGN_NAMES[ou[0]]} ou ${SIGN_NAMES[ou[1]]}` : SIGN_NAMES[p.idx]),
      h('small', null, falta ? 'Informar' : ou ? 'depende da hora' : s.hora ? [graus(p), ponto(), `Casa ${casaDe(m, p) + 1}`] : `perto de ${p.deg}°`));
  };
  tela.replaceChildren(h('div', {class: 'ceu-dela entra'},
    h('div', {class: 'cabeca'},
      h('button', {type: 'button', class: 'redondo', 'aria-label': 'Guardados', onclick: () => caixaDeGuardados(dados)}, icone('marcar')),
      h('div', null, voluta(), h('h1', null, s.nome ? [h('em', null, `${s.nome},`), h('span', null, 'esse é o seu céu')] : h('span', {class: 'sem-nome'}, 'Esse é o seu céu'))),
      h('button', {type: 'button', class: 'redondo', 'aria-label': 'Enviar para uma amiga', onclick: async () => { const r = await enviar(dados); if (r) recado(r); }}, icone('enviar'))),
    h('p', {class: 'quando'}, dia, ponto(), s.hora || 'sem hora', (s.hora || s.local || s.cidade != null) && [ponto(), cidade.name.replace(/ \(..\)$/, '')]),
    h('div', {class: 'lado-roda'}, caixa, h('p', {class: 'dica-roda'}, 'Toque em um planeta para ver o que ele diz de você. Linha ', h('span', {class: 'facil'}, 'dourada ajuda'), ', linha ', h('span', {class: 'tenso'}, 'lilás pede ajuste'), '.')),
    h('div', {class: 'lado-texto'},
      h('div', {class: 'tres'}, cartao('sun', 'Sol', m.sun), cartao('moon', 'Lua', m.moon), cartao('asc', 'Ascendente', m.asc)),
      h('h2', {class: 'entre-fios'}, h('span', null, 'Equilíbrio dos ', h('em', null, 'Elementos'))),
      h('div', {class: 'elementos-barras'}, ELEMENTOS.map(([nome, ic], e) => h('p', {class: ic}, icone(ic, 'bolinha'), h('span', null, nome), h('i', {'aria-hidden': 'true'}, h('b', {style: `width:${pct[e]}%`})), h('small', null, `${pct[e]}%`)))),
      h('button', {type: 'button', class: 'principal ler', onclick: () => ir('p1')}, h('span', {'aria-hidden': 'true'}, '✧'), h('span', null, 'Ler minha interpretação'), icone('seta')),
      h('p', {class: 'abaixo'}, 'Interpretação personalizada', ponto(), `${TOTAL} páginas`),
      h('p', {class: 'rodape-mapa'}, h('button', {type: 'button', class: 'texto', onclick: () => ir('dados')}, 'Corrigir meus dados')))));
}

// ---------- 3. A leitura, página por página ----------
function oDiaDeHoje({s, cidade, m, lista}, plano) {
  const agora = new Date(), toques = transits(natal(s.data, s.hora, cidade), natal(agora.toISOString().slice(0, 10), '12:00')), eu = m.sun.idx;
  const luas = Array.from({length: 5}, (_, i) => { const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i, 12), l = natal(d.toISOString().slice(0, 10), '12:00').moon.idx;
    return h('li', {class: i ? '' : 'hoje'}, signo(l), h('b', null, i ? d.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'}) : 'Hoje'), h('small', null, SIGN_NAMES[l])); });
  const paginas = h('nav', {class: 'atalhos-leitura', id: 'paginas', hidden: true, 'aria-label': 'Páginas da leitura'}, TEMAS.slice(0, -1).map((tema, i) => h('a', {class: 'vidro', href: '#p' + (i + 1)}, icone(ICONE_DE[i], 'quadro'), h('span', null, h('small', null, `${i + 1} de ${TOTAL}`), h('b', null, tema)), icone('abrir'))));
  const reler = curto('Reler', () => { paginas.hidden = !paginas.hidden; reler.setAttribute('aria-expanded', String(!paginas.hidden)); }, 'abrir', {'aria-expanded': 'false', 'aria-controls': 'paginas', 'aria-label': 'Reler uma página'});
  return [
    h('div', {class: 'vidro texto-pagina'}, toques.length ? toques.map(t => h('p', null, h('b', null, t.title + '. '), t.text)) : h('p', null, 'Hoje nenhum planeta rápido toca forte o seu mapa. Dia de seguir o seu ritmo.'),
      h('p', {class: 'fecho'}, 'A Lua nos próximos dias:'), h('ol', {class: 'luas'}, luas)),
    h('div', {class: 'vidro texto-pagina'}, h('h2', null, 'Como os seus planetas conversam'),
      h('p', null, `No seu mapa, ${lista.filter(a => tom(a) !== 'tenso').length} ligações ajudam você e ${lista.filter(a => tom(a) === 'tenso').length} pedem ajuste.`),
      plano === 2 ? curtos(curto('Abrir o mapa a fundo', () => ir('fundo'), 'seta'))
        : [h('p', null, 'Cada uma explicada, junto com as 12 áreas da sua vida, faz parte do plano anual.'), curtos(curto('Ver o plano anual', '../experiencia/?anual'))]),
    h('a', {class: 'principal', href: '../combinar/'}, 'Ver a combinação de vocês dois', icone('seta')),
    curtos(reler, curto('Meu dia', '../hoje/', 'seta', {'aria-label': 'Meu dia de hoje'}), curto('Meu signo', `../signos/?eu=${SLUG[eu]}`, 'seta', {'aria-label': `Meu signo: com quem ${SIGN_NAMES[eu]} combina`})),
    paginas,
    plano < 1 && ofertas()
  ];
}

// ---------- o mapa a fundo, do plano anual ----------
// Uma área de cada vez: a primeira aberta, as outras a um toque.
async function fundo() {
  const plano = await planoAtual();
  if (location.hash !== '#fundo') return;
  if (plano < 2) { location.replace('../experiencia/?anual'); return; }
  const {s, m, lista} = calcular(), topo = h('div', {class: 'cabeca'}, h('button', {type: 'button', class: 'redondo', 'aria-label': 'Voltar ao meu céu', onclick: () => ir('ceu')}, icone('fechar')), h('a', {class: 'redondo', href: '../experiencia/', 'aria-label': 'Voltar ao início'}, icone('casa')));
  const titulo = h('h1', {tabindex: -1}, 'O seu mapa ', h('em', null, 'a fundo'));
  const por = (...dentro) => { tela.replaceChildren(h('div', {class: 'leitura a-fundo entra'}, topo, constelacao(0, 'c1'), h('p', {class: 'onde'}, h('span', {'aria-hidden': 'true'}, '✦'), 'Plano anual'), titulo, dentro)); window.scrollTo(0, 0); titulo.focus({preventScroll: true}); };
  if (!s.hora) return por(h('div', {class: 'vidro texto-pagina'}, h('p', null, 'As áreas da sua vida dependem da hora em que você nasceu. Está na certidão de nascimento.')), h('button', {type: 'button', class: 'principal', onclick: () => ir('dados')}, 'Colocar a hora', icone('hora')));
  const f = aFundo(m, lista), planetas = a => a.planetas.map(p => h('p', null, icone(p.id, 'm-' + p.id), h('span', null, h('b', null, `${p.nome} em ${p.onde}. `), p.texto)));
  const ligacoes = (t, explica, itens) => itens.length > 0 && h('details', {class: 'vidro area'}, h('summary', null, h('span', null, h('b', null, t), h('small', null, `${itens.length} ${itens.length === 1 ? 'ligação' : 'ligações'}`)), icone('abrir')), h('p', {class: 'suave'}, explica), itens.map(x => h('p', null, h('b', null, x.nome + '. '), x.texto)));
  por(h('p', {class: 'explica'}, 'O céu se divide em 12 áreas da vida. Comece pela que mais fala de você; as outras abrem com um toque.'),
    f.cheias.map((a, i) => h('details', {class: 'vidro area', open: !i}, h('summary', null, h('span', null, h('b', null, a.nome), h('small', null, a.planetas.map(p => p.nome).join(', '))), icone('abrir')),
      h('p', {class: 'suave'}, a.diz), h('div', {class: 'planetas-area'}, planetas(a)), h('p', {class: 'experimente'}, h('b', null, 'Experimente: '), a.usar))),
    f.vazias.length > 0 && h('details', {class: 'vidro area'}, h('summary', null, h('span', null, h('b', null, 'As áreas sem planeta'), h('small', null, `${f.vazias.length} áreas`)), icone('abrir')),
      h('p', {class: 'suave'}, 'Área sem planeta não é falta. O signo em que ela começa conta como você vive aquilo.'), f.vazias.map(a => h('p', null, h('b', null, a.nome + '. '), a.abre))),
    h('h2', null, 'Como os seus planetas conversam'),
    ligacoes('O que ajuda você', 'Vem fácil. Vale usar de propósito.', f.flui), ligacoes('O que pede ajuste', 'Não é defeito. É onde você sente dois lados puxando.', f.ajuste), ligacoes('O que anda junto', 'Dois lados seus que aparecem ao mesmo tempo.', f.juntos),
    h('a', {class: 'principal', href: '../experiencia/'}, 'Voltar ao início', icone('casa')), curtos(curto('Ler as 8 páginas', () => ir('p1'), 'livro')));
}

async function leitura(n, acabouDeAbrir) {
  const dados = calcular(), {m, duvida} = dados, plano = await planoAtual(), aberta = n <= LIVRES || temEmail() || plano > 0;
  if (location.hash !== '#p' + n) return;
  const p = pagina(n, m, {duvida, casas: plano === 2}), salva = guardadas().includes(n);
  const marcar = h('button', {type: 'button', class: 'redondo', 'aria-label': 'Guardar esta página', 'aria-pressed': String(salva), onclick: () => {
    const agora = !guardadas().includes(n); guardar({paginas: agora ? [...guardadas(), n] : guardadas().filter(x => x !== n)});
    marcar.setAttribute('aria-pressed', String(agora)); recado(agora ? 'Página guardada. Ela fica no marcador do seu céu.' : 'Página retirada dos guardados.');
  }}, icone('marcar'));
  const titulo = h('h1', {tabindex: -1}, p.titulo.map(([t, ouro]) => ouro ? h('em', null, t) : t));
  tela.replaceChildren(h('div', {class: 'leitura entra'},
    h('div', {class: 'cabeca'}, h('button', {type: 'button', class: 'redondo', 'aria-label': 'Voltar ao meu céu', onclick: () => ir('ceu')}, icone('fechar')),
      h('div', {class: 'passos-leitura', role: 'img', 'aria-label': `Página ${n} de ${TOTAL}`}, TEMAS.map((_, i) => h('i', {class: i + 1 === n ? 'on' : i + 1 < n ? 'foi' : ''}))), marcar),
    constelacao(0, 'c1'), emblema(p.emblema),
    h('p', {class: 'onde'}, h('span', {'aria-hidden': 'true'}, '✦'), `${n} de ${TOTAL} · ${p.tema}`), titulo,
    acabouDeAbrir && h('p', {class: 'liberado', role: 'status'}, 'Pronto: as 8 páginas estão liberadas neste aparelho.'),
    !aberta ? portao('Continue a sua leitura', ['Vênus, Mercúrio e Marte: como você ama, fala e age', 'Onde você cresce e onde se cobra demais', 'O céu de hoje no seu mapa', 'Horóscopo do dia, calendário e lugares'], () => leitura(n, true))
      : n === TOTAL ? oDiaDeHoje(dados, plano) : [
        h('div', {class: 'vidro texto-pagina'}, p.paragrafos.map(t => h('p', null, t)), p.destaque && [fio(), h('p', {class: 'fecho'}, p.destaque[0] + ' ', h('em', null, p.destaque[1]))],
          p.semHora && h('p', {class: 'fecho'}, n === 1 && !duvida('sun') ? 'Com a hora do nascimento aparece também o seu ascendente. ' : '', h('button', {type: 'button', class: 'texto', onclick: () => ir('dados')}, 'Informar a hora'))),
        h('blockquote', {class: 'vidro ouro'}, h('span', {class: 'aspas', 'aria-hidden': 'true'}, '“'), h('p', null, p.frase[0], ' ', h('em', null, p.frase[1])), laco()),
        h('button', {type: 'button', class: 'principal', onclick: () => ir('p' + (n + 1))}, `Continuar: ${TEMAS[n][0].toLowerCase()}${TEMAS[n].slice(1)}`, icone('seta'))],
    h('p', {class: 'rodape-mapa'}, n > 1 && [h('a', {href: '#p' + (n - 1)}, 'Página anterior'), ' '], h('span', {'aria-hidden': 'true'}, '✦'), ' ', h('a', {href: '../carta-do-dia/'}, 'Ver a carta de hoje'))));
  window.scrollTo(0, 0); titulo.focus({preventScroll: true});
}

function desenhar() {
  document.querySelector('.recado')?.remove();
  const onde = location.hash.slice(1), n = /^p([1-9])$/.test(onde) ? Number(onde[1]) : 0;
  if (!estado().data || onde === 'dados') formulario();
  else if (onde === 'fundo') { fundo(); return; }
  else if (n && n <= TOTAL) { leitura(n); return; }
  else ceu();
  window.scrollTo(0, 0);
}
casca('mapa');
window.addEventListener('hashchange', desenhar);
desenhar();
