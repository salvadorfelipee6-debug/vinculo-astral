// Os perfis que ela acompanha: stories dos dois signos, linha do tempo e caminhos possíveis.
// Tudo fica no aparelho.
import {natal, compatibility, SIGN_NAMES, SIGN_GLYPHS} from '../membros/astro.js';
import * as ceu from './ceu.js';
import {campoData, isoDe} from './base.js';
import {capitulos} from '../combinar/capitulos.js';
import {porArea} from '../signos/areas.js';
import {juntarEle} from './rotina.js';

export const EVENTOS = {sumiu: 'Sumiu', voltou: 'Voltou', mensagem: 'Mandou mensagem', encontro: 'A gente se viu', carinho: 'Foi carinhoso', briga: 'Teve atrito', nota: 'Anotação'};
const ESTADOS = ['Conhecendo', 'Ficando', 'Esfriou', 'Sumiu', 'Voltou', 'Encerrado'];
// "2 sumiços e 1 volta", ou "nada anotado": nunca "0 sumiço(s)".
export const noMes = ({sumiu, voltou}) => [sumiu && `${sumiu} ${sumiu > 1 ? 'sumiços' : 'sumiço'}`, voltou && `${voltou} ${voltou > 1 ? 'voltas' : 'volta'}`].filter(Boolean).join(' e ') || 'nada anotado';
const DIA = 86400000;
// Registros feitos dentro da trilha contam como sumiço ou volta.
const chave = d => d.tipo === 'fato' ? d.texto : d.tipo === 'sumiu' ? 'sumiu' : d.tipo === 'resposta' ? 'voltou' : null;
const data = q => new Date(q).toLocaleDateString('pt-BR', {day: '2-digit', month: 'short'});
const elemento = i => ['Fogo', 'Terra', 'Ar', 'Água'][i % 4];
const juntos = (i, j) => {
  const par = [elemento(i), elemento(j)];
  const chave = ['Ar+Fogo', 'Terra+Água', 'Fogo+Terra', 'Ar+Água'].find(k => k === par.join('+') || k === [...par].reverse().join('+'));
  return compatibility(i, j, chave);
};

