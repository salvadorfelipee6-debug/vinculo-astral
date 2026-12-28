// Gera as páginas dos 78 pares (combina/), o sitemap e o robots. Rodar da raiz do site:
//   node workers/gerar-pares.mjs
import {mkdirSync, writeFileSync} from 'node:fs';
import {porArea} from '../signos/areas.js';
import {combinar, SLUG} from '../signos/dados.js';
import {SIGN_NAMES} from '../membros/astro.js';

const SITE = 'https://vinculoastral.pages.dev';
const pagina = (rota, titulo, desc, corpo) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo} · Vínculo Astral</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${rota}">
<link rel="icon" href="/img/favicon.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,500&display=swap">
<link rel="stylesheet" href="/cartas/cartas.css">
<link rel="stylesheet" href="/combina/combina.css">
</head>
<body>
<header><a href="/combina/">Vínculo Astral</a></header>
<main>
${corpo}
</main>
<footer>Leitura simbólica, para refletir. Não prevê o que vai acontecer. <a href="/privacidade/">Privacidade</a></footer>
</body>
</html>
`;
const rotas = [];
for (let i = 0; i < 12; i++) for (let j = i; j < 12; j++) {
  const slug = `${SLUG[i]}-e-${SLUG[j]}`, rota = `/combina/${slug}/`, nomes = `${SIGN_NAMES[i]} e ${SIGN_NAMES[j]}`, c = combinar(i, j), [amor] = porArea(i, j);
  mkdirSync(`combina/${slug}`, {recursive: true});
  writeFileSync(`combina/${slug}/index.html`, pagina(rota, `${nomes} combinam?`, `${nomes} no amor: ${amor}`, `<p class="rotulo">${c.titulo}</p>
<h1>${nomes} combinam?</h1>
<p>${c.resumo}</p>
<section class="areas">
<div class="area"><h3>✦ No amor</h3><p>${amor}</p></div>
<div class="area"><h3>✦ O que puxa</h3><p>${c.puxa}</p></div>
<div class="area"><h3>✦ Onde pega</h3><p>${c.pega}</p></div>
<div class="area fechada"><h3>🔒 Trabalho, família e intimidade</h3><p>Como vocês funcionam no dia a dia, em casa e na química.</p></div>
</section>
<a class="principal" href="/combinar/">Ver a combinação pelas datas de vocês</a>
<a class="principal segundo" href="/cartas/?dele=${SLUG[j]}">Ele é de ${SIGN_NAMES[j]} e esfriou?</a>
<p class="suave">Signo não explica nem desculpa atitude de ninguém.</p>
<nav class="signos"><a href="/horoscopo/${SLUG[i]}">${SIGN_NAMES[i]} hoje</a>${i !== j ? `<a href="/horoscopo/${SLUG[j]}">${SIGN_NAMES[j]} hoje</a>` : ''}<a href="/combina/">Todos os pares</a></nav>`));
  rotas.push(rota);
}
writeFileSync('combina/index.html', pagina('/combina/', 'Combinação dos signos: os 78 pares', 'Veja se os signos de vocês combinam: os 78 pares no amor.', `<h1>Os signos de vocês combinam?</h1>
${SIGN_NAMES.map((n, i) => `<h2>${n}</h2><nav class="signos">${SIGN_NAMES.map((m, j) => `<a href="/combina/${SLUG[Math.min(i, j)]}-e-${SLUG[Math.max(i, j)]}/">${n} e ${m}</a>`).join('')}</nav>`).join('\n')}`));
writeFileSync('combina/combina.css', `header a,footer a{color:inherit;text-decoration:none}footer a{text-decoration:underline}
main a.principal{display:block;text-decoration:none;color:#241a3d;background:var(--ouro);text-align:center;font-weight:700}main a.principal.segundo{background:#ffffff12;color:var(--lua)}
.signos{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:16px}.signos a{font-size:13px;color:var(--lua);text-decoration:none;padding:7px 11px;border-radius:99px;border:1px solid #ffffff2e}
`);
const fixas = ['/cartas/', '/mapa/', '/hoje/', '/combinar/', '/calendario/', '/lugares/', '/carta-do-dia/', '/calculadoras/', '/signos/', '/combina/', ...SLUG.map(s => `/horoscopo/${s}`)];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...fixas, ...rotas].map(r => `<url><loc>${SITE}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nDisallow: /experiencia/\nDisallow: /membros/\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${rotas.length} pares`);
