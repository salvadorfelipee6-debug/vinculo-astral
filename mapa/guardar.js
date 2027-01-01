// A imagem do mapa e o envio para uma amiga. Nem a imagem nem o texto levam data, hora ou cidade.
import {SIGN_NAMES} from '../membros/astro.js';
import {roda} from './roda.js';
import {estrela} from '../astro/icones.js';
import {janelaMandar, celular} from '../astro/mandar.js';

const LINK = 'https://vinculoastral.pages.dev/mapa/';
const carregar = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
const comoDado = async url => { const b = await (await fetch(url)).blob(); return new Promise(ok => { const l = new FileReader(); l.onload = () => ok(l.result); l.readAsDataURL(b); }); };
const resumo = ({m, duvida}) => [['Sol', !duvida('sun') && SIGN_NAMES[m.sun.idx]], ['Lua', !duvida('moon') && SIGN_NAMES[m.moon.idx]], ['Ascendente', m.asc && SIGN_NAMES[m.asc.idx]]].filter(x => x[1]);

async function montar(dados) {
  const {s, m, lista} = dados, L = 1080, A = 1920, tela = document.createElement('canvas'), c = tela.getContext('2d');
  tela.width = L; tela.height = A;
  await document.fonts?.ready;
  const fundo = await carregar('../astro/ceu.webp'), alto = L * fundo.height / fundo.width; c.fillStyle = '#04041f'; c.fillRect(0, 0, L, A); c.drawImage(fundo, 0, (A - alto) / 2, L, alto);
  // O centro da roda vai embutido: imagem solta dentro de SVG não carrega em foto.
  const svg = roda(m, lista, await comoDado('../astro/nebulosa.webp')).replace('<svg ', '<svg width="1000" height="1004" ');
  c.drawImage(await carregar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)), 40, 430, 1000, 1004);
  c.drawImage(await carregar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="50" viewBox="0 0 500 50">${estrela(250, 25, 24)}<path d="M10 25H210M290 25H490" stroke="#ecbb6c" stroke-width="1.5"/></svg>`)), 290, 120);
  c.textAlign = 'center';
  const escreve = (t, y, fonte, cor) => { c.font = fonte; c.fillStyle = cor; c.fillText(t, L / 2, y, L - 120); };
  if (s.nome) { escreve(`${s.nome},`, 265, 'italic 400 104px Newsreader, Georgia, serif', '#f3c985'); escreve('esse é o seu céu', 352, '400 68px Newsreader, Georgia, serif', '#f6ddb6'); }
  else escreve('Esse é o meu céu', 300, '400 88px Newsreader, Georgia, serif', '#f3c985');
  const itens = resumo(dados), vao = L / (itens.length + .6);
  itens.forEach(([nome, qual], i) => { const x = L / 2 + (i - (itens.length - 1) / 2) * vao; c.font = '400 34px Commissioner, sans-serif'; c.fillStyle = '#b9a8e6'; c.fillText(nome, x, 1560); c.font = '400 58px Newsreader, Georgia, serif'; c.fillStyle = '#f3c985'; c.fillText(qual, x, 1628, vao - 20); });
  escreve('Faça o seu de graça', 1765, '400 36px Commissioner, sans-serif', '#ece5fb'); escreve('vinculoastral.pages.dev/mapa', 1818, '500 38px Commissioner, sans-serif', '#ffdb98');
  return new Promise(ok => tela.toBlob(ok, 'image/png'));
}
// O endereço da imagem pronta, ou nada se o navegador não conseguir montar.
export async function imagem(dados) { try { return URL.createObjectURL(await montar(dados)); } catch { return ''; } }
// Devolve o que contar para ela, ou nada quando a própria tela do celular já mostrou.
export async function enviar(dados) {
  const lista = resumo(dados), minhas = lista.map(([nome, qual]) => `${nome} em ${qual}`).join(', ').replace(/, ([^,]*)$/, ' e $1');
  const texto = `${minhas ? `Fiz o meu mapa astral: ${minhas}. ` : ''}Faça o seu de graça:`;
  if (!celular()) { janelaMandar({titulo: 'Mandar para uma amiga', explica: 'Vai só o seu Sol, a sua Lua e o seu ascendente. A data não vai junto.', texto, url: LINK}); return ''; }
  if (navigator.share) {
    try {
      let arquivos; try { const f = new File([await montar(dados)], 'meu-mapa-astral.png', {type: 'image/png'}); if (navigator.canShare?.({files: [f]})) arquivos = [f]; } catch {}
      await navigator.share(arquivos ? {text: `${texto} ${LINK}`, files: arquivos} : {title: 'Meu mapa astral', text: texto, url: LINK});
      return '';
    } catch (e) { if (e.name === 'AbortError') return ''; }
  }
  try { await navigator.clipboard.writeText(`${texto} ${LINK}`); return 'Texto copiado. É só colar na conversa.'; } catch { return 'Não consegui abrir o envio neste navegador.'; }
}
