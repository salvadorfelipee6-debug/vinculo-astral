// O que as páginas novas dividem: criar elementos, saber o plano dela e o céu de fundo.
export function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : k === 'class' ? v && (el.className = v) : v === false || v == null ? 0 : el.setAttribute(k, v === true ? '' : v);
  el.append(...filhos.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false).map(f => f.nodeType ? f : document.createTextNode(f)));
  return el;
}
export const CHAVE = 'va-experiencia';
export const estado = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch { return {}; } };
export const guardar = dados => localStorage.setItem(CHAVE, JSON.stringify(Object.assign(estado(), dados)));
// 0 de graça, 1 trilha, 2 anual. "ver" só tira acesso (mostra como outro plano).
export async function planoAtual() {
  let plano = 0;
  try {
    const r = await fetch('/api/session');
    if (r.ok) { const {access} = await r.json(); if (access?.level >= 1) plano = ['clube', 'admin'].includes(access.plan) ? 2 : 1; }
  } catch {}
  const ver = estado().ver;
  return ver != null ? Math.min(plano, ver) : plano;
}
// Céu de fundo: estrelas que piscam e, de vez em quando, uma cadente (ideia do Meteors, do Magic UI).
export function ceuDeFundo() {
  const fundo = document.getElementById('ceu-fundo');
  const ponto = (tag, estilo) => { fundo.appendChild(document.createElement(tag)).style.cssText = estilo; };
  for (let i = 0; i < 70; i++) ponto('i', `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${1 + Math.random() * 2}px;animation-delay:-${Math.random() * 6}s;animation-duration:${3 + Math.random() * 4}s`);
  for (let i = 0; i < 4; i++) ponto('b', `left:${25 + Math.random() * 75}%;top:${Math.random() * 40}%;animation-delay:${i * 3.5 + Math.random() * 2}s`);
}
