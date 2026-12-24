import {json,requireMember,sameOrigin,now,hash} from '../_shared.js';
// Só aceita endereços dos serviços de push dos navegadores, para o envio não virar chamada a qualquer URL.
export function validEndpoint(value) {
  try { const u=new URL(value); return u.protocol==='https:' && !u.port && /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/.test(u.hostname); } catch { return false; }
}
export async function onRequestGet({request,env}) {
  const a=await requireMember(request,env); if(a.error)return a.error;
  const row=await env.DB.prepare('SELECT preferred_time FROM push_subscriptions WHERE member_id=? AND enabled=1 LIMIT 1').bind(a.member.id).first();
  return json({publicKey:env.VAPID_PUBLIC_KEY||null,hour:row?row.preferred_time:null});
}
export async function onRequestPut({request,env}) {
  if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  const a=await requireMember(request,env); if(a.error)return a.error;
  const b=await request.json().catch(()=>null), endpoint=String(b?.endpoint||''), hour=String(b?.hour||'');
  if(!/^([01]\d|2[0-3])$/.test(hour)||endpoint.length>1000||!validEndpoint(endpoint)) return json({error:'Não foi possível ativar o aviso neste navegador.'},400);
  await env.DB.prepare('INSERT INTO push_subscriptions(id,member_id,subscription,preferred_time,enabled,updated_at) VALUES(?,?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET member_id=excluded.member_id,preferred_time=excluded.preferred_time,enabled=1,updated_at=excluded.updated_at').bind(await hash(endpoint),a.member.id,endpoint,hour,now()).run();
  return json({ok:true});
}
export async function onRequestDelete({request,env}) {
  if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  const a=await requireMember(request,env); if(a.error)return a.error;
  await env.DB.prepare('DELETE FROM push_subscriptions WHERE member_id=?').bind(a.member.id).run();
  return json({ok:true});
}
