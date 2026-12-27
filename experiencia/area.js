// A área do dia a dia: Hoje, Conversa e Céu. Tudo o que ela escreve fica no aparelho;
// a única saída é a leitura por inteligência artificial, que só acontece se ela pedir e aceitar.
import {natal, moonSvg, SIGN_NAMES} from '../membros/astro.js';
import * as ceu from './ceu.js';
import {criarPessoas} from './pessoas.js';
import {criarPlanos} from './planos.js';
import {SITUACOES, porId, lerMensagem, revisar, ATIVIDADES} from './guia.js';

const NIVEIS = [[0, 'Lua nova'], [5, 'Lua crescente'], [12, 'Quarto crescente'], [25, 'Lua cheia']];
const fmt = (d, o = {day: '2-digit', month: '2-digit'}) => new Date(d).toLocaleDateString('pt-BR', o);

export function criarArea({h, botao, principal, cartao, mostrar, s, salvar, anotar, celular, painel, lembrete, ouvir, percurso, travar, plano, bloquear, meuMapa}) {
  s.feitas ||= {};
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
    return cartao(h('h2', null, marcado ? 'Sua semana' : 'Quanta agitação agora?'),
      marcado ? [h('div', {class: 'barras-semana'}, semana), h('p', {class: 'suave'}, `Hoje: ${marcado.texto} de 10.`)]
        : h('div', {class: 'grade onze'}, Array.from({length: 11}, (_, n) => botao(String(n), () => { anotar('dia', String(n)); hoje(); }, 'chip'))));
  }
  // ---------- Início: o painel com tudo ----------
  // Nível 0 é de graça, 1 é a trilha, 2 é o plano anual. O que o plano dela não abre aparece com cadeado.
  const noAnual = rota => () => { location.href = '../membros/#/' + rota; };
  const esperar = () => document.getElementById('esperar').click();
  const GRUPOS = [
    [0, 'De graça', '', 'Grátis', [
      ['☽', 'Céu de hoje', 'O clima do seu signo', () => ceuTela('hoje')],
      ['✦', 'Meu mapa', 'Sol, Lua e Vênus', () => meuMapa()],
      ['✶', 'Cartas', 'Vire uma carta', () => { location.href = '../cartas/'; }],
      ['◔', 'Esperar 10 min', 'Antes de mandar', esperar]]],
    [1, 'Sua trilha', 'Pagamento único.', 'R$ 27,90', [
      ['➊', 'Trilha de 7 passos', 'Entenda o vai e volta', () => painel()],
      ['◎', 'Planos 7 e 21 dias', 'Esquecer ou aproximar', () => planos.ver()],
      ['✉', 'Ele mandou', 'O que dá para entender', () => conversa('dele')],
      ['✎', 'Antes de enviar', 'Revise a sua mensagem', () => conversa('minha')],
      ['⚑', 'Aconteceu isso', 'O que fazer e falar', () => conversa('guia')],
      ['☺', 'Pessoas', 'Perfis, stories e histórico', () => gente.pessoas()],
      ['☾', 'Semana, mês e ano', 'Os melhores dias', () => ceuTela('semana')],
      ['★', 'Meu percurso', 'Conquistas e diário', () => percurso()]]],
    [2, 'Plano anual', 'Uma etapa nova abre a cada 7 dias.', 'R$ 118,80 por ano', [
      ['❖', 'Jornada semanal', 'Uma etapa por vez', noAnual('jornada')],
      ['✺', 'Mapa completo', 'Seu mapa em detalhe', noAnual('mapa')],
      ['♠', 'Tarô', 'Três cartas', noAnual('taro')],
      ['☁', 'Sonhos', 'O que significam', noAnual('sonhos')],
      ['♪', 'Meditar', 'Voz e sons', noAnual('sons')],
      ['☽', 'Lua e números', 'De vocês dois', noAnual('lua')],
      ['☍', 'Pós-término', 'Signo por signo', noAnual('termino')],
      ['✍', 'Diário de 21 dias', 'Escreva o seu dia', noAnual('diario')]]]
  ];
  const abrir = (min, nome, fazer) => () => plano() < min ? bloquear(min, nome) : fazer();
  const modulo = (min, [icone, nome, sub, fazer]) => {
    const fechado = plano() < min;
    return h('button', {type: 'button', class: fechado ? 'modulo fechado' : 'modulo', 'aria-label': fechado ? `${nome}, bloqueado` : null, onclick: abrir(min, nome, fazer)},
      h('span', {class: 'icone', 'aria-hidden': 'true'}, icone + '\uFE0E'), h('b', null, nome), h('small', null, sub), fechado && h('i', {class: 'cadeado', 'aria-hidden': 'true'}, '🔒'));
  };
  const grupo = ([min, titulo, nota, preco, itens]) => h('section', {class: 'bloco'},
    h('h2', null, titulo, h('span', {class: plano() < min ? 'selo-plano' : 'selo-plano tem'}, plano() < min ? `🔒 ${preco}` : '✓ liberado')),
    nota && h('p', {class: 'suave'}, nota),
    h('div', {class: 'modulos'}, itens.map(i => modulo(min, i))));

  function convite() {
    const n = plano();
    if (n === 2) return null;
    return h('section', {class: 'cartao convite'}, h('p', {class: 'rotulo'}, n ? 'Quer continuar depois da trilha?' : 'Abra os cadeados'),
      h('h2', null, n ? 'Plano anual' : 'Trilha de 7 passos'),
      h('p', {class: 'suave'}, n ? 'Jornada semanal, tarô, sonhos, meditações e mapa completo.' : 'Leitura do que vocês vivem, conversa, pessoas e os planos de 7 e 21 dias.'),
      principal(n ? 'Ver o plano anual' : 'Liberar por R$ 27,90', () => bloquear(n + 1, n ? 'Plano anual' : 'Trilha de 7 passos')));
  }

  function contatos() {
    const tem = plano() >= 1, todos = tem ? gente.lista() : [];
    return h('section', {class: 'bloco'}, h('h2', null, `Suas pessoas (${todos.length})`),
      h('div', {class: 'amigos'},
        todos.slice(0, 8).map(p => h('button', {type: 'button', class: 'bolha', onclick: () => gente.perfil(p.id)}, gente.avatar(p, 'anel'), h('small', null, p.nome))),
        h('button', {type: 'button', class: 'bolha', onclick: abrir(1, 'Pessoas', () => gente.editar())}, h('span', {class: 'avatar mais'}, tem ? '+' : '🔒'), h('small', null, 'Adicionar'))),
      !tem && h('p', {class: 'suave'}, 'Cadastre quem você acompanha e guarde o histórico.'));
  }

  function menu() {
    const itens = [[0, 'Início', hoje], [1, 'Pessoas', () => gente.pessoas()], [1, 'Conversa', () => conversa()], [0, 'Céu', () => ceuTela()], [1, 'Trilha', () => painel()], [1, 'Meu percurso', () => percurso()]];
    return h('nav', {class: 'menu', 'aria-label': 'Menu'}, itens.map(([min, t, fazer], i) => h('button', {type: 'button', 'aria-current': i ? null : 'page', onclick: abrir(min, t, fazer)}, t, plano() < min && h('span', {'aria-label': 'bloqueado'}, '🔒'))),
      plano() >= 1 && h('button', {type: 'button', onclick: travar}, s.pin ? 'Trocar ou tirar a senha' : 'Colocar senha'));
  }

  function hoje() {
    const g = signo(), agora = new Date(), tem = plano() >= 1, proximo = tem && [2, 3, 4, 5, 6, 7].find(n => !s.feitos[n]);
    const atividade = ATIVIDADES[Math.floor(agora.getTime() / 86400000) % ATIVIDADES.length], fez = s.feitas[hojeIso()];
    const d = g != null && s.signos !== false ? ceu.dia(agora, g) : null;
    const posts = tem ? gente.recentes() : [];
    const inicial = (s.nome || 'Eu')[0].toUpperCase(), selo = ['Visitante', 'Trilha', 'Plano anual'][plano()];
    mostrar(h('div', {class: 'grade-painel'},
      h('aside', {class: 'col-perfil'}, h('section', {class: 'bloco perfil'}, h('span', {class: 'avatar grande anel'}, inicial),
        h('b', {class: 'nome'}, s.nome || 'Você'), h('p', {class: 'suave'}, [g != null && s.signos !== false && SIGN_NAMES[g], selo].filter(Boolean).join(' · ')), nivel()), menu()),
      h('div', {class: 'col-meio'},
        h('div', {class: 'topo-feed'}, h('div', null, h('p', {class: 'rotulo'}, fmt(agora, {weekday: 'long', day: 'numeric', month: 'long'})), h('h1', null, s.nome ? `Oi, ${s.nome}` : 'Oi')),
          h('button', {type: 'button', class: 'eu so-celular', 'aria-label': 'Meu perfil', onclick: abrir(1, 'Meu percurso', percurso)}, h('span', {class: 'avatar anel'}, inicial))),
        h('div', {class: 'so-celular'}, tem && gente.fileira(), nivel()),
        proximo && cartao(h('p', {class: 'rotulo'}, 'Continue de onde parou'), h('h2', null, `Passo ${proximo} de 7`), principal('Continuar a trilha', () => painel())),
        tem && planos.chamada(),
        !tem && h('div', {class: 'so-celular'}, convite()),
        GRUPOS.map(grupo),
        cartaoCheckin(),
        d && cartao(h('p', {class: 'selo-dia ' + d.tipo}, ceu.ROTULO[d.tipo]), h('h2', null, d.titulo), h('p', null, d.texto), botao(tem ? 'Ver semana, mês e ano' : '🔒 Ver semana, mês e ano', () => ceuTela('semana'), 'link')),
        cartao(h('h2', null, 'Três minutos para você'), h('p', null, atividade),
          fez ? h('p', {class: 'conquista'}, '✦ Feita hoje') : botao('Fiz', () => { s.feitas[hojeIso()] = true; salvar(); hoje(); })),
        posts.length > 0 && [h('h2', null, 'Sua história'), posts],
        tem && h('div', {class: 'so-celular'}, convite()),
        botao('Me lembrar amanhã às 20h', e => { lembrete(); e.target.textContent = 'Abra o arquivo para salvar no calendário'; }),
        tem && botao(s.pin ? 'Trocar ou tirar a senha' : 'Colocar senha nesta área', travar, 'link so-celular')),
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
  function conversa(modo = 'dele') {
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
      const data = h('input', {type: 'date', required: true, max: hojeIso(), 'aria-label': 'Data de nascimento'});
      return mostrar(h('h1', null, 'Quando você nasceu?'), h('p', {class: 'suave'}, 'É para calcular o seu signo. Fica só neste aparelho.'),
        h('form', {onsubmit: e => { e.preventDefault(); s.data = data.value; salvar(); ceuTela(); }}, data, h('button', {class: 'principal'}, 'Ver meu céu')));
    }
    if (periodo !== 'hoje' && plano() < 1) return bloquear(1, 'Céu da semana, do mês e do ano');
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

  return {hoje, conversa, ceuTela, nivel, pessoas: gente.pessoas, exportar: gente.exportar, fechar: gente.fechar};
}
