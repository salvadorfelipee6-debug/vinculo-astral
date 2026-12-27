// A área do dia a dia: Hoje, Conversa e Céu. Tudo o que ela escreve fica no aparelho;
// a única saída é a leitura por inteligência artificial, que só acontece se ela pedir e aceitar.
import {natal, moonSvg, SIGN_NAMES} from '../membros/astro.js';
import * as ceu from './ceu.js';
import {criarPessoas} from './pessoas.js';
import {criarPlanos} from './planos.js';
import {SITUACOES, porId, lerMensagem, revisar, ATIVIDADES} from './guia.js';

const NIVEIS = [[0, 'Lua nova'], [5, 'Lua crescente'], [12, 'Quarto crescente'], [25, 'Lua cheia']];
const fmt = (d, o = {day: '2-digit', month: '2-digit'}) => new Date(d).toLocaleDateString('pt-BR', o);

export function criarArea({h, botao, principal, cartao, mostrar, s, salvar, anotar, celular, painel, lembrete, ouvir, percurso, travar}) {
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
  function hoje() {
    const g = signo(), agora = new Date(), proximo = [2, 3, 4, 5, 6, 7].find(n => !s.feitos[n]);
    const atividade = ATIVIDADES[Math.floor(agora.getTime() / 86400000) % ATIVIDADES.length], fez = s.feitas[hojeIso()];
    const d = g != null && s.signos !== false ? ceu.dia(agora, g) : null;
    const p = gente.principal();
    const posts = gente.recentes();
    mostrar(h('div', {class: 'topo-feed'}, h('div', null, h('p', {class: 'rotulo'}, fmt(agora, {weekday: 'long', day: 'numeric', month: 'long'})), h('h1', null, s.nome ? `Oi, ${s.nome}` : 'Oi')),
        h('button', {type: 'button', class: 'eu', 'aria-label': 'Meu perfil', onclick: percurso}, h('span', {class: 'avatar anel'}, (s.nome || 'Eu')[0].toUpperCase()))),
      gente.fileira(), nivel(),
      proximo && cartao(h('p', {class: 'rotulo'}, 'Comece por aqui'), h('h2', null, `Passo ${proximo} de 7`), h('p', {class: 'suave'}, 'A trilha mostra o seu padrão. Os planos criam o hábito do dia. A conversa é para quando chegar mensagem.'), principal('Continuar a trilha', painel)),
      planos.chamada(),
      (s.tipo === 'clube' || s.tipo === 'admin') && cartao(h('p', {class: 'rotulo'}, 'Só no plano anual'), h('h2', null, 'Jornada semanal, Mapa e Explorar'), principal('Abrir o conteúdo do anual', () => { location.href = '../membros/'; })),
      cartao(h('h2', null, p ? `Chegou mensagem de ${p.nome}?` : 'Chegou mensagem?'), h('p', {class: 'suave'}, 'Veja o que dá para entender e como responder.'), principal('Ler a mensagem', () => conversa('dele'))),
      h('div', {class: 'grade dois'}, botao('Revisar o que vou mandar', () => conversa('minha'), 'atalho'), botao('Aconteceu isso', () => conversa('guia'), 'atalho'),
        botao('Esperar 10 minutos', () => document.getElementById('esperar').click(), 'atalho'), botao('Anotar o que aconteceu', () => p ? gente.perfil(p.id) : gente.editar(), 'atalho')),
      cartaoCheckin(),
      d && cartao(h('p', {class: 'selo-dia ' + d.tipo}, ceu.ROTULO[d.tipo]), h('h2', null, d.titulo), h('p', null, d.texto), botao('Ver semana, mês e ano', () => ceuTela('semana'), 'link')),
      cartao(h('h2', null, 'Três minutos para você'), h('p', null, atividade),
        fez ? h('p', {class: 'conquista'}, '✦ Feita hoje') : botao('Fiz', () => { s.feitas[hojeIso()] = true; salvar(); hoje(); })),
      posts.length > 0 && [h('h2', null, 'Sua história'), posts],
      botao('Me lembrar amanhã às 20h', e => { lembrete(); e.target.textContent = 'Abra o arquivo para salvar no calendário'; }),
      botao(s.pin ? 'Trocar ou tirar a senha' : 'Colocar senha nesta área', travar, 'link'));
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
    const agora = new Date(), abas = chips([['hoje', 'Hoje'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']], periodo, ceuTela);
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
