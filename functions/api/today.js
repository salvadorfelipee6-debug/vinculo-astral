import {json,requireMember} from '../_shared.js';
export async function onRequestGet({request,env}) {
  const a=await requireMember(request,env); if(a.error)return a.error;
  const entry=await env.DB.prepare("SELECT body FROM content_items WHERE key='compatibilidade'").first();
  const signs=entry?JSON.parse(entry.body):[], sign=signs.find(s=>s.name===a.member.sign);
  const n=Math.floor(Date.now()/86400000); const choices=sign?[sign.love_essence,sign.how_to_conquer,sign.living_guide]:[];
  const age=(((Date.now()-Date.UTC(2000,0,6,18,14))/86400000)%29.530588+29.530588)%29.530588;
  const phase=age<1.85||age>=27.68?'Lua nova':age<5.54?'Lua crescente':age<9.23?'Quarto crescente':age<12.92?'Lua gibosa crescente':age<16.61?'Lua cheia':age<20.30?'Lua gibosa minguante':age<23.99?'Quarto minguante':'Lua minguante';
  const steps=['Clareza e autoconhecimento','Apego e pós-término','Tarô, Lua e sonhos','Almanaque e diário lunar'];
  return json({name:a.member.name,sign:a.member.sign,week:a.access.level,plan:a.access.plan,phase,phaseApproximate:true,reading:choices.length?choices[n%choices.length]:null,step:steps[a.access.level-1]});
}
