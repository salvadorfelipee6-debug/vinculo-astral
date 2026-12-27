// O que a leitura acrescenta ao que ela marcou. São hipóteses para observar, nunca afirmações sobre ele.
const ANTES = [
  'O esfriamento veio depois de algo bom, não de algo ruim. Uma possibilidade, entre várias, é a aproximação ter pesado para ele. Não dá para saber: dá para ver se ele volta a se aproximar sozinho.',
  'Ele esfriou depois de o futuro entrar na conversa. Pode ser falta de vontade, pode ser falta de certeza. O que separa as duas é ele voltar ao assunto ou fugir dele.',
  'O silêncio veio depois de uma cobrança. Isso não torna a cobrança errada. Vale ver se ele responde a um pedido dito com calma, uma vez só.',
  'Depois de briga, algumas pessoas somem para esfriar a cabeça e voltam para conversar. Outras voltam sem tocar no assunto. Repare em qual das duas ele faz.',
  'Sem motivo visível, a cabeça costuma procurar o motivo em você. Não achar um motivo não quer dizer que você fez algo.'
];
export function acrescimo(r) {
  const tem = (k, ...v) => (r[k] || []).some(n => v.includes(n));
  const observar = tem('fim', 3) ? 'Se ele procura você sem que você puxe, e o que diz sobre os dias fora.'
    : tem('fim', 2) ? 'Se a explicação vem com mudança: da próxima vez, ele avisa antes?'
    : tem('fim', 1) ? 'Quantas vezes, nesta semana, ele puxa assunto primeiro.'
    : 'Se o assunto do sumiço aparece, ou se vocês fazem de conta que não houve.';
  const contraste = tem('sente', 4, 0) && tem('faz', 0, 1, 2) ? 'Repare: o que você faz tenta acabar com a ansiedade agora. O que você disse que falta é outra coisa, e mensagem em sequência raramente entrega isso.'
    : tem('faz', 3, 4) ? 'Repare: por fora você mostra que não liga. Por dentro faz falta algo. Ele só enxerga o de fora.'
    : tem('falta', 4) ? 'Você disse que falta poder ser você. Vale notar em que momentos você se segura para ele não se afastar.'
    : 'Repare quanto do seu dia passa a girar em torno da resposta. Esse tempo também é seu.';
  const agora = tem('faz', 0, 1) ? 'Posso esperar. Uma mensagem não respondida já é uma resposta por enquanto.'
    : tem('faz', 3, 4) ? 'Posso sentir falta sem fingir que não sinto.'
    : 'Não saber dói, e eu não preciso decidir nada hoje.';
  return {porque: ANTES[r.antes[0]], contraste, observar, agora};
}
