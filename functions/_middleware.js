export async function onRequest(context) {
  const url=new URL(context.request.url), path=decodeURIComponent(url.pathname).toLowerCase();
  // Links curtos. O do grupo de teste vence junto com o convite (experiencia.js).
  const curto={'/minha-area':'/experiencia/?comprei','/convite-lua':'/experiencia/?teste=grupo-2a7d050b','/obrigado':'/experiencia/?obrigado'}[path.replace(/(.)\/$/,'$1')];
  if (curto) return new Response(null, {status:302,headers:{Location:curto+(url.search&&!curto.includes('?')?url.search:''),'Cache-Control':'no-store'}});
  // Link da resposta automática de cada signo: /dele/leao abre a entrada com o signo dele marcado.
  const dele=path.match(/^\/dele\/(aries|touro|gemeos|cancer|leao|virgem|libra|escorpiao|sagitario|capricornio|aquario|peixes)\/?$/);
  if (dele) return new Response(null, {status:302,headers:{Location:'/cartas/?dele='+dele[1]+(url.search?'&'+url.search.slice(1):''),'Cache-Control':'no-store'}});
  // A entrada é a página das cartas; a query segue junto para não perder a origem do anúncio.
  if (path==='/' || path==='/index.html') return new Response(null, {status:302,headers:{Location:'/cartas/'+url.search,'Cache-Control':'no-store'}});
  if (/(^|\/)\./.test(path) || /^\/(functions|migrations|tests|workers|rascunhos|dinheiro)(\/|$)/.test(path) || path==='/wrangler.toml') return new Response('Not found', {status:404,headers:{'Cache-Control':'no-store'}});
  return context.next();
}
