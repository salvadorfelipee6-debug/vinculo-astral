// Desenhos próprios do tema da noite: signos, planetas, ícones e enfeites. Nítidos em qualquer tela e iguais em todo celular.
import {h} from '../experiencia/base.js';

// Signos e planetas numa caixa de 24 x 24, só contorno.
export const SIGNO = [
  '<path d="M3.5 10.5C2.3 7 4.4 4 7.4 4S12 7 12 11.5V21M20.5 10.5C21.7 7 19.6 4 16.6 4S12 7 12 11.5"/>',
  '<circle cx="12" cy="15.3" r="5.7"/><path d="M4 3.5C5 8 8 9.6 12 9.6S19 8 20 3.5"/>',
  '<path d="M4.5 3.5C9 5.6 15 5.6 19.5 3.5M4.5 20.5C9 18.4 15 18.4 19.5 20.5M9 5V19M15 5V19"/>',
  '<circle cx="6.6" cy="9.6" r="2.9"/><circle cx="17.4" cy="14.4" r="2.9"/><path d="M3.8 8.6C6.5 4 15 3.4 20.5 7M20.2 15.4C17.5 20 9 20.6 3.5 17"/>',
  '<circle cx="7" cy="14.2" r="3"/><path d="M9.6 12.7C8.6 10 6.8 8.6 7.6 6 8.6 2.8 15 2.6 16 6.4 16.9 10 13 14 13.3 18 13.5 21 17.4 21.2 18.6 18.4"/>',
  '<path d="M2.5 5C4.5 4.6 5.3 6 5.3 7.8V18M5.3 8C5.8 5 9.8 4.6 9.8 8V18M9.8 8C10.3 5 14.3 4.6 14.3 8V16.5C14.3 19.3 16 21 18.8 21.5M14.3 10.3C15.6 7.6 19.8 8 19.8 11.6 19.8 16 15.4 18.6 12 20.6"/>',
  '<path d="M3 20.3H21M3 16.2H9.3C7 14.8 6.2 12.8 6.2 11a5.8 5.8 0 0 1 11.6 0c0 1.8-.8 3.8-3.1 5.2H21"/>',
  '<path d="M2.5 5C4.5 4.6 5.3 6 5.3 7.8V18M5.3 8C5.8 5 9.8 4.6 9.8 8V18M9.8 8C10.3 5 14.3 4.6 14.3 8V16.6C14.3 19.4 16.6 20.6 21 19M18.4 16.6L21.2 18.9 19.2 21.8"/>',
  '<path d="M4 20L20 4M11.5 4H20V12.5M6.3 11.6L12.4 17.7"/>',
  '<path d="M3 5C5.5 4.8 6.6 6.6 6.6 9.4V16M6.6 9.6C7.2 5.6 12.3 4.4 12.5 9V16.6C12.5 19.6 11 21 8.8 21.6"/><circle cx="16" cy="15.6" r="3.4"/>',
  '<path d="M2.8 10.2L6.4 6.7 9.9 10.2 13.5 6.7 17 10.2 21 6.7M2.8 17.3L6.4 13.8 9.9 17.3 13.5 13.8 17 17.3 21 13.8"/>',
  '<path d="M5 3.5C9.2 8 9.2 16 5 20.5M19 3.5C14.8 8 14.8 16 19 20.5M4 12H20"/>'
];
export const PLANETA = {
  sun: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  moon: '<path d="M15.5 3.6A9 9 0 1 0 20.6 16 7.6 7.6 0 0 1 15.5 3.6z"/>',
  mercury: '<circle cx="12" cy="10.2" r="4.3"/><path d="M7.5 2.4C8 5 9.8 5.9 12 5.9S16 5 16.5 2.4M12 14.5V21.6M8.6 18.2H15.4"/>',
  venus: '<circle cx="12" cy="8.3" r="5.2"/><path d="M12 13.5V21.6M8.2 17.8H15.8"/>',
  mars: '<circle cx="10" cy="14" r="5.6"/><path d="M14 10L20 4M14.6 4H20V9.4"/>',
  jupiter: '<path d="M5.6 6.6C7 3 13 3.4 12.5 8 12 12 8.4 14.8 5 15.6H19.2M15.6 4.4V21"/>',
  saturn: '<path d="M9.4 3V16M6.2 6.4H13.4M9.4 11.6C11.4 8.5 16.6 9 16.6 13 16.6 16 13.4 17 13.8 19.4 14.1 21.3 16.3 21.7 17.8 20"/>',
  uranus: '<path d="M5.6 3V13M18.4 3V13M5.6 8.2H18.4M12 3V16"/><circle cx="12" cy="18.6" r="2.6"/>',
  neptune: '<path d="M5 5V8C5 12 8 14 12 14S19 12 19 8V5M12 4V21.6M8.4 18H15.6M3.4 6.8L5 4.6 6.6 6.8M17.4 6.8L19 4.6 20.6 6.8M10.4 5.2L12 3 13.6 5.2"/>',
  pluto: '<circle cx="12" cy="6.2" r="3.2"/><path d="M5.8 5.4C5.8 10.6 8 13.2 12 13.2S18.2 10.6 18.2 5.4M12 13.2V21.6M8.4 17.6H15.6"/>',
  asc: '<path d="M12 21V3.5M6.5 9L12 3.5 17.5 9"/>'
};
export const ICONE = {
  pessoa: '<circle cx="12" cy="7.5" r="4"/><path d="M4 20.5C4 15.8 7.4 13.8 12 13.8S20 15.8 20 20.5z"/>',
  data: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10H21M8 2.5V7M16 2.5V7M7.5 14h.01M12 14h.01M16.5 14h.01M7.5 17.5h.01M12 17.5h.01"/>',
  hora: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12L15.5 14.5"/>',
  busca: '<circle cx="10.5" cy="10.5" r="7"/><path d="M15.8 15.8L21 21"/>',
  noite: '<path d="M13 4A8.6 8.6 0 1 0 19.6 16 7.6 7.6 0 0 1 13 4z"/><path d="M19 2.5Q19 6.5 23 6.5 19 6.5 19 10.5 19 6.5 15 6.5 19 6.5 19 2.5z" fill="currentColor" stroke-width=".8"/>',
  verificado: '<path d="M12.00 2.80A3 3 0 0 1 17.41 4.56A3 3 0 0 1 20.75 9.16A3 3 0 0 1 20.75 14.84A3 3 0 0 1 17.41 19.44A3 3 0 0 1 12.00 21.20A3 3 0 0 1 6.59 19.44A3 3 0 0 1 3.25 14.84A3 3 0 0 1 3.25 9.16A3 3 0 0 1 6.59 4.56A3 3 0 0 1 12.00 2.80z" fill="#eebb74" stroke="#ffe2a8" stroke-width=".8"/><path d="M7.8 12.2L10.800 15.200 16.400 9.200" stroke="#1a1046" stroke-width="2.200"/>',
  escudo: '<path d="M12 2.5L20.5 5.5V11.5C20.5 16.5 17 20 12 21.8 7 20 3.5 16.5 3.5 11.5V5.5z"/><path d="M8.4 12L11 14.6 15.6 9.6"/>',
  marcar: '<path d="M6 3.5H18V20.5L12 16 6 20.5z"/>',
  enviar: '<path d="M8 9.5H5V21H19V9.5H16M12 15V2.5M8 6.3L12 2.5 16 6.3"/>',
  fechar: '<path d="M5 5L19 19M19 5L5 19"/>',
  seta: '<path d="M3 12H21M15 6L21 12 15 18"/>',
  abrir: '<path d="M9 4.5L16.5 12 9 19.5"/>',
  amor: '<path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.6 4.8 4.8 0 0 1 21 8.8C21 15 12 20.5 12 20.5z"/>',
  fala: '<path d="M12 3.5C6.8 3.5 2.8 7 2.8 11.3S6.8 19 12 19C13.2 19 14.3 18.8 15.3 18.5L20 20.5 18.9 16.5C20.4 15.1 21.2 13.3 21.2 11.3 21.2 7 17.2 3.5 12 3.5zM8 11.4h.01M12 11.4h.01M16 11.4h.01"/>',
  baixar: '<path d="M12 3V15.5M7 10.8L12 15.5 17 10.8M4 20.5H20"/>',
  sol: '<circle cx="12" cy="12" r="5.4" fill="currentColor" fill-opacity=".25"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M12 1.5V4.500M12 19.500V22.500M1.500 12H4.500M19.500 12H22.500M4.600 4.600L6.700 6.700M17.300 17.300L19.400 19.400M19.400 4.600L17.300 6.700M6.700 17.300L4.600 19.400M8 2.300L9 5M15 19L16 21.700M2.300 8L5 9M19 15L21.700 16M16 2.300L15 5M9 19L8 21.700M21.700 8L19 9M5 15L2.300 16"/>',
  fogo: '<path d="M12 2.5C13 7 18.5 9 18.5 14.8A6.5 6.5 0 0 1 5.5 14.8C5.5 11.8 7.4 10.2 8 7.6 9.6 8.6 10.2 9.8 10.3 11.3 11.9 9.3 12.6 6 12 2.5zM12 21.3C9.9 21.3 9 19.6 9 18.2 9 16.2 11.4 15.4 12 13.4 13.8 15 15 16.4 15 18.2 15 19.8 14 21.3 12 21.3z"/>',
  terra: '<path d="M2 19.5L9 7 13 13.5 15.2 10.2 22 19.5zM6.6 11.3L9 13 11.2 10.6"/>',
  ar: '<path d="M2.5 9H14A3 3 0 1 0 11 6M2.5 13H19A3 3 0 1 1 16 16M2.5 17H10A2.3 2.3 0 1 1 7.8 19.3"/>',
  agua: '<path d="M12 2.8C15.5 7.5 18.5 11 18.5 15A6.5 6.5 0 0 1 5.5 15C5.5 11 8.5 7.5 12 2.8zM9 15.2A3.2 3.2 0 0 0 11.6 18.2"/>',
  voltar: '<path d="M15 4.500L7.500 12 15 19.500"/>',
  metas: '<path d="M3 20.500H21M5.500 20.500V13M10 20.500V9M14.500 20.500V12M19 20.500V4.500"/>',
  casa: '<path d="M3 11.500L12 4 21 11.500M5.500 9.800V20H18.500V9.800M10 20V14.500H14V20"/>',
  cadeado: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500A4 4 0 0 1 16 7.500V10.500M12 14.500V16.800"/>',
  cartao: '<rect x="2.500" y="5" width="19" height="14" rx="2.500"/><path d="M2.500 9.800H21.500M6 15H10"/>',
  copiar: '<rect x="8" y="8" width="12.500" height="12.500" rx="2.500"/><path d="M15.500 8V5.500A2 2 0 0 0 13.500 3.500H5.500A2 2 0 0 0 3.500 5.500V13.500A2 2 0 0 0 5.500 15.500H8"/>',
  encontro: '<path d="M11 20S3 15 3 9.300A4.300 4.300 0 0 1 11 7.200 4.300 4.300 0 0 1 19 9.300C19 15 11 20 11 20z"/><path d="M20 2.500Q20 5.500 23 5.500 20 5.500 20 8.500 20 5.500 17 5.500 20 5.500 20 2.500z" fill="currentColor" stroke-width=".6"/>',
  livro: '<path d="M12 6.500C10 4.800 7 4.200 3 4.500V18.500C7 18.200 10 18.800 12 20.500 14 18.800 17 18.200 21 18.500V4.500C17 4.200 14 4.800 12 6.500zM12 6.500V20.500"/>',
  carta: '<rect x="5.500" y="3" width="13" height="18" rx="2.200"/><path d="M12 8Q12 12 16 12 12 12 12 16 12 12 8 12 12 12 12 8z" fill="currentColor" stroke-width=".8"/>',
  // Marca do Pix, para mostrar a forma de pagamento.
  pix: '<g fill="currentColor" stroke="none"><path d="M5.283 18.360a3.505 3.505 0 0 0 2.493-1.032l3.600-3.600a.684.684 0 0 1 .946 0l3.613 3.613a3.504 3.504 0 0 0 2.493 1.032h.710l-4.560 4.560a3.647 3.647 0 0 1-5.156 0L4.850 18.360ZM18.428 5.627a3.505 3.505 0 0 0-2.493 1.032l-3.613 3.614a.670.670 0 0 1-.946 0l-3.600-3.600A3.505 3.505 0 0 0 5.283 5.640h-.434l4.573-4.572a3.646 3.646 0 0 1 5.156 0l4.559 4.559ZM1.068 9.422 3.790 6.699h1.492a2.483 2.483 0 0 1 1.744.722l3.600 3.600a1.730 1.730 0 0 0 2.443 0l3.614-3.613a2.482 2.482 0 0 1 1.744-.723h1.767l2.737 2.737a3.646 3.646 0 0 1 0 5.156l-2.736 2.736h-1.768a2.482 2.482 0 0 1-1.744-.722l-3.613-3.613a1.770 1.770 0 0 0-2.444 0l-3.600 3.600a2.483 2.483 0 0 1-1.744.722H3.791l-2.723-2.723a3.646 3.646 0 0 1 0-5.156"/></g>',
  cresce: '<path d="M12 21V11M12 13C12 8.5 8.5 6.5 4 6.5 4 11 7 13 12 13zM12 10C12 5.8 15 3.5 20 3.5 20 8 17 10.3 12 10z"/>'
};
// Na mesma ordem das abas: mapa, hoje, nós dois, calendário, lugares e carta (caixa de 48).
export const ABA = [
  '<path d="M6 16l11-5 14 6 11-5v26l-11 5-14-6-11 5zM17 11v26M31 24v19"/><path d="M33 4a8 8 0 0 0-8 8c0 6 8 13 8 13s8-7 8-13a8 8 0 0 0-8-8z" fill="#171046"/><circle cx="33" cy="12" r="2.6"/>',
  '<circle cx="24" cy="24" r="9"/><path d="M24 3v8M24 37v8M3 24h8M37 24h8M9 9l6 6M33 33l6 6M39 9l-6 6M15 33l-6 6"/>',
  '<circle cx="15" cy="13" r="7"/><circle cx="33" cy="13" r="7"/><path d="M4 38c0-9 5-14 11-14M44 38c0-9-5-14-11-14M24 43s-9-5-9-11a4.6 4.6 0 0 1 9-2 4.6 4.6 0 0 1 9 2c0 6-9 11-9 11z"/>',
  '<rect x="6" y="10" width="36" height="32" rx="4"/><path d="M6 20h36M15 5v9M33 5v9M14 28h2M23 28h2M32 28h2M14 35h2M23 35h2M32 35h2"/>',
  '<path d="M24 4a15 15 0 0 0-15 15c0 11 15 25 15 25s15-14 15-25A15 15 0 0 0 24 4z"/><circle cx="24" cy="19" r="6"/>',
  '<g transform="rotate(8 24 24)"><rect x="11" y="4" width="26" height="40" rx="4"/><path d="M24 11l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" transform="translate(6 3) scale(.75)"/><path d="M27 31a7 7 0 1 0 0 9 6 6 0 0 1 0-9z"/></g>'
];

