import {json,requireMember,memberFor,sameOrigin,cookie} from '../_shared.js';
export async function onRequestPatch({request,env}) {
  if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  const auth=await requireMember(request,env); if(auth.error) return auth.error;
  const body=await request.json().catch(()=>null), name=String(body?.name||'').trim(), sign=String(body?.sign||'').trim();
  const signs=['Áries','Touro','Gêmeos','Câncer','Leão','Virgem','Libra','Escorpião','Sagitário','Capricórnio','Aquário','Peixes'];
  if(name.length<2||name.length>80||!signs.includes(sign)) return json({error:'Informe seu nome e signo.'},400);
  await env.DB.prepare('UPDATE members SET name=?,sign=? WHERE id=?').bind(name,sign,auth.member.id).run(); return json({ok:true});
}
export async function onRequestDelete({request,env}) {
  if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  const member=await memberFor(request,env); if(!member) return json({error:'Entre para continuar.'},401);
  const body=await request.json().catch(()=>null); if(body?.confirm!=='EXCLUIR') return json({error:'Confirme a exclusão.'},400);
  await env.DB.prepare('DELETE FROM members WHERE id=?').bind(member.id).run();
  return json({ok:true},200,{'Set-Cookie':cookie('',0)});
}
