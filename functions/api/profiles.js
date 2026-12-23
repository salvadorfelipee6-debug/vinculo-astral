import {json,requireMember,sameOrigin,now} from '../_shared.js';
export async function onRequestGet({request,env}) { const a=await requireMember(request,env); if(a.error)return a.error; const rows=await env.DB.prepare('SELECT id,name,relationship,birth_date,birth_time,birth_city FROM profiles WHERE member_id=? ORDER BY updated_at DESC').bind(a.member.id).all(); return json({items:rows.results}); }
export async function onRequestPost({request,env}) { if(!sameOrigin(request))return json({error:'Requisição inválida.'},403); const a=await requireMember(request,env); if(a.error)return a.error; const b=await request.json().catch(()=>null), name=String(b?.name||'').trim(), rel=String(b?.relationship||'').trim(), date=String(b?.birth_date||'').trim(),time=String(b?.birth_time||'').trim(),city=String(b?.birth_city||'').trim(); const validDate=!date||(/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date); if(name.length<2||name.length>80||!['par','amigo'].includes(rel)||!validDate||(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))||city.length>120)return json({error:'Confira os dados do perfil.'},400); await env.DB.prepare('INSERT INTO profiles(id,member_id,name,relationship,birth_date,birth_time,birth_city,updated_at) VALUES(?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),a.member.id,name,rel,date||null,time||null,city||null,now()).run(); return json({ok:true},201); }
export async function onRequestDelete({request,env}) {
  if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  const a=await requireMember(request,env); if(a.error) return a.error;
  const body=await request.json().catch(()=>null), id=String(body?.id||'');
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return json({error:'Pessoa inválida.'},400);
  const result=await env.DB.prepare('DELETE FROM profiles WHERE id=? AND member_id=?').bind(id,a.member.id).run();
  if(!result.meta.changes) return json({error:'Pessoa não encontrada.'},404);
  return json({ok:true});
}
