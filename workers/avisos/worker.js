// Worker agendado: de hora em hora envia o aviso diário a quem escolheu aquele horário (Brasília).
// O Pages não tem agendamento, por isso é um Worker separado, ligado ao mesmo banco D1.
// O envio não leva texto nem dado pessoal; quem escreve a mensagem é o service worker do aparelho.
import {validEndpoint} from '../../functions/api/push.js';
const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const text=value=>b64(new TextEncoder().encode(JSON.stringify(value)));
export async function authorization(endpoint, env, at=Date.now()) {
  const key=await crypto.subtle.importKey('jwk',JSON.parse(env.VAPID_PRIVATE_KEY),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const body=text({typ:'JWT',alg:'ES256'})+'.'+text({aud:new URL(endpoint).origin,exp:Math.floor(at/1000)+43200,sub:env.VAPID_SUBJECT});
  const signature=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(body));
  return `vapid t=${body}.${b64(signature)}, k=${env.VAPID_PUBLIC_KEY}`;
}
export async function sendDue(env, date=new Date(), send=fetch) {
  const hour=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',hour:'2-digit',hourCycle:'h23'}).format(date);
  // Só quem ainda tem acesso ativo recebe.
  const rows=await env.DB.prepare("SELECT p.id,p.subscription FROM push_subscriptions p WHERE p.enabled=1 AND p.preferred_time=? AND (EXISTS(SELECT 1 FROM orders o WHERE o.member_id=p.member_id AND o.plan='entrada' AND o.status='active') OR EXISTS(SELECT 1 FROM subscriptions s WHERE s.member_id=p.member_id AND s.status IN ('active','cancelled') AND s.access_until>?))").bind(hour,Math.floor(date.getTime()/1000)).all();
  let sent=0;
  for(const row of rows.results) {
    if(!validEndpoint(row.subscription)) continue;
    try {
      const r=await send(row.subscription,{method:'POST',headers:{Authorization:await authorization(row.subscription,env),TTL:'43200',Urgency:'normal','Content-Length':'0'}});
      if(r.status===404||r.status===410) await env.DB.prepare('DELETE FROM push_subscriptions WHERE id=?').bind(row.id).run();
      else if(r.ok) sent++; else console.error('Aviso recusado:',r.status);
    } catch { console.error('Falha de conexão ao enviar aviso.'); }
  }
  return sent;
}
export default { async scheduled(event, env, ctx) { ctx.waitUntil(sendDue(env)); } };
