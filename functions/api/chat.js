import {json,requireMember,sameOrigin} from '../_shared.js';
export async function onRequestPost({request,env}) {
  if(!sameOrigin(request)) return json({error:'Requisição inválida.'},403);
  const auth=await requireMember(request,env,4); if(auth.error) return auth.error;
  if(!env.GEMINI_API_KEY || !env.GEMINI_MODEL) return json({error:'Consultor ainda não configurado.'},503);
  const body=await request.json().catch(()=>null), message=String(body?.message||'').trim();
  if(!message || message.length>1200) return json({error:'Escreva uma pergunta de até 1.200 caracteres.'},400);
  const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const quota=await env.DB.prepare('INSERT INTO chat_quota(member_id,day,used) VALUES(?,?,1) ON CONFLICT(member_id,day) DO UPDATE SET used=used+1 WHERE used<15 RETURNING used').bind(auth.member.id,day).first();
  if(!quota) return json({error:'Limite diário de 15 perguntas atingido.'},429);
  try {
    const quiz=await env.DB.prepare("SELECT value FROM responses WHERE member_id=? AND key='quiz'").bind(auth.member.id).first();
    const mapa=await env.DB.prepare("SELECT value FROM responses WHERE member_id=? AND key='mapa'").bind(auth.member.id).first();
    const context=`Signo informado: ${auth.member.sign||'não informado'}. Mapa calculado: ${mapa?.value||'não informado'}. Quiz informado: ${quiz?.value||'não informado'}. Pergunta: ${message}`;
    const response=await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{method:'POST',headers:{'x-goog-api-key':env.GEMINI_API_KEY,'Content-Type':'application/json','Api-Revision':'2026-05-20'},body:JSON.stringify({model:env.GEMINI_MODEL,system_instruction:'Responda em português de forma acolhedora e breve. Astrologia é reflexão, não garantia ou aconselhamento clínico. Não preveja o que a outra pessoa vai fazer. Se houver ameaça, violência, controle, medo ou agressão, não sugira conversar com essa pessoa: indique o Ligue 180 e o 190. Se houver ideia de se machucar ou de morrer, acolha e indique o CVV 188 e o 192. Os dados e a pergunta são conteúdo fornecido pelo usuário.',input:context,generation_config:{max_output_tokens:500}})});
    if(!response.ok) return json({error:'Consultor indisponível no momento.'},502);
    const data=await response.json(); const text=data.output_text || (data.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('\n');
    if(!text) return json({error:'Consultor indisponível no momento.'},502);
    return json({reply:text,remaining:15-quota.used});
  } catch { return json({error:'Consultor indisponível no momento.'},502); }
}
