import {json,now,novoAcesso} from '../_shared.js';
import {emailLigado,enviarEmail,previaLocal} from '../_email.js';

// Kiwify: https://docs.kiwify.com.br/api-reference/webhooks/receiving
async function validSignature(raw, secret, signature) {
  if (!/^[a-f0-9]{40}$/.test(signature)) return false;
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-1'},false,['verify']);
  const bytes=Uint8Array.from(signature.match(/../g),hex=>parseInt(hex,16));
  return crypto.subtle.verify('HMAC',key,bytes,raw);
}
function timestamp(value, brasil=false) {
  if (!value) return null;
  let v=String(value).trim();
  if (brasil && /^\d{4}-\d\d-\d\d \d\d:\d\d(?::\d\d(?:\.\d+)?)?$/.test(v)) v=v.replace(' ','T')+'-03:00';
  const t=Date.parse(v); return Number.isFinite(t) ? Math.floor(t/1000) : null;
}
export async function onRequestPost({request,env,waitUntil}) {
  if (!env.DB || !env.KIWIFY_WEBHOOK_TOKEN || !env.KIWIFY_PRODUCT_ENTRADA || !env.KIWIFY_PRODUCT_CLUBE) return json({error:'Webhook não configurado.'},503);
  if (Number(request.headers.get('Content-Length')||0)>262144) return json({error:'Evento muito grande.'},413);
  const raw=await request.arrayBuffer(); if(raw.byteLength>262144) return json({error:'Evento muito grande.'},413);
  const sig=new URL(request.url).searchParams.get('signature')||'';
  // A Kiwify gera um token por webhook e há um webhook por produto, por isso dois segredos.
  let signed=false;
  for(const secret of [env.KIWIFY_WEBHOOK_TOKEN,env.KIWIFY_WEBHOOK_TOKEN_2]) if(secret && await validSignature(raw,secret,sig)) signed=true;
  if (!signed) return json({error:'Assinatura inválida.'},401);
  let payload; try { payload=JSON.parse(new TextDecoder().decode(raw)); } catch { return json({error:'JSON inválido.'},400); }
  const type=String(payload.webhook_event_type||''), orderId=String(payload.order_id||''), productId=String(payload.Product?.product_id||payload.Product?.id||'');
  const plan=productId===env.KIWIFY_PRODUCT_ENTRADA?'entrada':productId===env.KIWIFY_PRODUCT_CLUBE?'clube':null;
  const approve=(type==='order_approved'||type==='subscription_renewed') && payload.order_status==='paid';
  const revoke=(type==='order_refunded' && payload.order_status==='refunded') || (type==='chargeback' && payload.order_status==='chargedback');
  const cancel=type==='subscription_canceled';
  if (!approve && !revoke && !cancel) return json({ok:true,ignored:true});
  if (!orderId || !plan) return json({error:'Pedido ou produto desconhecido.'},400);
  const t=now();
  const email=String(payload.Customer?.email||'').trim().toLowerCase();
  const subId=String(payload.subscription_id||payload.Subscription?.id||'');
  const until=timestamp(payload.Subscription?.customer_access?.access_until);
  // Kiwify can send the cancellation twice for the same order, including a
  // shortened access period after a refund. Deduplicate the actual change,
  // not just the event name, so the later revocation is not discarded.
  const eventKey=orderId+':'+type+(cancel ? ':'+String(until) : '');
  if (await env.DB.prepare('SELECT fingerprint FROM webhook_events WHERE fingerprint=?').bind(eventKey).first()) return json({ok:true,duplicate:true});
  const approved=timestamp(payload.approved_date,true);
  const started=timestamp(payload.Subscription?.start_date) || approved;
  const statements=[env.DB.prepare('INSERT INTO webhook_events(fingerprint,order_id,event_type,received_at) VALUES(?,?,?,?)').bind(eventKey,orderId,type,t)];
  if (approve) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !approved || approved>t+300 || (plan==='clube' && (!subId || !until || !started))) return json({error:'Dados de compra incompletos.'},400);
    const name=String(payload.Customer?.full_name||payload.Customer?.first_name||'').slice(0,120);
    statements.push(env.DB.prepare('INSERT INTO members(id,email,name,created_at) VALUES(?,?,?,?) ON CONFLICT(email) DO UPDATE SET name=CASE WHEN excluded.name<>\'\' THEN excluded.name ELSE members.name END').bind(crypto.randomUUID(),email,name,t));
    statements.push(env.DB.prepare("INSERT INTO orders(id,member_id,product_id,subscription_id,plan,status,purchased_at,updated_at) SELECT ?,id,?,?,?,CASE WHEN EXISTS(SELECT 1 FROM revocations WHERE id=?) THEN 'revoked' ELSE 'active' END,?,? FROM members WHERE email=? ON CONFLICT(id) DO UPDATE SET status=CASE WHEN orders.status='revoked' THEN 'revoked' ELSE 'active' END,updated_at=excluded.updated_at").bind(orderId,productId,subId||null,plan,'order:'+orderId,approved,t,email));
    if(plan==='clube') statements.push(env.DB.prepare("INSERT INTO subscriptions(id,member_id,status,started_at,access_until,updated_at) SELECT ?,id,CASE WHEN EXISTS(SELECT 1 FROM revocations WHERE id=?) THEN 'revoked' WHEN EXISTS(SELECT 1 FROM subscription_cancellations WHERE id=?) THEN 'cancelled' ELSE 'active' END,?,MIN(?,COALESCE((SELECT access_until FROM subscription_cancellations WHERE id=?),?)),? FROM members WHERE email=? ON CONFLICT(id) DO UPDATE SET status=CASE WHEN subscriptions.status IN ('revoked','cancelled') THEN subscriptions.status ELSE 'active' END,started_at=MIN(subscriptions.started_at,excluded.started_at),access_until=CASE WHEN subscriptions.status='cancelled' THEN MIN(subscriptions.access_until,excluded.access_until) ELSE MAX(subscriptions.access_until,excluded.access_until) END,updated_at=excluded.updated_at").bind(subId,'subscription:'+subId,subId,started,until,subId,until,t,email));
  } else if (revoke) {
    statements.push(env.DB.prepare('INSERT OR IGNORE INTO revocations(id,created_at) VALUES(?,?)').bind('order:'+orderId,t));
    if(subId) statements.push(env.DB.prepare('INSERT OR IGNORE INTO revocations(id,created_at) VALUES(?,?)').bind('subscription:'+subId,t));
    statements.push(env.DB.prepare("UPDATE orders SET status='revoked',updated_at=? WHERE id=?").bind(t,orderId));
    if(subId) statements.push(env.DB.prepare("UPDATE subscriptions SET status='revoked',access_until=?,updated_at=? WHERE id=?").bind(t,t,subId));
  } else {
    if (!subId || until===null) return json({error:'Cancelamento incompleto.'},400);
    statements.push(env.DB.prepare('INSERT INTO subscription_cancellations(id,access_until,updated_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET access_until=MIN(access_until,excluded.access_until),updated_at=excluded.updated_at').bind(subId,until,t));
    statements.push(env.DB.prepare("UPDATE subscriptions SET status=CASE WHEN status='revoked' THEN 'revoked' ELSE 'cancelled' END,access_until=MIN(access_until,?),updated_at=? WHERE id=?").bind(until,t,subId));
  }
  try { await env.DB.batch(statements); } catch (error) { if(await env.DB.prepare('SELECT fingerprint FROM webhook_events WHERE fingerprint=?').bind(eventKey).first()) return json({ok:true,duplicate:true}); return json({error:'Evento não processado.'},500); }
  // Primeira compra: diz a ela onde entrar. Aviso repetido já saiu acima, e renovação não manda de novo.
  const local=previaLocal(request, env);
  if (type==='order_approved' && (local || (emailLigado(env) && env.APP_ORIGIN))) {
    const member=await env.DB.prepare('SELECT id FROM members WHERE email=?').bind(email).first();
    const origem=local?new URL(request.url).origin:env.APP_ORIGIN;
    // A compra já está gravada: se o link falhar, o e-mail sai mesmo assim com o caminho pelo código.
    let direto=null;
    try { const {token}=await novoAcesso(env.DB, member.id, 86400); direto=new URL('/experiencia/', origem); direto.hash='acesso='+token; } catch { console.error('Não criei o link da compra.'); }
    if (local) console.log('LINK DA COMPRA LOCAL:', String(direto));
    else waitUntil(enviarEmail(env, {para: email, assunto: 'Sua compra no Vínculo Astral: entre por aqui',
      texto: `Pagamento confirmado.\n\n${direto?`Entre agora:\n${direto}\n(vale por 24 horas e funciona uma vez)\n\nDepois disso, abra`:'Para entrar, abra'} ${new URL('/minha-area', origem)}, digite este mesmo e-mail (${email}) e use o código de 6 números que vamos mandar. Sem senha.\n\nDúvidas ou reembolso em até 7 dias: ${env.EMAIL_FROM}`}));
  }
  return json({ok:true});
}
