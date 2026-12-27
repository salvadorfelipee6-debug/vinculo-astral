// Planos de 7 e 21 dias, para seguir em frente ou para se aproximar. Um dia libera por vez.
// Nenhum plano promete o resultado nem ensina a manipular.
const F = (t, f) => [t, f];
const ESQUECER = [
  F('Dar nome ao que dói', 'Escreva em três linhas o que você sente falta. Separe o que era dele do que era a sua expectativa.'),
  F('Tirar o gatilho da mão', 'Silencie a conversa e os stories dele por 7 dias. Silenciar não é bloquear, e dá para voltar.'),
  F('A lista do que aconteceu', 'Anote cinco fatos que te machucaram, só o que deu para ver ou ouvir.'),
  F('Onde a saudade aperta', 'Marque o horário em que você mais pensa nele e combine o que vai fazer nesse horário.'),
  F('Uma pessoa sua', 'Chame uma amiga e fale de outro assunto por pelo menos dez minutos.'),
  F('A carta que não vai', 'Escreva tudo o que falta dizer. Não mande. Guarde ou rasgue.'),
  F('O que volta para você', 'Escolha uma coisa que você deixou de fazer e marque dia e hora.'),
  F('Guardar as lembranças', 'Junte fotos e presentes em um lugar fora da vista. Não precisa apagar.'),
  F('Seu corpo', 'Caminhe vinte minutos sem o celular na mão.'),
  F('O que você conclui sozinha', 'Escreva uma conclusão que você repete sobre si e uma prova de que ela não é verdade.'),
  F('Se ele aparecer', 'Escreva agora o que você vai responder, ou se vai responder, para não decidir no susto.'),
  F('Um lugar novo', 'Vá a um lugar onde vocês nunca foram.'),
  F('O que você quer', 'Descreva como é ser bem tratada, em atitudes.'),
  F('Sem procurar', 'Hoje não veja o perfil dele. Se der vontade, anote a hora e espere dez minutos.'),
  F('Metade do caminho', 'Releia o dia 1. Marque o que mudou.'),
  F('Algo que dá orgulho', 'Termine uma tarefa pequena que você vinha adiando.'),
  F('Perdoar você', 'Escreva o que você fez por medo de perder. Responda como responderia a uma amiga.'),
  F('Plano de recaída', 'Se você mandar mensagem, não é voltar ao zero. Escreva o que fará no dia seguinte.'),
  F('Gente nova', 'Converse com alguém que você não conhece bem, sem intenção de nada.'),
  F('O próximo mês', 'Marque três coisas boas no calendário.'),
  F('Fechamento', 'Escreva em uma frase o que você leva disso. Guarde para reler.')
];
const APROXIMAR = [
  F('O que você quer com ele', 'Escreva em uma frase: conversa, encontro, namoro. Sem saber o destino, qualquer resposta confunde.'),
  F('Como está hoje', 'Anote os últimos três contatos: quem puxou e como terminou.'),
  F('Uma pausa de um dia', 'Hoje não puxe assunto. Cuide de uma coisa sua.'),
  F('O que funcionou', 'Lembre uma conversa boa entre vocês. Do que falavam?'),
  F('Puxar leve', 'Mande algo curto sobre um assunto de vocês, sem cobrar e sem perguntar onde ele estava.'),
  F('Ler a resposta', 'Olhe o que veio: resposta, pergunta de volta, convite. Sem adivinhar o resto.'),
  F('Um convite concreto', 'Se houve troca, proponha dia, hora e lugar. Se não houve, espere e siga o seu dia.'),
  F('Sua vida à mostra', 'Faça algo que você gosta. É o que dá assunto de verdade.'),
  F('Escutar', 'Na próxima conversa, faça uma pergunta sobre ele e deixe responder.'),
  F('Dizer o que gostou', 'Se houver algo bom, diga uma vez, com clareza.'),
  F('Sem teste', 'Nada de ciúme de propósito nem sumiço para chamar atenção. Escreva o que você diria direto.'),
  F('Encontro', 'Se vocês vão se ver, decida antes o que você quer saber. Se não vão, anote o que a resposta mostrou.'),
  F('Seu limite', 'Escreva o que você não aceita, mesmo gostando.'),
  F('Metade do caminho', 'Ele também procurou? Conte quantas vezes cada um puxou.'),
  F('Pedir', 'Diga uma necessidade em uma frase, sem acusação.'),
  F('Dar espaço', 'Deixe a próxima iniciativa com ele.'),
  F('Atitude, não palavra', 'Anote o que ele fez, não o que prometeu.'),
  F('Você nisso', 'Você está mais tranquila ou mais ansiosa do que no dia 1?'),
  F('Conversa franca', 'Se há abertura, pergunte o que ele quer. Aceite a resposta que vier, inclusive nenhuma.'),
  F('Decidir', 'Com os fatos à vista: seguir, esperar com prazo ou parar.'),
  F('Fechamento', 'Escreva o que você aprendeu sobre o que quer de alguém.')
];
export const PLANOS = {
  esquecer7: {nome: 'Respirar em 7 dias', sub: 'Seguir em frente: os primeiros passos', dias: ESQUECER.slice(0, 7)},
  esquecer21: {nome: 'Seguir em frente em 21 dias', sub: 'Para esquecer com calma', dias: ESQUECER},
  aproximar7: {nome: 'Reaproximar em 7 dias', sub: 'Puxar sem se perder', dias: APROXIMAR.slice(0, 7)},
  aproximar21: {nome: 'Conquistar em 21 dias', sub: 'Com clareza e sem joguinho', dias: APROXIMAR}
};
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const dia = q => new Date(q).toDateString();

