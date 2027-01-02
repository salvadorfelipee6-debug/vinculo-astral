// Horóscopo do dia: o céu sobre o mapa dela, o que fazer, o que evitar e, à noite, "bateu?".
import {natal, transits, SIGN_NAMES} from '../membros/astro.js';
import * as ceu from '../experiencia/ceu.js';
import {h, estado, guardar, brDe} from '../experiencia/base.js';
import {cidadeDe} from '../experiencia/cidades.js';
import {casca, temEmail, portao, ofertaCurta, formNascimento} from '../astro/casca.js';

// Uma entrada por casa, na ordem de ceu.js: [também faça, evite, evite, amor, trabalho, você]
const DIA = [
  ['Escolha uma coisa só para você hoje.', 'Perguntar a todo mundo o que fazer.', 'Medir seu dia pela resposta dele.', 'Fale de você antes de perguntar dele.', 'Bom para mostrar iniciativa.', 'Repare no que está bonito no espelho.'],
  ['Cuide do que já é seu: dinheiro, casa, corpo.', 'Comprar para aliviar a ansiedade.', 'Aceitar menos do que combinaram.', 'Atitude vale mais que declaração.', 'Bom para falar de valor e prazo.', 'Coma com calma e beba água.'],
  ['Pergunte em vez de adivinhar.', 'Texto enorme de madrugada.', 'Ler tom onde só tem texto.', 'Uma pergunta leve abre conversa.', 'Reuniões e mensagens fluem.', 'Escreva o que está na cabeça.'],
  ['Fique perto de quem te acalma.', 'Reler conversa antiga.', 'Decidir o futuro no meio da saudade.', 'Carinho sim, cobrança não.', 'Faça uma tarefa sem pressa.', 'Descanso também é cuidado.'],
  ['Faça uma coisa divertida sem postar para ele ver.', 'Testar o ciúme dele.', 'Esperar aplauso para se sentir bem.', 'Humor aproxima mais que cobrança.', 'Criatividade em alta.', 'Vista algo de que você gosta.'],
  ['Resolva uma pendência pequena.', 'Revisar cada palavra que ele disse.', 'Se cobrar perfeição.', 'Gesto prático fala alto.', 'Ótimo para organizar e terminar.', 'Volte ao básico: sono e comida.'],
  ['Escreva o que você quer antes de falar.', 'Concordar só para não incomodar.', 'Cobrar resposta na hora.', 'Bom para conversar a dois, com calma.', 'Parcerias rendem.', 'Peça o que precisa com clareza.'],
  ['Separe o que viu do que imaginou.', 'Olhar o perfil dele.', 'Mandar indireta.', 'Espere a intensidade baixar.', 'Guarde o que é confidencial.', 'Mexer o corpo ajuda a soltar.'],
  ['Faça um plano que não dependa dele.', 'Prometer o que não vai cumprir.', 'Insistir no mesmo assunto.', 'Convite leve, sem peso.', 'Bom para estudar e propor.', 'Saia um pouco da rotina.'],
  ['Decida uma coisa que estava adiada.', 'Aceitar sumiço como normal.', 'Endurecer para não sentir.', 'Diga o que você aceita.', 'Foco e reconhecimento.', 'Releia o seu critério.'],
  ['Chame uma amiga.', 'Se isolar para esperar mensagem.', 'Comparar sua história com a dos outros.', 'Deixe espaço: não precisa puxar assunto.', 'Trabalho em grupo ajuda.', 'Rir faz bem hoje.'],
  ['Desligue o celular uma hora antes de dormir.', 'Tomar decisões grandes.', 'Responder cansada.', 'Silêncio não é resposta final.', 'Faça o essencial e pare.', 'Deite mais cedo.']
];
const tela = document.getElementById('tela');

