import {json, now, sameOrigin, allow, novoAcesso} from '../_shared.js';
import {emailLigado, enviarEmail} from '../_email.js';
const generic = 'Se houver acesso para esse e-mail, enviaremos um link.';
export async function onRequestPost(context) {
  const {request,env}=context;
  if (!env.DB || !sameOrigin(request)) return json({error:'Serviço indisponível.'},403);
  const body=await request.json().catch(()=>null); const email=String(body?.email||'').trim().toLowerCase();
  const valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length<=254;
  const ip=request.headers.get('CF-Connecting-IP')||'local';
  const ipAllowed=await allow(env.DB,'ip:'+ip,30,900);
  const emailAllowed=await allow(env.DB,'email:'+(valid?email:'invalid'),4,900);
  if(valid && ipAllowed && emailAllowed) context.waitUntil(sendLogin(request,env,email));
  return json({message:generic});
}
async function sendLogin(request,env,email) {
  let member=await env.DB.prepare('SELECT id,email FROM members WHERE email=?').bind(email).first();
  // A administradora e o endereço do relatório entram sem compra.
  if (!member && [env.ADMIN_EMAIL, env.RELATORIO_EMAIL].some(x => x && email===x.trim().toLowerCase())) {
    await env.DB.prepare('INSERT OR IGNORE INTO members(id,email,name,created_at) VALUES(?,?,?,?)').bind(crypto.randomUUID(),email,'',now()).run();
    member=await env.DB.prepare('SELECT id,email FROM members WHERE email=?').bind(email).first();
  }
  if (member) {
    const {token, codigo}=await novoAcesso(env.DB,member.id,600,true);
    const local=env.LOCAL_EMAIL_PREVIEW==='1' && ['localhost','127.0.0.1','::1'].includes(new URL(request.url).hostname);
    let origin; try { origin=local?new URL(request.url).origin:new URL(env.APP_ORIGIN).origin; if(!local && new URL(origin).protocol!=='https:') return; } catch { return; }
    // Todos entram na mesma área; o conteúdo extra do anual é aberto por dentro dela.
    const link=new URL('/experiencia/',origin); link.hash='acesso='+token;
    if (local) console.log('LINK DE ACESSO LOCAL:',link.toString(),'CÓDIGO:',codigo);
    else if (emailLigado(env)) await enviarEmail(env, {para: email, assunto: `${codigo} é o seu código do Vínculo Astral`, texto: `Seu código: ${codigo}\n\nDigite na tela onde você pediu. Ele vale por 10 minutos.\n\nSe preferir, toque no link (também vale 10 minutos e funciona uma vez):\n${link.toString()}\n\nSe não foi você, ignore esta mensagem.`});
  }
}
