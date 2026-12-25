import {json,now,hash,randomToken,sameOrigin,memberFor,entitlement,cookie,allow} from '../_shared.js';
export async function onRequestGet({request,env}) { const member=await memberFor(request,env); if(!member) return json({error:'Entre para continuar.'},401); const access=await entitlement(env,member); return json({member:{name:member.name,sign:member.sign},access}); }
export async function onRequestPost({request,env}) {
  if (!env.DB || !sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  if(!await allow(env.DB,'consume:'+(request.headers.get('CF-Connecting-IP')||'local'),30,900)) return json({error:'Aguarde antes de tentar novamente.'},429);
  const body=await request.json().catch(()=>null), token=String(body?.token||'');
  if (!/^[a-f0-9]{64}$/.test(token)) return json({error:'Link inválido ou expirado.'},401);
  const t=now(); const link=await env.DB.prepare('UPDATE login_links SET used_at=? WHERE token_hash=? AND used_at IS NULL AND expires_at>? RETURNING member_id').bind(t,await hash(token),t).first();
  if(!link) return json({error:'Link inválido ou expirado.'},401);
  const session=randomToken(); await env.DB.prepare('INSERT INTO sessions(token_hash,member_id,expires_at,created_at) VALUES(?,?,?,?)').bind(await hash(session),link.member_id,t+2592000,t).run();
  return json({ok:true},200,{'Set-Cookie':cookie(session,2592000)});
}
export async function onRequestDelete({request,env}) { if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403); const token=request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-va_session=([a-f0-9]{64})(?:;|$)/)?.[1]; if(token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await hash(token)).run(); return json({ok:true},200,{'Set-Cookie':cookie('',0)}); }