export function criarPlanos({h, botao, principal, cartao, mostrar, s, salvar, inicio}) {
  const atual = () => s.plano && PLANOS[s.plano.id];
  const proximo = () => Object.keys(s.plano.feitos).length;
  const esperando = () => Object.values(s.plano.feitos).some(q => dia(q) === dia(Date.now()));

  function escolher() {
    mostrar(h('h1', null, 'O que você quer agora?'), h('p', {class: 'suave'}, 'Um dia por vez. Dá para trocar quando quiser.'),
      [['Quero seguir em frente', ['esquecer7', 'esquecer21']], ['Quero me aproximar', ['aproximar7', 'aproximar21']]].map(([t, ids]) =>
        cartao(h('h2', null, t), ids.map(id => botao(`${PLANOS[id].dias.length} dias: ${PLANOS[id].sub}`, () => {
          if (atual() && s.plano.id !== id && proximo() && !confirm('Trocar de plano? O andamento do atual é apagado.')) return;
          if (s.plano?.id !== id) s.plano = {id, feitos: {}, notas: {}};
          salvar(); ver();
        })))),
      h('p', {class: 'suave'}, 'Nenhum plano garante o que a outra pessoa vai fazer. Se ele pediu para não ser procurado, respeite.'),
      botao('Voltar', inicio, 'link'));
  }
  function ver() {
    const p = atual(); if (!p) return escolher();
    const n = proximo(), total = p.dias.length, trava = esperando();
    const trilho = h('ol', {class: 'calendario plano-dias', 'aria-label': 'Dias do plano'}, p.dias.map((_, i) => h('li', {class: i < n ? 'bom' : i === n && !trava ? 'hoje' : ''}, i < n ? '✓' : String(i + 1))));
    const topo = [h('p', {class: 'rotulo'}, p.sub), h('h1', null, p.nome), h('p', {class: 'suave'}, `${n} de ${total} dias`), trilho];
    const rodape = [botao('Trocar de plano', escolher, 'link'), botao('Voltar ao início', inicio, 'link')];
    if (n >= total) return mostrar(topo, cartao(h('h2', null, 'Você chegou ao fim'), h('p', null, 'Releia o que escreveu. O que mudou em você do primeiro dia até hoje?'),
      Object.entries(s.plano.notas).map(([i, t]) => h('p', {class: 'suave'}, `Dia ${Number(i) + 1}: ${t}`))), principal('Escolher outro plano', () => { delete s.plano; salvar(); escolher(); }), rodape);
    if (trava) return mostrar(topo, cartao(h('h2', null, 'Feito por hoje'), h('p', null, `Amanhã abre o dia ${n + 1}: ${p.dias[n][0]}.`)),
      (LOCAL || s.convite) && botao('[teste] liberar o próximo dia', () => { for (const k in s.plano.feitos) s.plano.feitos[k] -= 86400000; salvar(); ver(); }, 'link'), rodape);
    const nota = h('textarea', {'aria-label': 'Sua anotação', placeholder: 'Se quiser, anote aqui', maxlength: 600});
    mostrar(topo, cartao(h('p', {class: 'rotulo'}, `Dia ${n + 1}`), h('h2', null, p.dias[n][0]), h('p', null, p.dias[n][1]), nota,
      principal('Fiz o de hoje', () => { s.plano.feitos[n] = Date.now(); if (nota.value.trim()) s.plano.notas[n] = nota.value.trim(); salvar(); ver(); })), rodape);
  }
  function chamada() {
    const p = atual();
    if (!p) return cartao(h('h2', null, 'Qual é o seu objetivo?'), h('p', {class: 'suave'}, 'Planos de 7 ou 21 dias, para seguir em frente ou se aproximar.'), principal('Escolher meu plano', escolher));
    const n = proximo(), fim = n >= p.dias.length;
    return cartao(h('p', {class: 'rotulo'}, p.nome), h('h2', null, fim ? 'Plano concluído' : esperando() ? 'Feito por hoje' : `Dia ${n + 1}: ${p.dias[n][0]}`),
      h('p', {class: 'suave'}, fim ? 'Veja o que você escreveu.' : esperando() ? `Amanhã: ${p.dias[n][0]}.` : `${n} de ${p.dias.length} feitos.`), principal(fim || esperando() ? 'Ver meu plano' : 'Fazer o de hoje', ver));
  }
  return {chamada, ver, escolher};
}
