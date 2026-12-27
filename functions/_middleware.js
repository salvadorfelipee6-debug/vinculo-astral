export async function onRequest(context) {
  const url=new URL(context.request.url), path=decodeURIComponent(url.pathname).toLowerCase();
  // A entrada é a página das cartas; a query segue junto para não perder a origem do anúncio.
  if (path==='/' || path==='/index.html') return new Response(null, {status:302,headers:{Location:'/cartas/'+url.search,'Cache-Control':'no-store'}});
  if (/(^|\/)\./.test(path) || /^\/(functions|migrations|tests|workers|rascunhos|dinheiro)(\/|$)/.test(path) || path==='/wrangler.toml') return new Response('Not found', {status:404,headers:{'Cache-Control':'no-store'}});
  return context.next();
}
