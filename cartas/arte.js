// Desenhos próprios das costas das cartas.
const raios = n => Array.from({length: n}, (_, i) => `<line x1="60" y1="6" x2="60" y2="${i % 2 ? 14 : 20}" transform="rotate(${i * 360 / n} 60 60)"/>`).join('');
const SIMBOLOS = {
  lua: '<path d="M70 34a28 28 0 1 0 0 52 22 22 0 1 1 0-52z" fill="#dcb76e" stroke="none"/><circle cx="82" cy="52" r="2.5" fill="#f1ebff"/>',
  sol: '<circle cx="60" cy="60" r="19" fill="#dcb76e" stroke="none"/><circle cx="60" cy="60" r="28"/>',
  olho: '<path d="M26 60q34-32 68 0q-34 32-68 0z"/><circle cx="60" cy="60" r="11" fill="#dcb76e" stroke="none"/>',
  flor: [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="60" cy="43" rx="9" ry="17" transform="rotate(${a} 60 60)"/>`).join('') + '<circle cx="60" cy="60" r="6" fill="#dcb76e"/>',
  no: '<circle cx="47" cy="60" r="21"/><circle cx="73" cy="60" r="21"/><circle cx="60" cy="60" r="3" fill="#dcb76e"/>'
};
export function desenho(nome) {
  const caixa = document.createElement('span');
  caixa.innerHTML = `<svg viewBox="0 0 120 120" fill="none" stroke="#dcb76e" stroke-width="1.4" aria-hidden="true"><g class="gira" opacity=".7">${raios(24)}<circle cx="60" cy="60" r="40" stroke-dasharray="1 7"/></g>${SIMBOLOS[nome]}</svg>`;
  return caixa.firstChild;
}
