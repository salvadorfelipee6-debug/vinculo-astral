import {json, now, randomToken, hash, sameOrigin, allow, entitlement} from '../_shared.js';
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
  if (!member && env.ADMIN_EMAIL && email===env.ADMIN_EMAIL.trim().toLowerCase()) {
    await env.DB.prepare('INSERT OR IGNORE INTO members(id,email,name,created_at) VALUES(?,?,?,?)').bind(crypto.randomUUID(),email,'Administrador',now()).run();
    member=await env.DB.prepare('SELECT id,email FROM members WHERE email=?').bind(email).first();
  }
  if (member) {
    const token=randomToken(), t=now();
    await env.DB.prepare('INSERT INTO login_links(token_hash,member_id,expires_at,created_at) VALUES(?,?,?,?)').bind(await hash(token),member.id,t+600,t).run();
    const local=env.LOCAL_EMAIL_PREVIEW==='1' && ['localhost','127.0.0.1','::1'].includes(new URL(request.url).hostname);
    let origin; try { origin=local?new URL(request.url).origin:new URL(env.APP_ORIGIN).origin; if(!local && new URL(origin).protocol!=='https:') return; } catch { return; }
    // Quem comprou só a trilha vai direto para ela; o clube segue para a área de membros.
    const destino=(await entitlement(env,member)).plan==='entrada'?'/experiencia/':'/membros/';
    const link=new URL(destino,origin); link.hash='acesso='+token;
    if (local) console.log('LINK DE ACESSO LOCAL:',link.toString());
    else if (env.RESEND_API_KEY && env.EMAIL_FROM) {
      try { const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:env.EMAIL_FROM,to:[email],subject:'Seu acesso ao Vínculo Astral',text:`Seu link de acesso, válido por 10 minutos e para um único uso:\n\n${link.toString()}\n\nSe não solicitou, ignore esta mensagem.`})}); if(!r.ok) console.error('Falha no serviço de e-mail:',r.status); } catch { console.error('Falha na conexão com o serviço de e-mail.'); }
    }
  }
}