function bateu(hoje) {
  const marcas = estado().bateu || {};
  const ultimos = Array.from({length: 7}, (_, i) => marcas[ceu.iso(ceu.somar(new Date(), i - 6))]);
  const pontos = h('div', {class: 'pontos', role: 'img', 'aria-label': 'Seus últimos sete dias'}, ultimos.map(v => h('i', {class: v || ''})));
  if (marcas[hoje]) return h('div', {class: 'cartao'}, h('h2', null, 'Anotado'), h('p', null, `Dias que bateram nos últimos 7: ${ultimos.filter(v => v === 'sim').length}. Amanhã tem outro.`), pontos);
  if (new Date().getHours() < 18) return h('div', {class: 'cartao'}, h('h2', null, 'Bateu?'), h('p', null, 'Volte depois das 18h: eu pergunto se o dia foi como está aqui.'), pontos);
  const marcar = v => () => { guardar({bateu: {...marcas, [hoje]: v}}); desenhar(); };
  return h('div', {class: 'cartao'}, h('h2', null, 'E aí, bateu?'), h('p', null, 'O seu dia foi como estava aqui?'),
    h('div', {class: 'bateu'}, [['sim', 'Bateu'], ['meio', 'Um pouco'], ['nao', 'Não']].map(([v, t]) => h('button', {type: 'button', onclick: marcar(v)}, t))), pontos);
}

function desenhar(trocar) {
  const s = estado();
  if (!s.data || trocar === true) return tela.replaceChildren(h('div', {class: 'entra estreito'}, h('p', {class: 'rotulo'}, 'De graça, sem cadastro'), h('h1', null, 'Como está o seu dia?'), h('p', {class: 'suave'}, 'Calculo o céu de hoje sobre o seu nascimento. Fica só neste aparelho.'), formNascimento(() => desenhar(), {chamada: 'Ver meu dia'})));
  const agora = new Date(); guardar({diaVisto: ceu.iso(agora)});
  const signo = natal(s.data, '12:00').sun.idx, d = ceu.dia(agora, signo);
  const casa = (natal(ceu.iso(d.data), '12:00').moon.idx - signo + 12) % 12, [faca, ev1, ev2, amor, trabalho, voce] = DIA[casa];
  const toques = transits(natal(s.data, s.hora, cidadeDe(s)), natal(ceu.iso(agora), '12:00'));
  const lista = (classe, titulo, itens) => h('div', {class: classe}, h('h3', null, titulo), itens.map(i => h('p', null, i)));
  tela.replaceChildren(h('div', {class: 'entra estreito'},
    h('p', {class: 'rotulo'}, `${SIGN_NAMES[signo]} · ${agora.toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'})}`),
    h('h1', null, d.titulo), h('p', {class: 'selo-dia ' + d.tipo}, ceu.ROTULO[d.tipo]), h('p', null, d.texto), h('p', {class: 'suave'}, `${d.fase.name}, Lua em ${d.lua}.`),
    h('div', {class: 'faca'}, lista('sim', 'Faça', [d.fazer, faca]), lista('nao', 'Evite', [ev1, ev2])),
    temEmail() ? [
      h('div', {class: 'cartao'}, h('h2', null, 'Amor'), h('p', null, amor), h('h2', null, 'Trabalho'), h('p', null, trabalho), h('h2', null, 'Você'), h('p', null, voce)),
      h('div', {class: 'cartao'}, h('h2', null, 'No seu mapa'), toques.length ? toques.map(t => h('p', null, h('b', null, t.title + '. '), t.text)) : h('p', null, 'Hoje nenhum planeta rápido toca forte o seu mapa. Dia de seguir o seu ritmo.')),
      bateu(ceu.iso(agora)),
      ofertaCurta()
    ] : portao('Ver o dia completo', ['Amor, trabalho e você', 'O céu de hoje no seu mapa', 'O "bateu?" de todas as noites'], desenhar),
    h('p', {class: 'suave quem-nasceu'}, `Este dia é de quem nasceu em ${brDe(s.data)}. `, h('button', {type: 'button', class: 'link', onclick: () => { desenhar(true); scrollTo(0, 0); }}, 'Mudar a minha data de nascimento'))));
}
casca('hoje');
desenhar();
