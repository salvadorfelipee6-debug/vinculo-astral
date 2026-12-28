// Horóscopo do dia de cada signo, pronto no servidor para o buscador ler.
import {dia, ROTULO} from '../../experiencia/ceu.js';
import {SIGN_NAMES} from '../../membros/astro.js';
import {SLUG} from '../../signos/dados.js';

export function onRequestGet({params}) {
  const i = SLUG.indexOf(String(params.signo).toLowerCase());
  if (i < 0) return new Response('Not found', {status: 404});
  const hoje = new Date(new Date().toLocaleDateString('en-CA', {timeZone: 'America/Sao_Paulo'}) + 'T12:00:00');
  const d = dia(hoje, i), nome = SIGN_NAMES[i], data = hoje.toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Horóscopo de ${nome} hoje, ${data} · Vínculo Astral</title><meta name="description" content="${nome} hoje: ${d.titulo}. ${d.texto}">
<link rel="canonical" href="https://vinculoastral.pages.dev/horoscopo/${SLUG[i]}"><link rel="icon" href="/img/favicon.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,500&display=swap">
<link rel="stylesheet" href="/cartas/cartas.css"><link rel="stylesheet" href="/combina/combina.css"></head><body>
<header><a href="/combina/">Vínculo Astral</a></header><main><p class="rotulo">${data}</p><h1>Horóscopo de ${nome} hoje</h1>
<h2>${d.titulo}</h2><p>${d.texto}</p><p><b>Para hoje:</b> ${d.fazer}</p><p class="suave">${d.fase.name}, Lua em ${d.lua}. Clima: ${ROTULO[d.tipo]}.</p>
<a class="principal" href="/hoje/">Ver o meu dia, pelo meu mapa</a>
<nav class="signos">${SLUG.map((s, k) => `<a href="/horoscopo/${s}">${SIGN_NAMES[k]}</a>`).join('')}</nav></main>
<footer>Leitura simbólica, para refletir. Não prevê o que vai acontecer. <a href="/privacidade/">Privacidade</a></footer></body></html>`;
  return new Response(html, {headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=900'}});
}
