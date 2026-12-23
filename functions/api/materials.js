import {json,requireMember} from '../_shared.js';
export async function onRequestGet({request,env}) {
  const name=new URL(request.url).searchParams.get('item')||'';
  const item=await env.DB.prepare('SELECT min_level,body FROM content_items WHERE key=?').bind(name).first();
  if(!item) return json({error:'Material não encontrado.'},404);
  const auth=await requireMember(request,env,item.min_level); if(auth.error)return auth.error;
  return json({item:JSON.parse(item.body)});
}
