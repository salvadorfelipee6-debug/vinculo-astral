// A área do dia a dia: Hoje, Conversa e Céu. Tudo o que ela escreve fica no aparelho;
// a única saída é a leitura por inteligência artificial, que só acontece se ela pedir e aceitar.
import {natal, moonSvg, SIGN_NAMES} from '../membros/astro.js';
import * as ceu from './ceu.js';
import {campoData, isoDe, ANUAL} from './base.js';
import {criarPessoas} from './pessoas.js';
import {criarPlanos} from './planos.js';
import {SITUACOES, porId, lerMensagem, revisar, versaoCalma} from './guia.js';
import {RITMO, todoDia, caminho, daVez, feitosDaTrilha, juntarEle, conforto, abriuAgora} from './rotina.js';

// Quantas atividades feitas abrem cada nível. Sem nome de lua: confundia com a Lua do céu de hoje.
const NIVEIS = [0, 5, 12, 25];
const fmt = (d, o = {day: '2-digit', month: '2-digit'}) => new Date(d).toLocaleDateString('pt-BR', o);

export function criarArea({h, botao, principal, cartao, mostrar, s, salvar, anotar, celular, painel, continuar, lembrete, ouvir, percurso, travar, plano, bloquear, meuMapa, abrirModal, fecharModal}) {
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
    const i = NIVEIS.findLastIndex(min => pontos >= min), prox = NIVEIS[i + 1];
    const parte = prox ? (pontos - NIVEIS[i]) / (prox - NIVEIS[i]) : 1;
    return h('div', {class: 'nivel'}, h('p', null, h('b', null, `Seu nível: ${i + 1} de ${NIVEIS.length}`), prox ? `${prox - pontos === 1 ? 'falta 1 atividade' : `faltam ${prox - pontos} atividades`} para o ${i + 2}` : 'o mais alto'),
      h('div', {class: 'trilho', role: 'progressbar', 'aria-valuenow': Math.round(parte * 100), 'aria-label': 'Seu progresso'}, h('i', {style: `width:${Math.max(6, parte * 100)}%`})));
  }

  // ---------- Hoje ----------
  // Três tipos de coisa, cada um no seu lugar: o passo de agora (uma vez), o que muda todo dia e o resto, quando ela quiser.
  const ir = para => { location.href = para; };
  const esperar = () => document.getElementById('esperar').click();
  const noAnual = rota => () => ir('../membros/#/' + rota);
  // A combinação completa mora em /combinar/: com a trilha, os capítulos abrem inteiros lá.
  const voces = () => { if (plano() < 1) return ir('../combinar/'); vi('compat'); ir('../combinar/#capitulos'); };
  const IR = {mapa: () => meuMapa(), dois: voces, cartas: () => ir('../cartas/'), trilha: () => continuar(), plano: () => planos.escolher(), jornada: noAnual('jornada')};
  const NOMES = {trilha: 'Trilha de 7 passos', jornada: 'Plano anual', plano: 'Planos de 7 e 21 dias', dois: 'Vocês dois'};
  const abrirPasso = p => plano() < p.min ? bloquear(p.min, NOMES[p.id]) : IR[p.id]();

  function agora() {
    const n = plano(), lista = caminho(s, n), vez = daVez(lista, n), feitos = lista.filter(p => p.ok).length, pausa = lista.find(p => p.pausa);
    const trilha = vez?.id === 'trilha' && n >= 1;
    // Quem tem o anual vê a jornada logo aqui, mesmo com a trilha pela metade: foi por ela que pagou.
    const jornada = n === 2 && vez?.id !== 'jornada' && lista.find(p => p.id === 'jornada' && !p.ok && !p.pausa);
    return h('section', {class: 'cartao agora'},
      h('p', {class: 'rotulo'}, vez ? 'O que fazer agora' : 'Você está em dia'),
      vez ? [h('h2', null, vez.t), h('p', null, vez.d),
        trilha && h('div', {class: 'sete', role: 'img', 'aria-label': `${feitosDaTrilha(s)} de 7 passos feitos`}, [1, 2, 3, 4, 5, 6, 7].map(x => h('i', {class: s.feitos[x] ? 'foi' : ''}))),
        principal(vez.acao, () => abrirPasso(vez)), jornada && [h('p', {class: 'suave'}, 'Ou, do seu plano anual:'), botao(jornada.t, () => abrirPasso(jornada))]]
        : [h('h2', null, pausa ? 'A próxima etapa ainda vai abrir' : 'O caminho está completo'), h('p', null, `${pausa ? pausa.d + ' ' : ''}Enquanto isso, o que muda todo dia está logo abaixo.`)],
      h('details', {class: 'caminho'}, h('summary', null, `Ver o caminho inteiro · ${feitos} de ${lista.length}`),
        h('p', {class: 'suave'}, 'Cada passo se faz uma vez. Dá para rever quando quiser.'),
        h('ol', null, lista.map(p => {
          const fechado = n < p.min;
          return h('li', {class: [p.ok && 'feito', p === vez && 'agora', fechado && 'fechado'].filter(Boolean).join(' ')},
            h('button', {type: 'button', class: 'linha-dia', onclick: () => abrirPasso(p)}, h('i', {class: 'num', 'aria-hidden': 'true'}, p.ok ? '✓' : fechado ? '🔒' : '✦'), h('b', null, p.t), h('em', {'aria-hidden': 'true'}, '›')));
        }))));
  }

  // O que muda todo dia, num lugar só. Marcar não joga a tela para cima: troca só este bloco.
  function rotina() {
    const itens = todoDia(s, plano()), feitos = itens.filter(i => i.ok).length, tudo = feitos === itens.length;
    const refazer = () => el.replaceWith(rotina());
    const linha = i => {
      const marca = h('i', {class: 'num', 'aria-hidden': 'true'}, i.ok ? '✓' : '');
      if (i.id === 'estou') {
        const hojeNota = [...s.diario].reverse().find(d => d.tipo === 'dia'), r = i.ok && conforto(Number(hojeNota.texto));
        return h('li', {class: i.ok ? 'feito checkin' : 'checkin'}, marca, h('div', null, h('b', null, i.t),
          i.ok ? [h('small', {role: 'status'}, r.texto), r.esperar && botao('Esperar 10 minutos', esperar), semana()]
            : [h('small', null, i.d), h('div', {class: 'grade onze'}, Array.from({length: 11}, (_, n) => botao(String(n), () => { anotar('dia', String(n)); refazer(); }, 'chip'))), h('p', {class: 'pontas'}, h('span', null, '0 calma'), h('span', null, '10 muito agitada'))]));
      }
      if (i.id === 'tres') return h('li', {class: i.ok ? 'feito' : ''}, marca, h('div', null, h('b', null, i.t), h('small', null, i.d)), !i.ok && botao('Fiz', () => { s.feitas[hojeIso()] = true; salvar(); refazer(); }, 'fiz'));
      return h('li', {class: i.ok ? 'feito' : ''}, h('button', {type: 'button', class: 'linha-dia', onclick: {plano: () => planos.ver(), dia: () => ir('../hoje/'), carta: () => ir('../carta-do-dia/')}[i.id]}, marca, h('span', null, h('b', null, i.t), h('small', null, i.d)), h('em', {'aria-hidden': 'true'}, '›')));
    };
    const el = h('section', {class: 'bloco caminho rotina'},
      h('h2', null, 'Todo dia', h('span', {class: tudo ? 'selo-plano tem' : 'selo-plano'}, tudo ? '✓ pronto por hoje' : `${feitos} de ${itens.length} hoje`)),
      h('p', {class: 'suave'}, tudo ? 'Amanhã o céu, a carta e a tarefa são outros.' : 'Muda a cada dia. Leva uns 3 minutos.'),
      h('ol', null, itens.map(linha)),
      botao('Me lembrar amanhã às 20h', e => { lembrete(); e.target.textContent = 'Abra o arquivo para salvar no calendário'; }, tudo ? null : 'link'));
    return el;
  }
  function semana() {
    return h('div', {class: 'barras-semana', role: 'img', 'aria-label': 'Sua agitação nos últimos 7 dias'}, Array.from({length: 7}, (_, i) => {
      const d = ceu.somar(new Date(), i - 6), r = [...s.diario].reverse().find(x => x.tipo === 'dia' && ceu.iso(new Date(x.quando)) === ceu.iso(d));
      return h('span', null, h('i', {style: `height:${r ? 6 + Number(r.texto) * 4 : 2}px`}), h('small', null, fmt(d, {weekday: 'narrow'})));
    }));
  }
  // No plano anual, avisa o que abriu desde a última visita.
  function novidade() {
    const a = abriuAgora(s, plano());
    if (!a) return null;
    const visto = () => { s.nivelVisto = s.nivel; salvar(); };
    const el = h('section', {class: 'cartao novidade'}, h('p', {class: 'rotulo'}, `Abriu para você · semana ${a.semana}`), h('h2', null, a.texto),
      a.antes.length > 0 && h('p', {class: 'suave'}, `Também abriu: ${a.antes.map(x => x.texto.toLowerCase()).join('; ')}.`),
      a.itens.map(([nome, rota], i) => (i ? botao : principal)(`Abrir: ${nome}`, () => { visto(); ir('../membros/#/' + rota); })),
      botao('Ver depois', () => { visto(); el.remove(); }, 'link'));
    return el;
  }

  // ---------- Início: o painel com tudo ----------
  // Nível 0 é de graça, 1 é a trilha, 2 é o plano anual. O que o plano dela não abre aparece com cadeado.
  // Cada item: ícone, nome, o que é, o que abre, o ritmo (RITMO, em rotina.js) e, no anual, a semana.
  const GRUPOS = [
    [0, 'Aberto para você', '', 'Grátis', [
      ['☀', 'O seu dia', 'Faça, evite e “bateu?”', () => ir('../hoje/'), 'dia'],
      ['✵', 'Carta do dia', 'Um arcano por dia', () => ir('../carta-do-dia/'), 'dia'],
      ['✦', 'Meu mapa', 'A roda completa', () => meuMapa(), 'uma'],
      ['⚭', 'Vocês dois', 'Quanto combinam', voces, 'uma'],
      ['✶', 'Como agir', 'Três cartas sobre ele', () => ir('../cartas/'), 'livre'],
      ['◔', 'Esperar 10 min', 'Antes de mandar', esperar, 'livre'],
      ['▦', 'Calendário', 'Lua e signos', () => ir('../calendario/'), 'livre'],
      ['♡', 'Meu signo', 'Com quem combina', () => ir('../signos/'), 'livre'],
      ['∑', 'Calculadoras', 'Ascendente, Lua, Vênus', () => ir('../calculadoras/'), 'livre'],
      ['⌖', 'Lugares', 'Seu mapa no mundo', () => ir('../lugares/'), 'livre']]],
    [1, 'Sua trilha', 'Você paga uma vez só. Sem mensalidade.', 'R$ 27,90', [
      ['➊', 'Trilha de 7 passos', 'O vai e volta entre vocês', () => painel(), 'uma'],
      ['⚯', 'Vocês dois', 'Trabalho, família, intimidade', voces, 'uma'],
      ['◎', 'Plano de 7 ou 21 dias', 'Esquecer ou aproximar', () => planos.ver(), 'dia'],
      ['✉', 'Ele mandou', 'O que dá para entender', () => conversa('dele'), 'livre'],
      ['✎', 'Antes de enviar', 'Revise a sua mensagem', () => conversa('minha'), 'livre'],
      ['⚑', 'Aconteceu isso', 'O que fazer e falar', () => conversa('guia'), 'livre'],
      ['☺', 'Vínculos', 'Anote o que aconteceu', () => gente.pessoas(), 'livre'],
      ['☾', 'Semana, mês e ano', 'Os melhores dias', () => ceuTela('semana'), 'livre'],
      ['★', 'Meu percurso', 'Conquistas e diário', () => percurso(), 'livre']]],
    [2, 'Plano anual', '12 meses de acesso à área de membros. O que ainda não abriu mostra a semana.', `${ANUAL.parcelas} no cartão ou ${ANUAL.avista} à vista`, [
      ['❖', 'Jornada', '12 etapas, 3 por semana', noAnual('jornada'), 'semana'],
      ['✍', 'Diário de 21 dias', 'Escreva o seu dia', noAnual('diario'), 'dia', 2],
      ['✺', 'Mapa a fundo', 'Cada área da sua vida', () => ir('../mapa/#fundo'), 'uma'],
      ['☍', 'Distância e término', 'Signo por signo', noAnual('termino'), 'livre', 2],
      ['♠', 'Tarô', 'Três cartas', noAnual('taro'), 'livre', 3],
      ['☁', 'Sonhos', 'O que significam', noAnual('sonhos'), 'livre', 3],
      ['♪', 'Meditar', 'Voz e sons', noAnual('sons'), 'livre', 3],
      ['☽', 'Lua e números', 'De vocês dois', noAnual('lua'), 'uma', 3],
      ['✧', 'Consultor', '15 perguntas por dia', noAnual('consultor'), 'livre', 4],
      ['✦', 'Seu 2027', 'O mês do seu signo', noAnual('almanaque'), 'mes', 4],
      ['❐', 'Biblioteca', '3 livros para ler', noAnual('biblioteca'), 'livre']]]
  ];
  const abrir = (min, nome, fazer) => () => plano() < min ? bloquear(min, nome) : fazer();
  const modulo = (min, [icone, nome, sub, fazer, ritmo, semana]) => {
    const fechado = plano() < min, espera = !fechado && min === 2 && semana > (s.nivel || 1);
    const depois = () => abrirModal(h('h2', null, `Abre na semana ${semana}`), h('p', null, `${nome} libera quando a sua ${semana}ª semana começar. A cada 7 dias abre uma parte nova.`));
    return h('button', {type: 'button', class: fechado || espera ? 'modulo fechado' : 'modulo', 'aria-label': fechado ? `${nome}, bloqueado` : espera ? `${nome}, abre na semana ${semana}` : `${nome}, ${RITMO[ritmo]}`, onclick: espera ? depois : abrir(min, nome, fazer)},
      h('span', {class: 'icone', 'aria-hidden': 'true'}, icone + '\uFE0E'), h('b', null, nome), h('small', null, sub), h('em', {class: 'ritmo r-' + ritmo}, RITMO[ritmo]), (fechado || espera) && h('i', {class: 'cadeado', 'aria-hidden': 'true'}, fechado ? '🔒' : `sem. ${semana}`));
  };
  // Aberto só o grupo do plano dela; os outros ficam a um toque, sem encher a tela.
  // Com a trilha, "Vocês dois" aparece uma vez só: a completa.
  const grupo = ([min, titulo, nota, preco, itens]) => h('details', {class: 'bloco grupo', open: min === plano()},
    h('summary', null, h('h2', null, titulo, h('span', {class: plano() < min ? 'selo-plano' : 'selo-plano tem'}, plano() < min ? `🔒 ${preco}` : '✓ liberado'))),
    nota && h('p', {class: 'suave'}, min === 1 && plano() >= 1 ? 'É sua, sem mensalidade e sem data para acabar.' : nota),
    h('div', {class: 'modulos'}, itens.filter(i => min || plano() < 1 || i[1] !== 'Vocês dois').map(i => modulo(min, i))));
  // O grupo dela primeiro, depois o próximo que ela pode ter.
  const emOrdem = () => [...GRUPOS].sort((a, b) => ((a[0] - plano() + 3) % 3) - ((b[0] - plano() + 3) % 3));

  function convite() {
    const n = plano();
    if (n === 2) return null;
    return h('section', {class: 'cartao convite'}, h('p', {class: 'rotulo'}, n ? 'Quer ir mais fundo?' : 'Abra os cadeados'),
      h('h2', null, n ? '12 meses de acesso à área de membros' : 'Trilha de 7 passos'),
      h('p', {class: 'suave'}, n ? 'Jornada guiada, o seu mapa a fundo, tarô, sonhos, meditações, o seu 2027 mês a mês e o consultor.' : 'O que responder quando ele some ou volta, 7 passos para entender o vai e volta e os planos de 7 e 21 dias.'),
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

  const conta = () => ir('../membros/#/eu');
  function menu() {
    const itens = [[0, 'Início', hoje], [1, 'Vínculos', () => gente.pessoas()], [1, 'Conversa', () => conversa()], [0, 'Céu', () => ceuTela()], [1, 'Trilha', () => painel()], [1, 'Meu percurso', () => percurso()]];
    return h('nav', {class: 'menu', 'aria-label': 'Menu'}, itens.map(([min, t, fazer], i) => h('button', {type: 'button', 'aria-current': i ? null : 'page', onclick: abrir(min, t, fazer)}, t, plano() < min && h('span', {'aria-label': 'bloqueado'}, '🔒'))),
      plano() >= 1 && [h('button', {type: 'button', onclick: conta}, 'Minha conta'), h('button', {type: 'button', onclick: travar}, s.pin ? 'Trocar ou tirar a senha' : 'Colocar senha')]);
  }

  // Para quem abriu e não sabe o que fazer: uma pergunta, depois um passo só. O que está aberto para ela vem primeiro.
  function guiar() {
    const op = (min, texto, nome, fazer) => ({min, texto, nome, fazer});
    const resposta = (t, frase, ...ops) => () => {
      const livres = ops.filter(o => plano() >= o.min), presos = ops.filter(o => plano() < o.min);
      abrirModal(h('h2', null, t), h('p', null, frase), ...[...livres, ...presos].map((o, i) => botao(plano() < o.min ? `🔒 ${o.texto}` : o.texto, () => { fecharModal(); plano() < o.min ? bloquear(o.min, o.nome) : o.fazer(); }, i ? null : 'principal')));
    };
    abrirModal(h('p', {class: 'rotulo'}, 'Vamos juntas'), h('h2', null, 'Como você está agora?'),
      botao('Quero mandar mensagem agora', resposta('Espere 10 minutos', 'Escreva o que mandaria. Nada é enviado. Depois releia e decida.', op(1, 'Revisar a minha mensagem', 'Antes de enviar', () => conversa('minha')), op(0, 'Começar os 10 minutos', '', esperar))),
      botao('Ele acabou de mandar mensagem', resposta('Não responda no susto', 'Primeiro veja o que dá para saber pelo que ele escreveu.', op(1, 'Ler a mensagem dele', 'Ele mandou', () => conversa('dele')), op(0, 'Esperar 10 minutos', '', esperar))),
      botao('Ele sumiu ou esfriou', resposta('Veja o que fazer agora', plano() < 1 ? 'Quatro perguntas rápidas e três cartas. No fim, como agir com ele. É de graça.' : 'Separe o que aconteceu do que você imaginou e saiba o que dizer.', op(1, 'Continuar a trilha', 'Trilha de 7 passos', () => continuar()), op(1, 'Ver o que dizer', 'Aconteceu isso', () => conversa('guia')), op(0, 'Ver como agir com ele', '', () => ir('../cartas/')))),
      botao('Quero esquecer ou me aproximar', resposta('Um dia de cada vez', 'Um plano de 7 ou 21 dias, com uma tarefa curta por dia.', op(1, 'Escolher meu plano', 'Planos de 7 e 21 dias', planos.escolher), op(0, 'Ver vocês dois antes', '', voces))),
      botao('Tenho medo dele', () => { fecharModal(); document.getElementById('ajuda').click(); }),
      botao('Não sei', () => { fecharModal(); const vez = daVez(caminho(s, plano()), plano()); vez ? abrirPasso(vez) : ir('../carta-do-dia/'); }));
  }
  const nomePlano = () => ['gratuito', 'trilha', 'anual'][plano()];
  const upgrade = classe => botao(plano() ? '✦ Conhecer o plano anual' : '✦ Liberar a trilha · R$ 27,90', () => bloquear(plano() + 1, plano() ? 'Plano anual' : 'Trilha de 7 passos'), classe);

  function hoje() {
    juntarEle(s); salvar();
    const g = signo(), agoraEh = new Date(), n = plano(), tem = n >= 1, vez = daVez(caminho(s, n), n);
    // O convite do topo não repete o cartão de agora, e o do anual espera ela usar o que já pagou.
    const chamar = vez && vez.min > n ? false : n === 0;
    const posts = tem ? gente.recentes(3) : [];
    const inicial = (s.nome || 'Eu')[0].toUpperCase(), selo = ['Visitante', 'Trilha', 'Plano anual'][n];
    mostrar(h('div', {class: 'grade-painel'},
      h('aside', {class: 'col-perfil'}, h('section', {class: 'bloco perfil'}, h('span', {class: 'avatar grande anel'}, inicial),
        h('b', {class: 'nome'}, s.nome || 'Você'), h('p', {class: 'suave'}, [g != null && s.signos !== false && SIGN_NAMES[g], selo].filter(Boolean).join(' · ')), nivel(), chamar && upgrade('upgrade')), menu()),
      h('div', {class: 'col-meio'},
        h('div', {class: 'topo-feed'}, h('div', null, h('p', {class: 'rotulo'}, fmt(agoraEh, {weekday: 'long', day: 'numeric', month: 'long'})), h('h1', null, s.nome ? `Oi, ${s.nome}` : 'Oi')),
          h('button', {type: 'button', class: 'eu so-celular', 'aria-label': 'Meu percurso', onclick: abrir(1, 'Meu percurso', percurso)}, h('span', {class: 'avatar anel'}, inicial))),
        s.ver != null && h('p', {class: 'aviso-ver'}, `Você está vendo como plano ${nomePlano()}. `, h('button', {type: 'button', class: 'link', onclick: () => { delete s.ver; salvar(); location.reload(); }}, 'Voltar ao meu plano')),
        novidade(),
        agora(),
        rotina(),
        h('button', {type: 'button', class: 'guia', onclick: guiar}, h('b', null, '✦ Não sabe o que fazer?'), h('small', null, 'Conte o que aconteceu e eu mostro o próximo passo')),
        chamar && h('div', {class: 'so-celular'}, upgrade('upgrade')),
        tem && h('div', {class: 'so-celular'}, gente.fileira()),
        emOrdem().map(grupo),
        posts.length > 0 && [h('h2', null, 'Sua história'), posts],
        h('div', {class: 'so-celular'}, convite()),
        tem && h('div', {class: 'so-celular dupla-links'}, botao('Minha conta', conta, 'link'), botao(s.pin ? 'Trocar ou tirar a senha' : 'Colocar senha nesta área', travar, 'link'))),
      h('aside', {class: 'col-lado'}, contatos(), convite())));
    document.body.classList.add('painel');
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
  function conversa(modo = 'dele', texto = '') {
    vi('conversa');
    const abas = chips([['dele', 'Ele mandou'], ['minha', 'Eu quero mandar'], ['guia', 'Aconteceu isso']], modo, k => conversa(k));
    if (modo === 'guia') return mostrar(h('h1', null, 'Aconteceu isso'), abas, SITUACOES.map(x => botao(x.nome, () => resultado(x))));
    const dele = modo === 'dele';
    const campo = h('textarea', {'aria-label': dele ? 'Mensagem dele' : 'Sua mensagem', placeholder: dele ? 'Cole aqui o que ele mandou' : 'Escreva aqui antes de mandar', maxlength: 1500});
    campo.value = texto;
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
        const previa = celular(null, texto), calma = versaoCalma(texto);
        saida.replaceChildren(h('div', null, previa.el,
          calma && [h('h2', null, 'Dito com mais calma'), h('div', {class: 'opcao-resposta'}, h('p', null, calma), copiar(calma))],
          cartao(h('h2', null, 'Antes de tocar em enviar'), revisar(texto).map(a => h('p', null, a)), botao('Esperar 10 minutos', esperar), copiar(texto))));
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
      botao('Não quero ver signos', () => { s.signos = false; salvar(); hoje(); }, 'link'));
  }

  return {hoje, voces, planos, conversa, ceuTela, nivel, pessoas: gente.pessoas, exportar: gente.exportar, fechar: gente.fechar};
}
