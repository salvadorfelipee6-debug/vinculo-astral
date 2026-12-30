// De onde a visita veio (anúncio ou link): fica no aparelho e segue junto até o pagamento.
const CHAVE = 'va-origem', CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'sck'];
const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch { return {}; } };
const q = new URLSearchParams(location.search);
const novos = Object.fromEntries(CAMPOS.filter(k => q.get(k)).map(k => [k, q.get(k).slice(0, 80)]));
if (Object.keys(novos).length) localStorage.setItem(CHAVE, JSON.stringify(novos));

export function comOrigem(url) {
  const u = new URL(url);
  for (const [k, v] of Object.entries(ler())) u.searchParams.set(k, v);
  return u.href;
}
export const rotuloOrigem = () => { const o = ler(); return [o.utm_source || o.src, o.utm_campaign, o.utm_content].filter(Boolean).join('/'); };

// Links de pagamento escritos direto na página (a de vendas).
for (const a of document.querySelectorAll('a[href^="https://pay.kiwify.com.br/"]')) a.href = comOrigem(a.href);