// Um desenho solto: classe, caixa e conteúdo.
export const peca = (classe, caixa, conteudo, traco = 1.5) => {
  const el = h('span', {class: classe, 'aria-hidden': 'true'});
  el.innerHTML = `<svg viewBox="${caixa}" fill="none" stroke="currentColor" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round">${conteudo}</svg>`;
  return el;
};
export const icone = (nome, classe = '', traco) => peca('ic ' + classe, '0 0 24 24', ICONE[nome] || PLANETA[nome], traco);
export const signo = (i, classe = '', traco) => peca('ic ' + classe, '0 0 24 24', SIGNO[i], traco);
export const estrela = (x, y, r, cor = '#ffd68c') => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="${cor}" stroke="none"/>`;
// Linha fina com a estrela no meio.
export const fio = (classe = '') => peca('fio ' + classe, '0 0 470 30', `<path d="M4 15H190M280 15H466" stroke-width="1.2" opacity=".7"/><circle cx="198" cy="15" r="3" fill="currentColor" stroke="none"/><circle cx="272" cy="15" r="3" fill="currentColor" stroke="none"/>${estrela(235, 15, 15)}`, 2);
// Linha com volutas, a do topo do mapa.
export const voluta = () => peca('voluta', '0 0 360 40', `<path d="M2 26H112M358 26H248" stroke-width="1" opacity=".7"/><path d="M112 26C132 26 138 12 152 12 162 12 160 22 153 20M248 26C228 26 222 12 208 12 198 12 200 22 207 20M118 30C142 34 158 30 170 24M242 30C218 34 202 30 190 24" stroke-width="1.3"/>${estrela(180, 18, 17)}<circle cx="180" cy="18" r="9" stroke-width=".8" opacity=".6"/>`);
// O traço embaixo da palavra dourada.
export const traco = () => peca('traco', '0 0 240 20', `<path d="M3 17C50 6 110 3 236 5" stroke-width="1.4"/>${estrela(130, 7, 9)}`);
// Infinito pequeno que fecha a frase em destaque.
export const laco = () => peca('laco', '0 0 230 24', `<path d="M4 13C40 13 52 3 80 4 100 5 106 12 115 12S130 5 150 4C178 3 190 13 226 13M44 14C66 21 84 21 98 15M186 14C164 21 146 21 132 15" stroke-width="1"/>${estrela(115, 12, 10)}`);

// Disco do zodíaco com a lua crescente, do formulário.
export function disco() {
  const glifos = SIGNO.map((s, i) => { const a = i * Math.PI / 6, x = 200 + 104 * Math.cos(a), y = 200 + 104 * Math.sin(a); return `<g transform="translate(${(x - 10).toFixed(1)} ${(y - 10).toFixed(1)}) scale(.84)" stroke-width="1.5">${s}</g>`; }).join('');
  const raios = Array.from({length: 12}, (_, i) => { const a = (i + .5) * Math.PI / 6; return `M${(200 + 26 * Math.cos(a)).toFixed(1)} ${(200 + 26 * Math.sin(a)).toFixed(1)}L${(200 + 84 * Math.cos(a)).toFixed(1)} ${(200 + 84 * Math.sin(a)).toFixed(1)}`; }).join('');
  return peca('disco', '0 0 400 400', `<circle cx="200" cy="200" r="196" stroke-width="1" stroke-dasharray="1 7" opacity=".7"/><circle cx="200" cy="200" r="168" stroke-width="1" stroke-dasharray="2 5" opacity=".55"/>
    <circle cx="200" cy="200" r="126" fill="#0d0a3acc" stroke-width="1.6"/><circle cx="200" cy="200" r="84" stroke-width=".9"/><path d="${raios}" stroke-width=".8" opacity=".7"/>${glifos}
    <path d="M176 62A142 142 0 1 0 322 274 138 138 0 1 1 176 62z" fill="#e8b76a33" stroke-width="2"/>${estrela(200, 200, 34, '#ffe3b0')}<circle cx="200" cy="200" r="7" fill="#fff3da" stroke="none"/>${estrela(32, 160, 10)}${estrela(352, 74, 12)}${estrela(366, 300, 8)}${estrela(212, 8, 8)}`, 1.5);
}
// Roda apagada atrás do cartão.
export const rodaFundo = () => peca('roda-fundo', '0 0 400 400', `<circle cx="200" cy="200" r="196"/><circle cx="200" cy="200" r="188" stroke-width=".7"/><circle cx="200" cy="200" r="148"/><circle cx="200" cy="200" r="70" stroke-width=".7"/><path d="${Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6; return `M${(200 + 70 * Math.cos(a)).toFixed(1)} ${(200 + 70 * Math.sin(a)).toFixed(1)}L${(200 + 148 * Math.cos(a)).toFixed(1)} ${(200 + 148 * Math.sin(a)).toFixed(1)}`; }).join('')}" stroke-width=".7"/>${SIGNO.map((s, i) => { const a = (i + .5) * Math.PI / 6; return `<g transform="translate(${(188 + 168 * Math.cos(a)).toFixed(1)} ${(188 + 168 * Math.sin(a)).toFixed(1)})">${s}</g>`; }).join('')}`, 1.1);
// Constelação de enfeite: a mesma ideia, três desenhos.
const PONTOS = [[[10, 40], [60, 90], [120, 70], [170, 130], [150, 200]], [[20, 10], [50, 80], [110, 110], [100, 180], [160, 230]], [[10, 160], [70, 120], [120, 150], [180, 60], [190, 10]]];
export const constelacao = (i, classe) => peca('constelacao ' + classe, '0 0 200 240', `<path d="M${PONTOS[i].map(p => p.join(' ')).join('L')}" stroke-width="1" opacity=".55"/>${PONTOS[i].map(([x, y], k) => estrela(x, y, k % 2 ? 6 : 9)).join('')}`);
// O emblema da página: os signos dela em medalhões.
export function emblema(quais) {
  const med = (i, y, r) => `<circle cx="150" cy="${y}" r="${r}" fill="#0b0936aa" stroke-width="1.4"/><circle cx="150" cy="${y}" r="${r + 5}" stroke-width=".7" opacity=".6"/><g transform="translate(${150 - r * .62} ${y - r * .62}) scale(${(r * 1.24 / 24).toFixed(2)})" stroke-width="1.25">${SIGNO[i]}</g>`;
  return peca('emblema', '0 0 300 300', `<circle cx="150" cy="150" r="146" stroke-width=".8" opacity=".5"/><circle cx="144" cy="150" r="134" stroke-width="1.5"/><circle cx="144" cy="150" r="126" stroke-width=".8" stroke-dasharray="1 5"/><circle cx="160" cy="150" r="112" stroke-width=".7" opacity=".5"/>
    ${quais.length > 1 ? med(quais[0], 92, 46) + med(quais[1], 208, 46) : med(quais[0], 150, 66)}
    ${estrela(232, 150, 30)}<path d="M214 132L250 168M250 132L214 168" stroke-width=".9" opacity=".7"/><path d="M236 92a9 9 0 1 0 6 12 7.500 7.500 0 0 1-6-12zM236 196a9 9 0 1 0 6 12 7.500 7.500 0 0 1-6-12z" stroke-width="1.1"/>${estrela(144, 16, 11)}${estrela(10, 150, 9)}${estrela(144, 284, 10)}${estrela(74, 78, 5)}${estrela(66, 214, 6)}${estrela(250, 66, 6)}${estrela(262, 226, 5)}`, 1.4);
}
