import {json,requireMember,sameOrigin,now} from '../_shared.js';
// Passos da trilha: "s<semana>-<passo>". A semana precisa estar liberada.
const valid=/^s([1-4])-[1-3]$/;
export async function onRequestGet({request,env}) { const a=await requireMember(request,env); if(a.error)return a.error; const rows=await env.DB.prepare('SELECT item FROM progress WHERE member_id=?').bind(a.member.id).all(); return json({items:rows.results.map(r=>r.item)}); }
export async function onRequestPut({request,env}) {
  if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  const b=await request.json().catch(()=>null), item=String(b?.item||''), match=item.match(valid);
  if(!match) return json({error:'Passo inválido.'},400);
  const a=await requireMember(request,env,Number(match[1])); if(a.error)return a.error;
  if(b.done===false) await env.DB.prepare('DELETE FROM progress WHERE member_id=? AND item=?').bind(a.member.id,item).run();
  else await env.DB.prepare('INSERT OR IGNORE INTO progress(member_id,item,completed_at) VALUES(?,?,?)').bind(a.member.id,item,now()).run();
  return json({ok:true});
}
