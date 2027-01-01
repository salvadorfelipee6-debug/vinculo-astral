// A janela de mandar: mostra a mensagem antes e deixa escolher. O painel do Windows lista contatos e aplicativos
// que não têm nada a ver com isso, por isso ele não é mais aberto direto.
import {h} from '../experiencia/base.js';
import {icone} from './icones.js';

export const celular = () => !!navigator.share && matchMedia('(pointer:coarse)').matches;
export function janelaMandar({titulo, explica, texto, url}) {
  const inteiro = `${texto} ${url}`, caixa = h('dialog', {class: 'janela', 'aria-label': titulo}), mensagem = h('textarea', {readonly: true, rows: 5, 'aria-label': 'A mensagem'});
  mensagem.value = inteiro;
  const copiar = h('button', {type: 'button', class: 'secundario', onclick: async () => {
    const diz = t => copiar.replaceChildren(icone('copiar'), t);
    try { await navigator.clipboard.writeText(inteiro); diz('Copiado. É só colar'); } catch { mensagem.select(); diz('Segure no texto acima e copie'); }
  }}, icone('copiar'), 'Copiar a mensagem');
  caixa.append(h('button', {type: 'button', class: 'redondo', 'aria-label': 'Fechar', onclick: () => caixa.close()}, icone('fechar')), h('h2', null, titulo), explica ? h('p', null, explica) : '', mensagem,
    h('a', {class: 'principal', href: `https://wa.me/?text=${encodeURIComponent(inteiro)}`, target: '_blank', rel: 'noopener'}, icone('fala'), 'Mandar pelo WhatsApp'), copiar,
    celular() ? h('button', {type: 'button', class: 'secundario', onclick: () => navigator.share({text: texto, url}).catch(() => {})}, icone('enviar'), 'Outro aplicativo') : '');
  caixa.addEventListener('click', e => { if (e.target === caixa) caixa.close(); });
  caixa.addEventListener('close', () => caixa.remove());
  document.body.append(caixa); caixa.showModal();
}