export function criarPessoas({h, botao, principal, cartao, mostrar, s, salvar, ouvir, signo, inicio, percurso}) {
  s.pessoas ||= [];
  // Quem ela cadastrou na entrada vira o primeiro perfil.
  function lista() {
    if (!s.pessoas.length && s.apelido) {
      s.pessoas.push({id: 'p1', nome: s.apelido, signo: s.signoDele ?? null, estado: s.situacao === 'bem' ? 'Ficando' : 'Esfriou'});
      s.atual = 'p1'; salvar();
    }
    juntarEle(s); // a data que ela deu em outra tela vale aqui também
    return s.pessoas;
  }
  const aqui = () => document.getElementById('abas').dataset.atual = 'pessoas';
  const achar = id => lista().find(p => p.id === id);
  const principalDela = () => achar(s.atual) || lista()[0];
  const eventos = id => s.diario.filter(d => chave(d) && (d.p || lista()[0]?.id) === id).sort((a, b) => b.quando - a.quando);
  const titulo = e => EVENTOS[chave(e)] || chave(e);
  const avatar = (p, classe = '') => h('span', {class: 'avatar ' + classe, 'aria-hidden': 'true'}, (p.nome || '?').trim()[0].toUpperCase(), s.signos !== false && p.signo != null && h('i', null, SIGN_GLYPHS[p.signo]));

  function numeros(id) {
    const todos = eventos(id), mes = todos.filter(e => Date.now() - e.quando < 30 * DIA);
    return {todos, sumiu: mes.filter(e => chave(e) === 'sumiu').length, voltou: mes.filter(e => chave(e) === 'voltou').length, ha: todos.length ? Math.floor((Date.now() - todos[0].quando) / DIA) : null};
  }

  // ---------- Stories ----------
  function paginas(p) {
    const meu = signo(), n = numeros(p.id), hoje = new Date();
    const historico = ['Entre vocês', n.sumiu || n.voltou ? `${noMes(n)} em 30 dias` : 'A história de vocês', n.todos[0] ? `Último registro: ${titulo(n.todos[0]).toLowerCase()}, ${data(n.todos[0].quando)}.` : 'Ainda não há nada anotado. Conte a primeira coisa que aconteceu.'];
    if (s.signos === false) return [historico];
    const dele = p.signo != null && ceu.dia(hoje, p.signo), dela = meu != null && ceu.dia(hoje, meu);
    const par = dele && dela && juntos(meu, p.signo);
    return [
      dela && [`Você · ${SIGN_NAMES[meu]}`, dela.titulo, dela.texto],
      dele ? [`${p.nome} · ${SIGN_NAMES[p.signo]}`, dele.titulo, 'É o clima simbólico do signo de quem você acompanha. Não diz o que a pessoa vai fazer.'] : [p.nome, 'Falta o signo', 'Coloque o signo ou o nascimento no perfil.'],
      par && ['Vocês dois', `${SIGN_NAMES[meu]} e ${SIGN_NAMES[p.signo]}`, `${par.hook} Atenção: ${par.friction.toLowerCase()}`],
      dela && ['Para hoje', ceu.ROTULO[dela.tipo], dela.fazer],
      historico
    ].filter(Boolean);
  }
  function fechar() { document.querySelector('.story-full')?.remove(); window.speechSynthesis?.cancel(); document.body.style.overflow = ''; }
  function story(p) {
    fechar();
    const telas = paginas(p); let i = 0;
    const marcas = h('div', {class: 'marcas'}, telas.map(() => h('i')));
    const miolo = h('div', {class: 'story-miolo'});
    const pintar = () => {
      miolo.replaceChildren(h('p', {class: 'rotulo'}, telas[i][0]), h('h2', null, telas[i][1]), h('p', null, telas[i][2]));
      [...marcas.children].forEach((m, k) => m.className = k <= i ? 'feita' : '');
    };
    const ir = passo => { window.speechSynthesis?.cancel(); i += passo; if (i >= telas.length) { fechar(); return perfil(p.id); } i = Math.max(0, i); pintar(); };
    const falar = () => { speechSynthesis.cancel(); const f = new SpeechSynthesisUtterance(telas[i].join('. ')); f.lang = 'pt-BR'; speechSynthesis.speak(f); };
    document.body.append(h('div', {class: 'story-full', role: 'dialog', 'aria-label': `Stories de ${p.nome}`},
      marcas, h('div', {class: 'story-topo'}, avatar(p, 'mini'), h('b', null, p.nome), 'speechSynthesis' in window && botao('🔊', falar, 'story-som'), botao('✕', fechar, 'story-x')),
      miolo, h('div', {class: 'story-pe'}, botao('Voltar', () => ir(-1), 'volta'), principal('Próximo', () => ir(1)))));
    document.body.style.overflow = 'hidden';
    pintar();
  }
  const fileira = () => h('div', {class: 'fileira'},
    lista().map(p => h('button', {type: 'button', class: 'bolha', onclick: () => story(p)}, avatar(p, 'anel'), h('small', null, p.nome))),
    h('button', {type: 'button', class: 'bolha', onclick: () => editar()}, h('span', {class: 'avatar mais', 'aria-hidden': 'true'}, '+'), h('small', null, 'Adicionar')));

  // ---------- Publicações ----------
  const publicacao = (e, comNome) => {
    const p = achar(e.p) || lista()[0];
    return h('article', {class: 'post'},
      h('div', {class: 'post-topo'}, avatar(p, 'mini'), h('div', null, h('b', null, comNome ? p.nome : titulo(e)), h('small', null, data(e.quando))),
        !comNome && botao('Apagar', () => { s.diario.splice(s.diario.indexOf(e), 1); salvar(); perfil(p.id); }, 'volta')),
      comNome && h('p', null, titulo(e)), e.det && h('p', {class: 'suave'}, e.det),
      comNome && botao('Ver perfil', () => perfil(p.id), 'link'));
  };
  const recentes = (n = 5) => s.diario.filter(d => chave(d) && lista().length).sort((a, b) => b.quando - a.quando).slice(0, n).map(e => publicacao(e, true));

  // ---------- Perfil ----------
  function pessoas() {
    aqui();
    mostrar(h('h1', null, 'Seus vínculos'), h('p', {class: 'suave'}, 'Anote quando ele some, volta ou marca um encontro. Com o tempo, dá para ver o que se repete. Só você vê.'),
      lista().map(p => { const n = numeros(p.id); return h('button', {type: 'button', class: 'linha-pessoa', onclick: () => perfil(p.id)}, avatar(p), h('span', null, h('b', null, p.nome), h('small', null, `${p.estado || 'Sem situação'} · ${noMes(n)} neste mês`)), h('em', null, '›')); }),
      principal('Adicionar vínculo', () => editar()), botao('Meu percurso', percurso), botao('Baixar meu histórico', exportar, 'link'));
  }
  function caminhos(p) {
    const n = numeros(p.id), parar = n.sumiu >= 3 || p.estado === 'Encerrado';
    const bloco = (t, fazer, ver) => cartao(h('h2', null, t), h('p', null, fazer), h('p', {class: 'suave'}, `O que observar: ${ver}`));
    return [
      h('p', {class: 'suave'}, 'Três caminhos para escolher. Nenhum é previsão.'),
      parar && cartao(h('p', {class: 'rotulo'}, 'Hora de pensar em parar'), h('p', null, p.estado === 'Encerrado' ? 'Você marcou como encerrado. Antes de chamar, releia a linha do tempo.' : 'Foram três ou mais sumiços no mês. Repetir a tentativa costuma custar mais do que esperar.')),
      bloco('Se você chamar', p.estado === 'Sumiu' ? 'Mande uma mensagem só, curta, sem cobrança, e não emende outra.' : 'Proponha algo concreto, com dia e hora.', 'se a resposta vem com data e interesse, ou só com "depois a gente vê".'),
      bloco('Se você esperar', 'Escolha um prazo, por exemplo sete dias, e marque o que vai fazer por você nesse tempo.', 'se a procura vem sem você puxar, e como você fica sem ela.'),
      bloco('Se você colocar um limite', 'Diga uma vez o que você precisa, em uma frase, e o que fará se não houver.', 'se muda a atitude, e não só a conversa.'),
      parar && cartao(h('h2', null, 'Sinais para encerrar'), h('p', null, 'Só aparece quando precisa de algo. Promete e não cumpre. Você se sente pior depois de falar.'))
    ];
  }
  function perfil(id, aba = 'linha') {
    aqui();
    const p = achar(id); if (!p) return pessoas();
    s.atual = id; salvar();
    const n = numeros(id), meu = signo();
    let corpo;
    if (aba === 'linha') {
      let tipo = 'mensagem';
      const det = h('input', {type: 'text', maxlength: 140, placeholder: 'Detalhe (opcional)', 'aria-label': 'Detalhe'});
      const quando = h('input', {type: 'date', value: ceu.iso(new Date()), max: ceu.iso(new Date()), 'aria-label': 'Data'});
      const tipos = Object.entries(EVENTOS).map(([k, t]) => h('button', {type: 'button', class: 'chip', 'aria-pressed': String(k === tipo), onclick: e => { tipo = k; tipos.forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); }}, t));
      corpo = [cartao(h('h2', null, 'O que aconteceu?'), h('div', {class: 'grade dois'}, tipos), det, quando, h('p', {class: 'suave'}, 'Só você vê. Fica neste aparelho.'), principal('Guardar no histórico', () => {
        const hoje = quando.value === ceu.iso(new Date()) || !quando.value;
        s.diario.push({quando: hoje ? Date.now() : new Date(quando.value + 'T12:00').getTime(), tipo: 'fato', texto: tipo, det: det.value.trim(), p: id});
        if (tipo === 'sumiu') p.estado = 'Sumiu'; if (tipo === 'voltou') p.estado = 'Voltou';
        salvar(); perfil(id);
      })), n.todos.length ? n.todos.map(e => publicacao(e)) : h('p', {class: 'suave'}, 'A história começa no primeiro registro.')];
    } else if (aba === 'sobre') {
      const par = s.signos !== false && meu != null && p.signo != null && juntos(meu, p.signo);
      corpo = [par && cartao(h('p', {class: 'rotulo'}, `${SIGN_NAMES[meu]} e ${SIGN_NAMES[p.signo]}`), h('h2', null, 'O que puxa e onde pega'), h('p', null, par.hook), h('p', null, par.friction), h('p', {class: 'suave'}, 'Leitura simbólica dos signos.')),
        cartao([['Como se conheceram', p.como], ['Desde', p.desde], ['O que você gosta', p.bom], ['O que incomoda', p.ruim]].map(([t, v]) => h('p', null, h('b', null, t + ': '), v || 'não preenchido'))),
        botao('Editar perfil', () => editar(id)),
        botao('Apagar este perfil', () => { if (!confirm(`Apagar o perfil e o histórico de ${p.nome}? Não dá para desfazer.`)) return; const dele = new Set(eventos(id)); s.diario = s.diario.filter(d => !dele.has(d)); s.pessoas = s.pessoas.filter(x => x.id !== id); if (!s.pessoas.length) delete s.apelido; salvar(); pessoas(); }, 'link')];
    } else if (aba === 'signos') {
      corpo = meu != null && p.signo != null ? [h('p', {class: 'suave'}, `${SIGN_NAMES[meu]} e ${SIGN_NAMES[p.signo]}. Toque em cada parte.`), cartao(h('h2', null, 'Amor'), h('p', null, porArea(meu, p.signo)[0])),
        capitulos(meu, p.signo).map(c => h('details', {class: 'cartao capitulo-vinculo'}, h('summary', null, h('h2', null, c.titulo)), h('p', null, c.inteiro), c.partes.map(([t, d]) => [h('p', null, h('b', null, t + ': '), d), t === 'Uma mensagem possível' && botao('Copiar a mensagem', e => navigator.clipboard.writeText(d).then(() => e.target.textContent = 'Copiada'), 'volta')])))]
        : cartao(h('p', null, p.signo == null ? `Falta o signo de ${p.nome}.` : 'Falta a sua data de nascimento, na aba Céu.'), p.signo == null && botao('Colocar o signo', () => editar(id)));
    } else corpo = caminhos(p);
    mostrar(h('div', {class: 'capa'}, h('button', {type: 'button', class: 'bolha', 'aria-label': `Ver stories de ${p.nome}`, onclick: () => story(p)}, avatar(p, 'anel grande')), h('h1', null, p.nome),
        h('p', {class: 'suave'}, [p.estado, s.signos !== false && p.signo != null && SIGN_NAMES[p.signo]].filter(Boolean).join(' · '))),
      h('div', {class: 'contas'}, [[n.sumiu, n.sumiu === 1 ? 'sumiço no mês' : 'sumiços no mês'], [n.voltou, n.voltou === 1 ? 'volta no mês' : 'voltas no mês'], [n.ha ?? '–', n.ha === 1 ? 'dia do último' : 'dias do último']].map(([v, t]) => h('div', null, h('b', null, String(v)), h('small', null, t)))),
      h('div', {class: 'abas'}, [['linha', 'Linha do tempo'], s.signos !== false && ['signos', 'Amor e signos'], ['sobre', 'Sobre'], ['caminhos', 'Caminhos']].filter(Boolean).map(([k, t]) => h('button', {type: 'button', 'aria-pressed': String(k === aba), onclick: () => perfil(id, k)}, t))),
      corpo, aba === 'caminhos' && ouvir());
  }
  function editar(id) {
    aqui();
    const p = id ? achar(id) : {};
    const campo = (rotulo, k, attrs = {}) => h('label', {class: 'campo'}, rotulo, h('input', {type: 'text', name: k, maxlength: 120, value: p[k] || '', ...attrs}));
    const escolha = (rotulo, k, opcoes, atual) => h('label', {class: 'campo'}, rotulo, h('select', {name: k}, opcoes.map(([v, t]) => h('option', {value: v, selected: String(v) === String(atual ?? '') ? '' : null}, t))));
    mostrar(h('h1', null, id ? 'Editar perfil' : 'Quem é a pessoa?'), h('p', {class: 'suave'}, 'Só o apelido é obrigatório.'),
      h('form', {onsubmit: e => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.target));
        f.nascimento = isoDe(f.nascimento);
        const novo = {...p, id: id || 'p' + Date.now(), nome: f.nome.trim(), estado: f.estado, como: f.como, desde: f.desde, bom: f.bom, ruim: f.ruim, nascimento: f.nascimento,
          signo: f.nascimento ? natal(f.nascimento, '12:00').sun.idx : f.signo === '' ? null : Number(f.signo)};
        if (!novo.nome) return;
        lista(); const i = s.pessoas.findIndex(x => x.id === novo.id);
        if (i < 0) s.pessoas.push(novo); else s.pessoas[i] = novo;
        if (s.pessoas[0].id === novo.id) { s.apelido = novo.nome; s.signoDele = novo.signo; s.dataDele = novo.nascimento || ''; }
        salvar(); perfil(novo.id);
      }},
        campo('Apelido', 'nome', {required: '', maxlength: 30}),
        escolha('Situação', 'estado', ESTADOS.map(x => [x, x]), p.estado || 'Conhecendo'),
        s.signos !== false && [escolha('Signo', 'signo', [['', 'Não sei'], ...SIGN_NAMES.map((t, i) => [i, t])], p.signo), h('label', {class: 'campo'}, 'Ou a data de nascimento', campoData(p.nascimento, {name: 'nascimento', 'aria-label': null}))],
        campo('Como se conheceram', 'como'), campo('Desde quando', 'desde'), campo('O que você gosta', 'bom'), campo('O que incomoda', 'ruim'),
        h('button', {class: 'principal'}, 'Salvar')),
      botao('Voltar', pessoas, 'link'));
  }
  function exportar() {
    const linhas = lista().flatMap(p => [`== ${p.nome} (${p.estado || ''}) ==`, ...eventos(p.id).reverse().map(e => `${new Date(e.quando).toLocaleDateString('pt-BR')}  ${titulo(e)}${e.det ? ' - ' + e.det : ''}`), '']);
    const notas = s.diario.filter(d => d.tipo === 'nota').map(d => `${new Date(d.quando).toLocaleDateString('pt-BR')}  ${d.texto}`);
    const a = h('a', {href: URL.createObjectURL(new Blob([[...linhas, notas.length ? '== Meu diário ==' : '', ...notas].join('\r\n')], {type: 'text/plain;charset=utf-8'})), download: 'meu-historico.txt'});
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return {lista, pessoas, perfil, editar, fileira, recentes, principal: principalDela, fechar, exportar, avatar};
}
