// A área do dia a dia: Hoje, Conversa e Céu. Tudo o que ela escreve fica no aparelho;
// a única saída é a leitura por inteligência artificial, que só acontece se ela pedir e aceitar.
import {natal, moonSvg, SIGN_NAMES} from '../membros/astro.js';
import * as ceu from './ceu.js';
import {campoData, isoDe, ANUAL} from './base.js';
import {blocoAreas} from '../signos/areas.js';
import {criarPessoas} from './pessoas.js';
import {criarPlanos} from './planos.js';
import {SITUACOES, porId, lerMensagem, revisar, ATIVIDADES} from './guia.js';

const NIVEIS = [[0, 'Lua nova'], [5, 'Lua crescente'], [12, 'Quarto crescente'], [25, 'Lua cheia']];
const fmt = (d, o = {day: '2-digit', month: '2-digit'}) => new Date(d).toLocaleDateString('pt-BR', o);

export function criarArea({h, botao, principal, cartao, mostrar, s, salvar, anotar, celular, painel, lembrete, ouvir, percurso, travar, plano, bloquear, meuMapa, abrirModal, fecharModal}) {
  s.feitas ||= {}; s.visto ||= {};
  const vi = k => { if (!s.visto[k]) { s.visto[k] = Date.now(); salvar(); } };
  const hojeIso = () => ceu.iso(new Date());
  const rotulo = t => h('p', {class: 'rotulo'}, t);
  const chips = (lista, atual, ir) => h('div', {class: 'abas'}, lista.map(([k, t]) => h('button', {type: 'button', 'aria-pressed': String(k === atual), onclick: () => ir(k)}, t)));
  const gente = criarPessoas({h, botao, principal, cartao, mostrar, s, salvar, ouvir, signo: () => signo(), percurso});
  const planos = criarPlanos({h, botao, principal, cartao, mostrar, s, salvar, inicio: () => hoje()});
  const copiar = texto => botao('Copiar', e => navigator.clipboard.writeText(texto).then(() => e.target.textContent = 'Copiado'), 'volta');

  function signo() {
    let data = s.data;
    if (!data) try { data = JSON.parse(localStorage.getItem('va-cartas') || '{}').data; } catch {}
    return data ? natal(data, '12:00').sun.idx : null;
  }
  function nivel() {
    const pontos = Object.keys(s.feitos).length + Object.keys(s.feitas).length + Object.keys(s.plano?.feitos || {}).length + s.diario.filter(d => d.tipo === 'dia').length;
    const i = NIVEIS.findLastIndex(([min]) => pontos >= min), prox = NIVEIS[i + 1];
    const parte = prox ? (pontos - NIVEIS[i][0]) / (prox[0] - NIVEIS[i][0]) : 1;
    return h('div', {class: 'nivel'}, h('p', null, h('b', null, NIVEIS[i][1]), prox ? `faltam ${prox[0] - pontos} para ${prox[1]}` : 'o nível mais alto'),
      h('div', {class: 'trilho', role: 'progressbar', 'aria-valuenow': Math.round(parte * 100), 'aria-label': 'Seu progresso'}, h('i', {style: `width:${Math.max(6, parte * 100)}%`})));
  }

  // ---------- Hoje ----------
  function cartaoCheckin() {
    const marcado = [...s.diario].reverse().find(d => d.tipo === 'dia' && ceu.iso(new Date(d.quando)) === hojeIso());
    const semana = Array.from({length: 7}, (_, i) => {
      const d = ceu.somar(new Date(), i - 6), r = [...s.diario].reverse().find(x => x.tipo === 'dia' && ceu.iso(new Date(x.quando)) === ceu.iso(d));
      return h('span', null, h('i', {style: `height:${r ? 6 + Number(r.texto) * 4 : 2}px`}), h('small', null, fmt(d, {weekday: 'narrow'})));
    });
    const el = cartao(h('h2', null, marcado ? 'Sua semana' : 'Quanta agitação agora?'),
      marcado ? [h('div', {class: 'barras-semana'}, semana), h('p', {class: 'suave'}, `Hoje: ${marcado.texto} de 10.`)]
        : h('div', {class: 'grade onze'}, Array.from({length: 11}, (_, n) => botao(String(n), () => { anotar('dia', String(n)); hoje(); }, 'chip'))));
    el.classList.add('checkin'); return el;
  }
  // ---------- Início: o painel com tudo ----------
  // Nível 0 é de graça, 1 é a trilha, 2 é o plano anual. O que o plano dela não abre aparece com cadeado.
  const noAnual = rota => () => { if (rota === 'jornada') vi('jornada'); location.href = '../membros/#/' + rota; };
  const esperar = () => document.getElementById('esperar').click();
  const GRUPOS = [
    [0, 'Aberto para você', '', 'Grátis', [
      ['☽', 'Céu de hoje', 'O clima do seu signo', () => ceuTela('hoje')],
      ['✦', 'Meu mapa', 'A roda completa', () => meuMapa()],
      ['☀', 'Meu dia', 'Faça, evite e “bateu?”', () => { location.href = '../hoje/'; }],
      ['⚭', 'Vocês dois', 'Mande o link para ele', () => { location.href = '../combinar/'; }],
      ['▦', 'Calendário', 'Lua e signos', () => { location.href = '../calendario/'; }],
      ['⌖', 'Lugares', 'Seu mapa no mundo', () => { location.href = '../lugares/'; }],
      ['✵', 'Carta do dia', 'Um arcano por dia', () => { location.href = '../carta-do-dia/'; }],
      ['∑', 'Calculadoras', 'Ascendente, Lua, Vênus', () => { location.href = '../calculadoras/'; }],
      ['♡', 'Meu signo', 'Com quem combina', () => { location.href = '../signos/'; }],
      ['✶', 'Cartas', 'Vire uma carta', () => { location.href = '../cartas/'; }],
      ['◔', 'Esperar 10 min', 'Antes de mandar', esperar]]],
    [1, 'Sua trilha', 'Você paga uma vez só. Sem mensalidade.', 'R$ 27,90', [
      ['➊', 'Trilha de 7 passos', 'O vai e volta entre vocês', () => painel()],
      ['⚯', 'Nós dois', 'Amor, trabalho, família e intimidade', () => compat()],
      ['◎', 'Planos 7 e 21 dias', 'Esquecer ou aproximar', () => planos.ver()],
      ['✉', 'Ele mandou', 'O que dá para entender', () => conversa('dele')],
      ['✎', 'Antes de enviar', 'Revise a sua mensagem', () => conversa('minha')],
      ['⚑', 'Aconteceu isso', 'O que fazer e falar', () => conversa('guia')],
      ['☺', 'Vínculos', 'Perfis, stories e histórico', () => gente.pessoas()],
      ['☾', 'Semana, mês e ano', 'Os melhores dias', () => ceuTela('semana')],
      ['★', 'Meu percurso', 'Conquistas e diário', () => percurso()]]],
    [2, 'Plano anual', '12 meses de acesso à área de membros. O que ainda não abriu mostra a semana.', `${ANUAL.parcelas} no cartão ou ${ANUAL.avista} à vista`, [
      ['❖', 'Jornada semanal', 'Uma etapa por vez', noAnual('jornada')],
      ['✺', 'Casas e aspectos', 'O mapa a fundo', () => meuMapa()],
      ['♠', 'Tarô', 'Três cartas', noAnual('taro'), 3],
      ['☁', 'Sonhos', 'O que significam', noAnual('sonhos'), 3],
      ['♪', 'Meditar', 'Voz e sons', noAnual('sons'), 3],
      ['☽', 'Lua e números', 'De vocês dois', noAnual('lua'), 3],
      ['☍', 'Pós-término', 'Signo por signo', noAnual('termino'), 2],
      ['✍', 'Diário de 21 dias', 'Escreva o seu dia', noAnual('diario'), 2],
      ['❐', 'Biblioteca', '3 livros para ler', noAnual('biblioteca')],
      ['✦', 'Seu 2027', 'Mês a mês', noAnual('almanaque'), 4],
      ['✧', 'Consultor', '15 perguntas por dia', noAnual('consultor'), 4]]]
  ];
  const abrir = (min, nome, fazer) => () => plano() < min ? bloquear(min, nome) : fazer();
  const modulo = (min, [icone, nome, sub, fazer, semana]) => {
    const fechado = plano() < min, espera = !fechado && min === 2 && semana > (s.nivel || 1);
    const depois = () => abrirModal(h('h2', null, `Abre na semana ${semana}`), h('p', null, `${nome} libera quando a sua ${semana}ª semana começar. Uma etapa nova abre a cada 7 dias.`));
    return h('button', {type: 'button', class: fechado || espera ? 'modulo fechado' : 'modulo', 'aria-label': fechado ? `${nome}, bloqueado` : espera ? `${nome}, abre na semana ${semana}` : null, onclick: espera ? depois : abrir(min, nome, fazer)},
      h('span', {class: 'icone', 'aria-hidden': 'true'}, icone + '\uFE0E'), h('b', null, nome), h('small', null, sub), (fechado || espera) && h('i', {class: 'cadeado', 'aria-hidden': 'true'}, fechado ? '🔒' : `sem. ${semana}`));
  };
  // Aberto só o grupo do plano dela; os outros ficam a um toque, sem encher a tela.
  const grupo = ([min, titulo, nota, preco, itens]) => h('details', {class: 'bloco grupo', open: min === plano()},
    h('summary', null, h('h2', null, titulo, h('span', {class: plano() < min ? 'selo-plano' : 'selo-plano tem'}, plano() < min ? `🔒 ${preco}` : '✓ liberado'))),
    nota && h('p', {class: 'suave'}, nota),
    h('div', {class: itens.length === 5 ? 'modulos cinco' : 'modulos'}, itens.map(i => modulo(min, i))));
  // O grupo dela primeiro, depois o próximo que ela pode ter.
  const emOrdem = () => [...GRUPOS].sort((a, b) => ((a[0] - plano() + 3) % 3) - ((b[0] - plano() + 3) % 3));

  function convite() {
    const n = plano();
    if (n === 2) return null;
    return h('section', {class: 'cartao convite'}, h('p', {class: 'rotulo'}, n ? 'Quer ir mais fundo?' : 'Abra os cadeados'),
      h('h2', null, n ? '12 meses de acesso à área de membros' : 'Trilha de 7 passos'),
      h('p', {class: 'suave'}, n ? 'Jornada guiada, o seu mapa a fundo, tarô, sonhos, meditações, o seu 2027 mês a mês e o consultor.' : 'Leitura do que vocês vivem, conversa, vínculos, compatibilidade completa e os planos de 7 e 21 dias.'),
      principal(n ? `Ver o anual · ${ANUAL.parcelas}` : 'Liberar por R$ 27,90', () => bloquear(n + 1, n ? 'Plano anual' : 'Trilha de 7 passos')));
  }

  function contatos() {
    const tem = plano() >= 1, todos = tem ? gente.lista() : [];
    return h('section', {class: 'bloco'}, h('h2', null, `Seus vínculos (${todos.length})`),
      h('div', {class: 'amigos'},
        todos.slice(0, 8).map(p => h('button', {type: 'button', class: 'bolha', onclick: () => gente.perfil(p.id)}, gente.avatar(p, 'anel'), h('small', null, p.nome))),
        h('button', {type: 'button', class: 'bolha', onclick: abrir(1, 'Vínculos', () => gente.editar())}, h('span', {class: 'avatar mais'}, tem ? '+' : '🔒'), h('small', null, 'Adicionar'))),
      !tem && h('p', {class: 'suave'}, 'Cadastre quem você acompanha e guarde o histórico.'));
  }

  function menu() {
    const itens = [[0, 'Início', hoje], [1, 'Vínculos', () => gente.pessoas()], [1, 'Conversa', () => conversa()], [0, 'Céu', () => ceuTela()], [1, 'Trilha', () => painel()], [1, 'Meu percurso', () => percurso()]];
    return h('nav', {class: 'menu', 'aria-label': 'Menu'}, itens.map(([min, t, fazer], i) => h('button', {type: 'button', 'aria-current': i ? null : 'page', onclick: abrir(min, t, fazer)}, t, plano() < min && h('span', {'aria-label': 'bloqueado'}, '🔒'))),
      plano() >= 1 && h('button', {type: 'button', onclick: travar}, s.pin ? 'Trocar ou tirar a senha' : 'Colocar senha'));
  }

  // A ordem em que as coisas fazem sentido. Uma é a de agora; o resto espera a vez.
  function passos() {
    const n = plano(), trilha = [1, 2, 3, 4, 5, 6, 7].filter(x => s.feitos[x]).length;
    const lista = [
      {min: 0, t: 'Conheça o seu mapa', d: 'Como você sente e o que procura no amor. Leva 2 minutos.', ok: !!s.visto.mapa, acao: 'Ver meu mapa', ir: meuMapa},
      {min: 0, t: 'Veja o céu de hoje', d: 'Se o dia pede conversa ou pede espera.', ok: !!s.visto.ceu, acao: 'Ver o céu de hoje', ir: () => ceuTela('hoje')},
      {min: 0, t: 'Diga como você está', d: 'Um número de 0 a 10. Serve para comparar depois.', ok: s.diario.some(d => d.tipo === 'dia'), acao: 'Marcar agora', ir: () => document.querySelector('.checkin')?.scrollIntoView({behavior: 'smooth', block: 'center'})},
      {min: 1, ele: true, t: 'Ver a compatibilidade de vocês', d: 'Amor, trabalho, família e intimidade, pelo signo de cada um.', ok: n > 0 && !!s.visto.compat, acao: 'Ver vocês dois', ir: compat},
      {min: 1, ele: true, trilha: true, t: 'Entenda o que vocês vivem', d: n && trilha ? `Trilha: ${trilha} de 7 passos feitos.` : 'A trilha de 7 passos, uns 5 minutos cada.', ok: n > 0 && trilha === 7, acao: 'Fazer o próximo passo', ir: painel},
      {min: 1, t: 'Escolha para onde ir', d: 'Um plano de 7 ou 21 dias: seguir em frente ou se aproximar.', ok: n > 0 && !!s.plano, acao: 'Escolher meu plano', ir: planos.escolher},
      {min: 1, ele: true, t: 'Quando chegar mensagem', d: 'Cole o que ele mandou antes de responder.', ok: n > 0 && !!s.visto.conversa, acao: 'Abrir a conversa', ir: () => conversa('dele')},
      {min: 2, t: 'Continue semana a semana', d: 'Jornada, tarô, sonhos e meditações.', ok: n === 2 && !!s.visto.jornada, acao: 'Abrir a jornada', ir: noAnual('jornada')}
    ];
    if (s.situacao === 'solta') return lista.filter(p => !p.ele);
    if (s.situacao === 'bem') lista.push(...lista.splice(lista.findIndex(p => p.trilha), 1));
    return lista;
  }
  const daVez = lista => { const i = lista.findIndex(p => !p.ok && plano() >= p.min); return i >= 0 ? i : lista.findIndex(p => !p.ok); };
  function caminho() {
    const lista = passos(), atual = daVez(lista);
    return h('section', {class: 'bloco caminho'}, h('h2', null, 'O que fazer agora'),
      h('ol', null, lista.map((p, i) => {
        const fechado = plano() < p.min, agora = i === atual;
        return h('li', {class: [p.ok && 'feito', agora && 'agora', fechado && 'fechado'].filter(Boolean).join(' ')},
          h('i', {class: 'num', 'aria-hidden': 'true'}, p.ok ? '✓' : fechado ? '🔒' : '✦'),
          h('div', null, h('b', null, p.t), agora && h('small', null, p.d),
            agora && principal(fechado ? (p.min === 2 ? 'Liberar o plano anual' : 'Liberar por R$ 27,90') : p.acao, abrir(p.min, p.t, p.ir))),
          !agora && h('button', {type: 'button', class: 'ir', 'aria-label': `${fechado ? 'Ver' : 'Abrir'}: ${p.t}`, onclick: abrir(p.min, p.t, p.ir)}, '›'));
      })));
  }
  // Para quem abriu e não sabe o que fazer: uma pergunta, depois um passo só.
  function guiar() {
    const op = (min, texto, nome, fazer, classe) => botao(plano() < min ? `🔒 ${texto}` : texto, () => { fecharModal(); plano() < min ? bloquear(min, nome) : fazer(); }, classe);
    const resposta = (t, frase, ...botoes) => () => abrirModal(h('h2', null, t), h('p', null, frase), ...botoes);
    abrirModal(h('p', {class: 'rotulo'}, 'Vamos juntas'), h('h2', null, 'Como você está agora?'),
      botao('Quero mandar mensagem agora', resposta('Espere 10 minutos', 'Escreva o que mandaria. Nada é enviado. Depois releia e decida.', op(0, 'Começar os 10 minutos', '', esperar, 'principal'), op(1, 'Revisar a minha mensagem', 'Antes de enviar', () => conversa('minha')))),
      botao('Ele acabou de mandar mensagem', resposta('Não responda no susto', 'Primeiro veja o que dá para saber pelo que ele escreveu.', op(1, 'Ler a mensagem dele', 'Ele mandou', () => conversa('dele'), 'principal'), op(0, 'Esperar 10 minutos', '', esperar))),
      botao('Ele sumiu ou esfriou', resposta('Entenda o vai e volta entre vocês', 'Separe o que aconteceu do que você imaginou. A trilha faz isso em 7 passos.', op(1, 'Abrir a trilha', 'Trilha de 7 passos', painel, 'principal'), op(0, 'Ver o céu de hoje', '', () => ceuTela('hoje')))),
      botao('Quero esquecer ou me aproximar', resposta('Um dia de cada vez', 'Escolha um plano de 7 ou 21 dias. Um dia libera por vez.', op(1, 'Escolher meu plano', 'Planos de 7 e 21 dias', planos.escolher, 'principal'), op(0, 'Ver meu mapa antes', '', meuMapa))),
      botao('Tenho medo dele', () => { fecharModal(); document.getElementById('ajuda').click(); }),
      botao('Não sei', () => { const lista = passos(), p = lista[daVez(lista)] || lista[0]; resposta(p.t, p.d, op(p.min, p.acao, p.t, p.ir, 'principal'))(); }));
  }
  const nomePlano = () => ['gratuito', 'trilha', 'anual'][plano()];
  const upgrade = classe => plano() < 2 && botao(plano() ? '✦ Fazer upgrade para o anual' : '✦ Liberar a trilha · R$ 27,90', () => bloquear(plano() + 1, plano() ? 'Plano anual' : 'Trilha de 7 passos'), classe);

  function hoje() {
    const g = signo(), agora = new Date(), tem = plano() >= 1;
    const atividade = ATIVIDADES[Math.floor(agora.getTime() / 86400000) % ATIVIDADES.length], fez = s.feitas[hojeIso()];
    const d = g != null && s.signos !== false ? ceu.dia(agora, g) : null;
    const posts = tem ? gente.recentes() : [];
    const inicial = (s.nome || 'Eu')[0].toUpperCase(), selo = ['Visitante', 'Trilha', 'Plano anual'][plano()];
    mostrar(h('div', {class: 'grade-painel'},
      h('aside', {class: 'col-perfil'}, h('section', {class: 'bloco perfil'}, h('span', {class: 'avatar grande anel'}, inicial),
        h('b', {class: 'nome'}, s.nome || 'Você'), h('p', {class: 'suave'}, [g != null && s.signos !== false && SIGN_NAMES[g], selo].filter(Boolean).join(' · ')), nivel(), upgrade('upgrade')), menu()),
      h('div', {class: 'col-meio'},
        h('div', {class: 'topo-feed'}, h('div', null, h('p', {class: 'rotulo'}, fmt(agora, {weekday: 'long', day: 'numeric', month: 'long'})), h('h1', null, s.nome ? `Oi, ${s.nome}` : 'Oi')),
          h('button', {type: 'button', class: 'eu so-celular', 'aria-label': 'Meu perfil', onclick: abrir(1, 'Meu percurso', percurso)}, h('span', {class: 'avatar anel'}, inicial))),
        s.ver != null && h('p', {class: 'aviso-ver'}, `Você está vendo como plano ${nomePlano()}. `, h('button', {type: 'button', class: 'link', onclick: () => { delete s.ver; salvar(); location.reload(); }}, 'Voltar ao meu plano')),
        h('button', {type: 'button', class: 'guia', onclick: guiar}, h('b', null, '✦ Não sabe por onde começar?'), h('small', null, 'Responda uma pergunta e eu mostro o próximo passo')),
        h('div', {class: 'so-celular'}, tem && gente.fileira(), nivel(), upgrade('upgrade')),
        caminho(),
        tem && s.plano && planos.chamada(),
        emOrdem().map(grupo),
        cartaoCheckin(),
        d && cartao(h('p', {class: 'selo-dia ' + d.tipo}, ceu.ROTULO[d.tipo]), h('h2', null, d.titulo), h('p', null, d.texto), botao(tem ? 'Ver semana, mês e ano' : '🔒 Ver semana, mês e ano', () => ceuTela('semana'), 'link')),
        cartao(h('h2', null, 'Três minutos para você'), h('p', null, atividade),
          fez ? h('p', {class: 'conquista'}, '✦ Feita hoje') : botao('Fiz', () => { s.feitas[hojeIso()] = true; salvar(); hoje(); })),
        posts.length > 0 && [h('h2', null, 'Sua história'), posts],
        h('div', {class: 'so-celular'}, convite()),
        botao('Me lembrar amanhã às 20h', e => { lembrete(); e.target.textContent = 'Abra o arquivo para salvar no calendário'; }),
        tem && botao(s.pin ? 'Trocar ou tirar a senha' : 'Colocar senha nesta área', travar, 'link so-celular')),
      h('aside', {class: 'col-lado'}, contatos(), convite())));
    document.body.classList.add('painel');
  }

  // ---------- Vocês dois, com o signo de cada um ----------
  function compat() {
    if (plano() < 1) return bloquear(1, 'Compatibilidade completa');
    const g = signo();
    if (g == null) {
      const data = campoData('', {required: true});
      return mostrar(h('h1', null, 'Quando você nasceu?'), h('p', {class: 'suave'}, 'É para saber o seu signo. Fica só neste aparelho.'),
        h('form', {onsubmit: e => { e.preventDefault(); s.data = isoDe(data.value); salvar(); compat(); }}, data, h('button', {class: 'principal'}, 'Continuar')));
    }
    if (s.signoDele == null) return mostrar(h('h1', null, 'Qual é o signo dele?'),
      h('div', {class: 'grade tres'}, SIGN_NAMES.map((n, i) => botao(n, () => { s.signoDele = i; s.signos = true; salvar(); compat(); }, 'chip'))), botao('Agora não', () => hoje(), 'link'));
    vi('compat');
    mostrar(h('h1', null, s.apelido ? `Você e ${s.apelido}` : 'Vocês dois'), blocoAreas(h, g, s.signoDele, true),
      principal('Ver a minha área', () => hoje()), botao('Trocar o signo dele', () => { s.signoDele = null; salvar(); compat(); }, 'link'));
  }

  // ---------- Conversa ----------
  function resultado(sit, trecho) {
    mostrar(rotulo('Leitura, não adivinhação'), h('h1', null, sit.nome),
      cartao(h('h2', null, 'O que dá para saber'), h('p', null, sit.saber), trecho && h('p', {class: 'suave'}, `Li assim por causa de: "${trecho}". Se não for isso, escolha outra situação.`)),
      cartao(h('h2', null, 'O que fazer'), h('p', null, sit.fazer)),
      h('h2', null, 'O que você pode falar'),
      sit.falar.map(f => h('div', {class: 'opcao-resposta'}, h('p', null, f), copiar(f))),
      h('div', {class: 'opcao-resposta'}, h('p', null, 'Não responder agora. Também é uma resposta.'), botao('Esperar 10 min', () => document.getElementById('esperar').click(), 'volta')),
      cartao(h('h2', null, 'O que evitar'), h('p', null, sit.evitar)),
      ouvir(), principal('Outra mensagem', () => conversa('dele')), botao('Escolher a situação', () => conversa('guia'), 'link'));
  }
  async function comIA(corpo, alvo) {
    alvo.textContent = 'Lendo…';
    try {
      const r = await fetch('/api/conversa', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...corpo, consentimento: true})});
      const j = await r.json();
      alvo.textContent = r.ok ? j.resposta : j.error;
    } catch { alvo.textContent = 'Sem conexão. A leitura do aparelho continua funcionando.'; }
  }
  // Reduz o print antes de enviar.
  async function reduzir(arquivo) {
    const img = await createImageBitmap(arquivo), k = Math.min(1, 1280 / Math.max(img.width, img.height));
    const tela = h('canvas', {width: Math.round(img.width * k), height: Math.round(img.height * k)});
    tela.getContext('2d').drawImage(img, 0, 0, tela.width, tela.height);
    return tela.toDataURL('image/jpeg', .8).split(',')[1];
  }
  // Só aparece se o servidor tiver a inteligência artificial ligada.
  function blocoIA(campo, modo) {
    const caixa = h('div'), saida = h('p', {class: 'resposta-ia', role: 'status'});
    fetch('/api/conversa').then(r => r.ok ? r.json() : null).then(j => {
      if (!j?.disponivel) return;
      const aceito = h('input', {type: 'checkbox'});
      const print = modo === 'dele' ? h('input', {type: 'file', accept: 'image/*', 'aria-label': 'Print da conversa'}) : null;
      caixa.append(cartao(h('h2', null, 'Leitura mais detalhada'),
        h('p', {class: 'suave'}, 'O texto ou o print vai para um serviço de inteligência artificial e não é guardado por nós. Cubra nomes, fotos e telefones antes.'),
        print && h('label', {class: 'campo'}, 'Ou envie um print da conversa', print),
        h('label', {class: 'aceite'}, aceito, ' Aceito enviar'),
        botao('Ler com inteligência artificial', async () => {
          const texto = campo.value.trim(), arquivo = print?.files[0];
          if (!texto && !arquivo) return saida.textContent = 'Cole a mensagem ou escolha o print.';
          if (!aceito.checked) return saida.textContent = 'Marque o aceite para enviar.';
          try { comIA(arquivo ? {modo, imagem: await reduzir(arquivo)} : {modo, texto}, saida); }
          catch { saida.textContent = 'Não consegui abrir essa imagem.'; }
        }), saida));
    }).catch(() => {});
    return caixa;
  }
  function conversa(modo = 'dele') {
    vi('conversa');
    const abas = chips([['dele', 'Ele mandou'], ['minha', 'Eu quero mandar'], ['guia', 'Aconteceu isso']], modo, conversa);
    if (modo === 'guia') return mostrar(h('h1', null, 'Aconteceu isso'), abas, SITUACOES.map(x => botao(x.nome, () => resultado(x))));
    const dele = modo === 'dele';
    const campo = h('textarea', {'aria-label': dele ? 'Mensagem dele' : 'Sua mensagem', placeholder: dele ? 'Cole aqui o que ele mandou' : 'Escreva aqui antes de mandar', maxlength: 1500});
    const saida = h('div', {role: 'status'});
    mostrar(h('h1', null, dele ? 'O que ele mandou?' : 'Antes de enviar'), abas, campo,
      principal(dele ? 'Entender' : 'Revisar', () => {
        const texto = campo.value.trim();
        if (!texto) { saida.replaceChildren(h('p', {class: 'suave'}, 'Cole ou escreva a mensagem primeiro.')); return; }
        if (dele) {
          const sit = lerMensagem(texto);
          if (sit) return resultado(sit, texto.slice(0, 60));
          saida.replaceChildren(cartao(h('p', null, 'Não consegui classificar pelo texto. Qual destas parece mais?'), SITUACOES.map(x => botao(x.nome, () => resultado(x)))));
          return;
        }
        const previa = celular(null, texto);
        saida.replaceChildren(previa.el, cartao(h('h2', null, 'Antes de tocar em enviar'), revisar(texto).map(a => h('p', null, a)), botao('Esperar 10 minutos', () => document.getElementById('esperar').click()), copiar(texto)));
      }),
      h('p', {class: 'suave'}, 'Essa leitura acontece no seu aparelho. Nada é enviado.'), saida, blocoIA(campo, modo));
  }

  // ---------- Céu ----------
  const linhaDia = d => h('li', {class: d.tipo}, h('b', null, fmt(d.data, {weekday: 'short', day: '2-digit', month: '2-digit'})), h('em', null, d.titulo), h('small', null, ceu.ROTULO[d.tipo]));
  const lua = angulo => { const el = h('span', {class: 'lua'}); el.innerHTML = moonSvg(angulo, 84); return el; };
  function ceuTela(periodo = 'hoje') {
    if (s.signos === false) return mostrar(h('h1', null, 'Sem astrologia'), h('p', null, 'Você escolheu usar sem signos. Nada fica faltando.'), principal('Ligar o céu', () => { s.signos = true; salvar(); ceuTela(); }), botao('Voltar ao início', hoje, 'link'));
    const g = signo();
    if (g == null) {
      const data = campoData('', {required: true});
      return mostrar(h('h1', null, 'Quando você nasceu?'), h('p', {class: 'suave'}, 'É para calcular o seu signo. Fica só neste aparelho.'),
        h('form', {onsubmit: e => { e.preventDefault(); s.data = isoDe(data.value); salvar(); ceuTela(); }}, data, h('button', {class: 'principal'}, 'Ver meu céu')));
    }
    if (periodo !== 'hoje' && plano() < 1) return bloquear(1, 'Céu da semana, do mês e do ano');
    vi('ceu');
    const trancado = t => plano() < 1 ? `🔒 ${t}` : t;
    const agora = new Date(), abas = chips([['hoje', 'Hoje'], ['semana', trancado('Semana')], ['mes', trancado('Mês')], ['ano', trancado('Ano')]], periodo, ceuTela);
    let corpo;
    if (periodo === 'hoje') {
      const d = ceu.dia(agora, g);
      corpo = [cartao(lua(d.fase.angle), h('p', {class: 'suave'}, `${d.fase.name}, Lua em ${d.lua}`), h('p', {class: 'selo-dia ' + d.tipo}, ceu.ROTULO[d.tipo]), h('h2', null, d.titulo), h('p', null, d.texto)),
        cartao(h('h2', null, 'Para hoje'), h('p', null, d.fazer))];
    } else if (periodo === 'semana') {
      const dias = ceu.semana(agora, g), bons = dias.filter(d => d.tipo === 'bom');
      corpo = [cartao(h('p', null, bons.length ? `Melhores dias para conversar: ${bons.map(d => fmt(d.data, {weekday: 'long'})).join(', ')}.` : 'Semana mais calma. Deixe as conversas grandes para depois.')),
        h('ul', {class: 'dias'}, dias.map(linhaDia))];
    } else if (periodo === 'mes') {
      const m = ceu.mes(agora, g), marcas = Object.fromEntries(m.viradas.map(v => [v.data.getDate(), v.nome]));
      const info = h('p', {class: 'suave', role: 'status'}, 'Toque em um dia.');
      corpo = [cartao(h('h2', null, `Afeto em ${fmt(agora, {month: 'long'})}`), h('p', null, m.tema[1])),
        h('div', {class: 'calendario'}, ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => h('small', null, x)), Array.from({length: m.inicio}, () => h('span')),
          m.dias.map(d => h('button', {type: 'button', class: d.tipo + (d.data.getDate() === agora.getDate() ? ' hoje' : ''), onclick: () => info.textContent = `${fmt(d.data)}: ${d.titulo}, ${ceu.ROTULO[d.tipo]}${marcas[d.data.getDate()] ? ` · ${marcas[d.data.getDate()]}` : ''}`}, String(d.data.getDate()), marcas[d.data.getDate()] && h('i', null, '●')))),
        info, h('p', {class: 'legenda'}, h('span', {class: 'bom'}, 'conversar'), h('span', {class: 'calmo'}, 'esperar'), '● virada da lua'),
        cartao(h('h2', null, 'Viradas da lua'), m.viradas.map(v => h('p', null, h('b', null, `${fmt(v.data)} · ${v.nome}: `), `bom para ${v.para}.`)))];
    } else {
      const qual = agora.getMonth() === 11 ? agora.getFullYear() + 1 : agora.getFullYear(), a = ceu.ano(qual, g);
      corpo = [cartao(h('p', {class: 'rotulo'}, `${SIGN_NAMES[g]} em ${qual}`), h('h2', null, a.tema[0]), h('p', null, a.tema[1])),
        cartao(h('h2', null, 'Temporadas de afeto'), h('p', {class: 'suave'}, 'Quando Vênus passa pelo seu signo.'), a.temporadas.length ? a.temporadas.map(t => h('p', null, `De ${fmt(t.de)} a ${fmt(t.ate)}`)) : h('p', null, 'Neste ano Vênus não passa pelo seu signo.')),
        cartao(h('h2', null, 'Luas cheias'), h('p', null, a.cheias.map(v => fmt(v.data)).join(' · ')))];
    }
    mostrar(h('h1', null, 'Seu céu'), abas, corpo, h('p', {class: 'suave'}, 'Leitura simbólica, para refletir. Não prevê o que ele vai fazer.'),
      botao('Usar sem astrologia', () => { s.signos = false; salvar(); hoje(); }, 'link'));
  }

  return {hoje, compat, conversa, ceuTela, nivel, pessoas: gente.pessoas, exportar: gente.exportar, fechar: gente.fechar};
}
