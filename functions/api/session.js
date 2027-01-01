import {json,now,hash,randomToken,sameOrigin,memberFor,entitlement,cookie,allow,chaveCodigo} from '../_shared.js';
export async function onRequestGet({request,env}) { const member=await memberFor(request,env); if(!member) return json({error:'Entre para continuar.'},401); const access=await entitlement(env,member); return json({member:{name:member.name,sign:member.sign},access}); }
export async function onRequestPost({request,env}) {
  if (!env.DB || !sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  if(!await allow(env.DB,'consume:'+(request.headers.get('CF-Connecting-IP')||'local'),30,900)) return json({error:'Aguarde antes de tentar novamente.'},429);
  const body=await request.json().catch(()=>null), token=String(body?.token||''), porCodigo=body?.code!==undefined;
  const recusa=()=>json({error:porCodigo?'Código errado ou vencido.':'Link inválido ou expirado.'},401);
  let chave;
  if (porCodigo) {
    const email=String(body.email||'').trim().toLowerCase(), codigo=String(body.code).replace(/\D/g,'');
    if (!email || email.length>254 || codigo.length!==6) return recusa();
    // Poucas tentativas por e-mail, exista ele ou não: são só um milhão de códigos.
    if (!await allow(env.DB,'codigo:'+email,5,600) || !await allow(env.DB,'codigo-dia:'+email,20,86400)) return json({error:'Muitas tentativas. Espere 10 minutos e peça um código novo.'},429);
    const member=await env.DB.prepare('SELECT id FROM members WHERE email=?').bind(email).first();
    if (!member) return recusa();
    chave=await chaveCodigo(member.id,codigo);
  } else {
    if (!/^[a-f0-9]{64}$/.test(token)) return recusa();
    chave=await hash(token);
  }
  const t=now(); const link=await env.DB.prepare('UPDATE login_links SET used_at=? WHERE token_hash=? AND used_at IS NULL AND expires_at>? RETURNING member_id').bind(t,chave,t).first();
  if(!link) return recusa();
  const session=randomToken(); await env.DB.prepare('INSERT INTO sessions(token_hash,member_id,expires_at,created_at) VALUES(?,?,?,?)').bind(await hash(session),link.member_id,t+2592000,t).run();
  return json({ok:true},200,{'Set-Cookie':cookie(session,2592000)});
}
export async function onRequestDelete({request,env}) { if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403); const token=request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-va_session=([a-f0-9]{64})(?:;|$)/)?.[1]; if(token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await hash(token)).run(); return json({ok:true},200,{'Set-Cookie':cookie('',0)}); }
