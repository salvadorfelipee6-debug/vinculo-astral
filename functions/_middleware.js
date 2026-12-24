export async function onRequest(context) {
  const path=decodeURIComponent(new URL(context.request.url).pathname).toLowerCase();
  if (/(^|\/)\./.test(path) || /^\/(functions|migrations|tests|workers|rascunhos)(\/|$)/.test(path) || path==='/wrangler.toml') return new Response('Not found', {status:404,headers:{'Cache-Control':'no-store'}});
  return context.next();
}
