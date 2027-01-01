// O que as páginas novas dividem: criar elementos, saber o plano dela e o céu de fundo.
export function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : k === 'class' ? v && (el.className = v) : v === false || v == null ? 0 : el.setAttribute(k, v === true ? '' : v);
  el.append(...filhos.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false).map(f => f.nodeType ? f : document.createTextNode(f)));
  return el;
}
// Data digitada à mão (dd/mm/aaaa): o calendário do celular é lento para chegar no ano de nascimento.
export const brDe = iso => iso ? iso.split('-').reverse().join('/') : '';
export function isoDe(br) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((br || '').trim());
  if (!m) return '';
  const [, d, mes, a] = m, iso = `${a}-${mes}-${d}`, data = new Date(iso + 'T12:00:00Z');
  return !isNaN(data) && data.toISOString().slice(0, 10) === iso && iso >= '1920-01-01' && data <= Date.now() + 43200000 ? iso : '';
}
export function campoData(iso, attrs = {}) {
  const el = h('input', {type: 'text', inputmode: 'numeric', maxlength: 10, placeholder: 'dd/mm/aaaa', autocomplete: 'off', 'aria-label': 'Data de nascimento', ...attrs});
  el.value = brDe(iso);
  const conferir = () => el.setCustomValidity(!el.value || isoDe(el.value) ? '' : 'Escreva dia, mês e ano, como 05/09/1994.');
  el.addEventListener('input', e => {
    const n = el.value.replace(/\D/g, '').slice(0, 8);
    // Ao apagar, não recoloca a barra, senão ela nunca some.
    if (!e.inputType?.startsWith('delete')) el.value = [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/');
    conferir();
  });
  conferir();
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
  // Quem entrou pelo link do grupo de teste (e o teste local) vê como quem comprou a trilha.
  const e = estado();
  if (!plano && ((e.convite && Date.now() < Date.parse('2027-01-15T23:59:59-03:00')) || (e.pagoTeste && ['localhost', '127.0.0.1'].includes(location.hostname)))) plano = 1;
  const ver = e.ver;
  return ver != null ? Math.min(plano, ver) : plano;
}
// Céu de fundo: estrelas que piscam e, de vez em quando, uma cadente (ideia do Meteors, do Magic UI).
export function ceuDeFundo() {
  const fundo = document.getElementById('ceu-fundo');
  const ponto = (tag, estilo) => { fundo.appendChild(document.createElement(tag)).style.cssText = estilo; };
  for (let i = 0; i < 70; i++) ponto('i', `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${1 + Math.random() * 2}px;animation-delay:-${Math.random() * 6}s;animation-duration:${3 + Math.random() * 4}s`);
  for (let i = 0; i < 4; i++) ponto('b', `left:${25 + Math.random() * 75}%;top:${Math.random() * 40}%;animation-delay:${i * 3.5 + Math.random() * 2}s`);
}
// Plano anual, lido no checkout da Kiwify em 01/01/2027. O parcelado tem acréscimo dela. Mudou lá, mude aqui: o site todo usa esta linha.
export const ANUAL = {parcelas: '3x\u00a0de\u00a0R$\u00a042,40', total: 'R$\u00a0127,20', avista: 'R$\u00a0118,80'};
