import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,createHash,randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readdirSync} from 'node:fs';
import {onRequestPost as webhook} from '../functions/api/kiwify-webhook.js';
const base='http://127.0.0.1:8788',run=randomUUID().replaceAll('-',''),origin={Origin:base,'Content-Type':'application/json','CF-Connecting-IP':`198.51.100.${parseInt(run.slice(0,2),16)}`};
const email=`teste-${run}@example.test`, order=`pedido-${run}`, token='kiwify-token-de-teste';
const signature=raw=>createHmac('sha1',token).update(raw).digest('hex');
async function event(body,signatureOverride){const raw=JSON.stringify(body);return fetch(base+'/api/kiwify-webhook?signature='+(signatureOverride||signature(raw)),{method:'POST',headers:{'Content-Type':'application/json'},body:raw});}
const approved={order_id:order,webhook_event_type:'order_approved',order_status:'paid',approved_date:new Date().toISOString(),Product:{product_id:'entrada-teste'},Customer:{email,full_name:'Membro teste'}};
let session='';
test('compra aprovada e evento repetido',async()=>{let r=await event(approved);assert.equal(r.status,200);r=await event(approved);assert.equal((await r.json()).duplicate,true);});
test('Pix não pago não cria membro nem concede acesso',async()=>{const pixEmail=`pix-${run}@example.test`;const r=await event({...approved,order_id:'pix-'+run,Customer:{email:pixEmail},webhook_event_type:'pix_created',order_status:'waiting_payment'});assert.equal((await r.json()).ignored,true);const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite'),db=new DatabaseSync(`${dir}/${file}`,{readOnly:true});const row=db.prepare('SELECT id FROM members WHERE email=?').get(pixEmail);db.close();assert.equal(row,undefined);});
test('assinatura incorreta recusada',async()=>{const r=await event({...approved,order_id:'wrong-'+run},'0000000000000000000000000000000000000000');assert.equal(r.status,401);});
test('segredo ausente impede processamento',async()=>{const r=await webhook({request:new Request(base+'/api/kiwify-webhook',{method:'POST',body:'{}'}),env:{DB:{}}});assert.equal(r.status,503);});
test('vetor oficial de assinatura é reconhecido',async()=>{const raw='{"order_id":"9b1c2d3e-0000-4000-8000-000000000001","order_status":"paid","webhook_event_type":"order_approved"}';const sig='bf18f352a4f981b91dfa3f6d8742a81080ab8c86';assert.equal(signature(raw),sig);const r=await fetch(base+'/api/kiwify-webhook?signature='+sig,{method:'POST',headers:{'Content-Type':'application/json'},body:raw});assert.equal(r.status,400);});
test('conteúdo pago exige login',async()=>{assert.equal((await fetch(base+'/api/materials?item=compatibilidade')).status,401);});
test('link de acesso é de uso único; link vencido é recusado',async()=>{
  const good='a'.repeat(48)+run.slice(0,16),expired='b'.repeat(48)+run.slice(0,16);const hash=x=>createHash('sha256').update(x).digest('hex');
  const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject';const file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite');const db=new DatabaseSync(`${dir}/${file}`);
  db.prepare('INSERT INTO login_links(token_hash,member_id,expires_at,created_at) SELECT ?,id,unixepoch()+600,unixepoch() FROM members WHERE email=?').run(hash(good),email);
  db.prepare('INSERT INTO login_links(token_hash,member_id,expires_at,created_at) SELECT ?,id,unixepoch()-1,unixepoch()-20 FROM members WHERE email=?').run(hash(expired),email);db.close();
  let r=await fetch(base+'/api/session',{method:'POST',headers:origin,body:JSON.stringify({token:good})});assert.equal(r.status,200);const cookie=r.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);assert.match(cookie,/Secure/);assert.match(cookie,/SameSite=Strict/);assert.match(cookie,/Max-Age=2592000/);session=cookie.split(';')[0];
  r=await fetch(base+'/api/session',{method:'POST',headers:origin,body:JSON.stringify({token:good})});assert.equal(r.status,401);
  r=await fetch(base+'/api/session',{method:'POST',headers:origin,body:JSON.stringify({token:expired})});assert.equal(r.status,401);
});
test('semana futura bloqueada',async()=>{const r=await fetch(base+'/api/materials?item=termino',{headers:{Cookie:session}});assert.equal(r.status,403);});
test('compra de entrada libera semanas pelo servidor até o limite de 3',async()=>{const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite'),db=new DatabaseSync(`${dir}/${file}`);db.prepare('UPDATE orders SET purchased_at=unixepoch()-? WHERE id=?').run(7*86400,order);let r=await fetch(base+'/api/materials?item=termino',{headers:{Cookie:session}});assert.equal(r.status,200);db.prepare('UPDATE orders SET purchased_at=unixepoch()-? WHERE id=?').run(30*86400,order);r=await fetch(base+'/api/session',{headers:{Cookie:session}});assert.equal((await r.json()).access.level,3);r=await fetch(base+'/api/materials?item=almanaque',{headers:{Cookie:session}});assert.equal(r.status,403);db.close();});
test('perfil, acordo e diário são gravados para o membro autenticado',async()=>{let r=await fetch(base+'/api/profiles',{method:'POST',headers:{...origin,Cookie:session},body:JSON.stringify({name:'Pessoa teste',relationship:'par'})});assert.equal(r.status,201);r=await fetch(base+'/api/responses',{method:'PUT',headers:{...origin,Cookie:session},body:JSON.stringify({key:'acordo',value:'Conversar com calma.'})});assert.equal(r.status,200);r=await fetch(base+'/api/notes',{method:'POST',headers:{...origin,Cookie:session},body:JSON.stringify({day:'2026-12-23',journey_day:1,body:'Registro privado.'})});assert.equal(r.status,201);r=await fetch(base+'/api/notes',{headers:{Cookie:session}});assert.equal((await r.json()).items[0].body,'Registro privado.');});
test('exclusão de perfil é limitada ao membro proprietário',async()=>{const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite'),db=new DatabaseSync(`${dir}/${file}`),owner=randomUUID(),foreign=randomUUID();db.prepare("INSERT INTO members(id,email,name,created_at) VALUES(?,?,?,unixepoch())").run(owner,`outro-${run}@example.test`,'Outro');db.prepare("INSERT INTO profiles(id,member_id,name,relationship,updated_at) VALUES(?,?,?,'amigo',unixepoch())").run(foreign,owner,'Privado');let r=await fetch(base+'/api/profiles',{method:'DELETE',headers:{...origin,Cookie:session},body:JSON.stringify({id:foreign})});assert.equal(r.status,404);assert.ok(db.prepare('SELECT id FROM profiles WHERE id=?').get(foreign));const own=(await (await fetch(base+'/api/profiles',{headers:{Cookie:session}})).json()).items[0];r=await fetch(base+'/api/profiles',{method:'DELETE',headers:{...origin,Cookie:session},body:JSON.stringify({id:own.id})});assert.equal(r.status,200);assert.equal(db.prepare('SELECT id FROM profiles WHERE id=?').get(own.id),undefined);db.prepare('DELETE FROM profiles WHERE id=?').run(foreign);db.prepare('DELETE FROM members WHERE id=?').run(owner);db.close();});
test('leituras e diário lunar são liberados conforme plano e semana',async()=>{let r=await fetch(base+'/api/materials?item=compat-pages',{headers:{Cookie:session}});assert.equal((await r.json()).item.length,54);r=await fetch(base+'/api/materials?item=termino-pages',{headers:{Cookie:session}});assert.equal((await r.json()).item.length,36);const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite'),db=new DatabaseSync(`${dir}/${file}`),member=db.prepare('SELECT id FROM members WHERE email=?').get(email);db.prepare("INSERT INTO subscriptions(id,member_id,status,started_at,access_until,updated_at) VALUES(?,?,'active',unixepoch()-?,unixepoch()+86400,unixepoch())").run('temp-'+run,member.id,30*86400);r=await fetch(base+'/api/materials?item=almanaque-pages',{headers:{Cookie:session}});assert.equal((await r.json()).item.length,32);r=await fetch(base+'/api/lunar',{method:'POST',headers:{...origin,Cookie:session},body:JSON.stringify({day:'2027-03-01',body:'Intenção de teste'})});assert.equal(r.status,201);r=await fetch(base+'/api/lunar',{headers:{Cookie:session}});assert.equal((await r.json()).items[0].body,'Intenção de teste');db.prepare('DELETE FROM subscriptions WHERE id=?').run('temp-'+run);db.close();});
test('reembolso revoga acesso',async()=>{const r=await event({...approved,webhook_event_type:'order_refunded',order_status:'refunded'});assert.equal(r.status,200);const result=await fetch(base+'/api/materials?item=compatibilidade',{headers:{Cookie:session}});assert.equal(result.status,403);});
test('reembolso anterior à aprovação impede liberação atrasada',async()=>{const b={...approved,order_id:'reordenado-'+run};assert.equal((await event({...b,webhook_event_type:'order_refunded',order_status:'refunded'})).status,200);assert.equal((await event(b)).status,200);const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject';const file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite');const db=new DatabaseSync(`${dir}/${file}`,{readOnly:true});const row=db.prepare('SELECT status FROM orders WHERE id=?').get(b.order_id);db.close();assert.equal(row.status,'revoked');});
test('cancelamento conserva o período pago e chargeback revoga a assinatura',async()=>{const sub='sub-'+run, end=new Date(Date.now()+86400000).toISOString(), b={...approved,order_id:'clube-'+run,Product:{product_id:'clube-teste'},subscription_id:sub,Subscription:{id:sub,start_date:new Date(Date.now()-86400000).toISOString(),customer_access:{access_until:end}}};assert.equal((await event(b)).status,200);assert.equal((await event({...b,webhook_event_type:'subscription_canceled'})).status,200);const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite'),db=new DatabaseSync(`${dir}/${file}`,{readOnly:true});let row=db.prepare('SELECT status,access_until FROM subscriptions WHERE id=?').get(sub);assert.equal(row.status,'cancelled');assert.ok(row.access_until>Date.now()/1000);db.close();assert.equal((await event({...b,webhook_event_type:'chargeback',order_status:'chargedback'})).status,200);const db2=new DatabaseSync(`${dir}/${file}`,{readOnly:true});row=db2.prepare('SELECT status FROM subscriptions WHERE id=?').get(sub);db2.close();assert.equal(row.status,'revoked');});
test('novo cancelamento antecipa o fim do acesso e duplicata continua idempotente',async()=>{const sub='sub-cancel-'+run,end=new Date(Date.now()+86400000).toISOString(),earlier=new Date(Date.now()-1000).toISOString(),b={...approved,order_id:'cancel-'+run,Product:{product_id:'clube-teste'},subscription_id:sub,Subscription:{id:sub,start_date:new Date(Date.now()-86400000).toISOString(),customer_access:{access_until:end}}};assert.equal((await event(b)).status,200);const first={...b,webhook_event_type:'subscription_canceled'};assert.equal((await event(first)).status,200);assert.equal((await (await event(first)).json()).duplicate,true);const updated={...first,order_status:'refunded',Subscription:{...b.Subscription,customer_access:{access_until:earlier}}};assert.equal((await event(updated)).status,200);const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite'),db=new DatabaseSync(`${dir}/${file}`,{readOnly:true}),row=db.prepare('SELECT status,access_until FROM subscriptions WHERE id=?').get(sub);db.close();assert.equal(row.status,'cancelled');assert.ok(row.access_until<=Date.now()/1000);});
test('exclusão remove dados pessoais e encerra a sessão mesmo após reembolso',async()=>{const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite'),db=new DatabaseSync(`${dir}/${file}`);const member=db.prepare('SELECT id FROM members WHERE email=?').get(email);db.prepare("INSERT INTO diaries(id,member_id,day,body,updated_at,journey_day) VALUES(?,?,'2026-12-23','teste',unixepoch(),1)").run('d-'+run,member.id);db.close();const r=await fetch(base+'/api/member',{method:'DELETE',headers:{...origin,Cookie:session},body:JSON.stringify({confirm:'EXCLUIR'})});assert.equal(r.status,200);assert.equal((await fetch(base+'/api/session',{headers:{Cookie:session}})).status,401);const check=new DatabaseSync(`${dir}/${file}`,{readOnly:true});const note=check.prepare('SELECT id FROM diaries WHERE id=?').get('d-'+run);check.close();assert.equal(note,undefined);});
test('arquivos privados não são servidos como assets',async()=>{for(const p of ['/functions/_shared.js','/migrations/0001_members.sql','/.wrangler/state/','/.git/config','/tests/backend.mjs']){const r=await fetch(base+p);assert.equal(r.status,404);}});
async function signIn(mail){const token=createHash('sha256').update(mail+run).digest('hex'),dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite'),db=new DatabaseSync(`${dir}/${file}`);db.prepare('INSERT INTO login_links(token_hash,member_id,expires_at,created_at) SELECT ?,id,unixepoch()+600,unixepoch() FROM members WHERE email=?').run(createHash('sha256').update(token).digest('hex'),mail);db.close();const r=await fetch(base+'/api/session',{method:'POST',headers:origin,body:JSON.stringify({token})});assert.equal(r.status,200);return r.headers.get('set-cookie').split(';')[0];}
test('trilha grava passo liberado e recusa semana futura; conteúdo novo exige a semana certa',async()=>{
  const mail=`trilha-${run}@example.test`,t=Math.floor(Date.now()/1000);
  assert.equal((await event({...approved,order_id:'trilha-'+run,Customer:{email:mail}})).status,200);
  const cookie=await signIn(mail),headers={...origin,Cookie:cookie};
  const put=item=>fetch(base+'/api/progress',{method:'PUT',headers,body:JSON.stringify({item,done:true})});
  assert.equal((await put('s1-1')).status,200);assert.equal((await put('s2-1')).status,403);assert.equal((await put('s9-9')).status,400);
  assert.deepEqual((await (await fetch(base+'/api/progress',{headers})).json()).items,['s1-1']);
  assert.equal((await fetch(base+'/api/materials?item=dados-base',{headers})).status,200);
  for(const item of ['dados-simbolos','dados-ano']) assert.equal((await fetch(base+'/api/materials?item='+item,{headers})).status,403);
});
test('carta do signo por e-mail: valida, registra e limita reenvio',async()=>{
  const para=`carta-${run}@example.test`,pedir=corpo=>fetch(base+'/api/card',{method:'POST',headers:origin,body:JSON.stringify(corpo)});
  assert.equal((await pedir({email:para,signo:12})).status,400);assert.equal((await pedir({email:'x',signo:1})).status,400);
  let r=await pedir({email:para,signo:6,nome:'Carla'});assert.equal(r.status,200);const id=(await r.json()).id;assert.ok(id);
  assert.equal((await (await pedir({email:para,signo:6})).json()).id,id);assert.equal((await pedir({email:para,signo:6})).status,429);
  assert.equal((await fetch(base+'/cartas/signos/6.jpg')).headers.get('content-type'),'image/jpeg');
  assert.equal((await fetch(base+'/functions/_email.js')).status,404);
});
test('link do grupo de teste não vale como compra no servidor',async()=>{
  assert.equal((await fetch(base+'/api/conversa?teste=qualquer')).status,401);
});
test('leitura de mensagem: exige acesso, aceite e respeita quando a IA está desligada',async()=>{
  const mail=`conversa-${run}@example.test`;assert.equal((await event({...approved,order_id:'conversa-'+run,Customer:{email:mail}})).status,200);
  assert.equal((await fetch(base+'/api/conversa')).status,401);
  const Cookie=await signIn(mail),pedir=corpo=>fetch(base+'/api/conversa',{method:'POST',headers:{...origin,Cookie},body:JSON.stringify(corpo)});
  assert.equal((await pedir({texto:'oi'})).status,400);assert.equal((await pedir({texto:'',consentimento:true})).status,400);
  assert.equal((await (await fetch(base+'/api/conversa',{headers:{Cookie}})).json()).disponivel,false);assert.equal((await pedir({texto:'oi',consentimento:true})).status,503);
  assert.equal((await pedir({imagem:'nao-e-imagem',consentimento:true})).status,400);assert.equal((await pedir({imagem:'/9j/AAAA',consentimento:true})).status,503);
});
test('upgrade para o anual vale na hora e não tira o que a trilha já tinha aberto',async()=>{
  const mail=`upgrade-${run}@example.test`,sub='sub-up-'+run;
  assert.equal((await event({...approved,order_id:'up-t-'+run,Customer:{email:mail}})).status,200);
  const cookie=await signIn(mail),acesso=async()=>(await (await fetch(base+'/api/session',{headers:{Cookie:cookie}})).json()).access;
  const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite');
  const db=new DatabaseSync(`${dir}/${file}`);db.prepare('UPDATE orders SET purchased_at=unixepoch()-? WHERE id=?').run(30*86400,'up-t-'+run);db.close();
  assert.equal((await acesso()).plan,'entrada');
  const anual={...approved,order_id:'up-c-'+run,Customer:{email:mail},Product:{product_id:'clube-teste'},subscription_id:sub,Subscription:{id:sub,start_date:new Date().toISOString(),customer_access:{access_until:new Date(Date.now()+86400000).toISOString()}}};
  assert.equal((await event(anual)).status,200);
  let a=await acesso();assert.equal(a.plan,'clube');assert.equal(a.level,3);assert.ok(a.nextUnlock>Date.now()/1000);
  assert.equal((await event({...anual,webhook_event_type:'order_refunded',order_status:'refunded'})).status,200);
  a=await acesso();assert.equal(a.plan,'entrada');assert.equal(a.level,3);
});
test('contato guarda de qual anúncio veio, sem aceitar texto livre',async()=>{
  const r=await fetch(base+'/api/lead',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({email:`origem-${run}@example.test`,entrada:'cartas',origem:'meta/casinho <b>"x"</b>'})});
  const {id}=await r.json();assert.ok(id);
  const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject',file=readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite');
  const db=new DatabaseSync(`${dir}/${file}`);const passos=db.prepare('SELECT step FROM lead_events WHERE lead_id=?').all(id).map(x=>x.step);db.close();
  assert.deepEqual(passos,['origem:meta/casinhobx/b']);
});
const banco=(opcoes={})=>{const dir='.wrangler/state/v3/d1/miniflare-D1DatabaseObject';return new DatabaseSync(`${dir}/${readdirSync(dir).find(x=>x.endsWith('.sqlite')&&x!=='metadata.sqlite')}`,opcoes);};
async function compradora(nome){const mail=`${nome}-${run}@example.test`;assert.equal((await event({...approved,order_id:nome+'-'+run,Customer:{email:mail}})).status,200);return mail;}
function porCodigo(mail,codigo){const db=banco(),{id}=db.prepare('SELECT id FROM members WHERE email=?').get(mail);db.prepare('INSERT OR REPLACE INTO login_links(token_hash,member_id,expires_at,created_at) VALUES(?,?,unixepoch()+600,unixepoch())').run(createHash('sha256').update(`codigo:${id}:${codigo}`).digest('hex'),id);db.close();}
const entrarCom=(mail,code)=>fetch(base+'/api/session',{method:'POST',headers:origin,body:JSON.stringify({email:mail,code})});
const acessos=mail=>{const db=banco({readOnly:true}),r=db.prepare('SELECT l.expires_at-l.created_at AS vale FROM login_links l JOIN members m ON m.id=l.member_id WHERE m.email=?').all(mail);db.close();return r.map(x=>x.vale).sort((a,b)=>a-b);};
test('código de 6 números entra uma vez só e não aceita o errado',async()=>{
  const mail=await compradora('codigo');porCodigo(mail,'123456');
  assert.equal((await entrarCom(mail,'000000')).status,401);
  const r=await entrarCom(mail.toUpperCase(),'123 456');assert.equal(r.status,200);assert.match(r.headers.get('set-cookie'),/va_session=[a-f0-9]{64}/);
  assert.equal((await entrarCom(mail,'123456')).status,401);
});
test('muitas tentativas bloqueiam até o código certo',async()=>{
  const mail=await compradora('chute');porCodigo(mail,'654321');
  for(let i=0;i<5;i++) assert.equal((await entrarCom(mail,'11111'+i)).status,401);
  assert.equal((await entrarCom(mail,'654321')).status,429);
});
test('a compra já deixa um link de entrada de 24 horas e pedir de novo gera link e código',async()=>{
  const mail=await compradora('boasvindas');assert.deepEqual(acessos(mail),[86400]);
  assert.equal((await fetch(base+'/api/member-login',{method:'POST',headers:origin,body:JSON.stringify({email:mail})})).status,200);
  for(let i=0;i<40&&acessos(mail).length<3;i++) await new Promise(ok=>setTimeout(ok,100));
  assert.deepEqual(acessos(mail),[600,600,86400]);
});
test('obrigado abre a tela de entrada',async()=>{const r=await fetch(base+'/obrigado?x=1',{redirect:'manual'});assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/experiencia/?obrigado');});
test('relatório por anúncio só abre para a dona e não mostra e-mail',async()=>{
  const mail=`relatorio-${run}@example.test`,anuncio=`teste/${run.slice(0,10)}`,h={'Content-Type':'application/json',Origin:base};
  const {id}=await (await fetch(base+'/api/lead',{method:'POST',headers:h,body:JSON.stringify({email:mail,entrada:'cartas',origem:anuncio})})).json();
  for(const step of ['oferta','checkout','passo1']) await fetch(base+'/api/lead',{method:'POST',headers:h,body:JSON.stringify({id,step})});
  assert.equal((await event({...approved,order_id:'relatorio-'+run,Customer:{email:mail}})).status,200);
  const ver=async Cookie=>fetch(base+'/api/relatorio',{headers:Cookie?{Cookie}:{}});
  assert.equal((await ver()).status,401);assert.equal((await ver(await signIn(mail))).status,403);
  await fetch(base+'/api/member-login',{method:'POST',headers:origin,body:JSON.stringify({email:'dona@example.test'})});
  for(let i=0;i<40&&!acessos('dona@example.test').length;i++) await new Promise(ok=>setTimeout(ok,100));
  const r=await ver(await signIn('dona@example.test'));assert.equal(r.status,200);const texto=await r.text();assert.ok(!texto.includes('@'));
  assert.deepEqual(JSON.parse(texto).linhas.find(x=>x.origem===anuncio),{origem:anuncio,contatos:1,oferta:1,checkout:1,compraram:1,passo1:1,reembolsos:0});
});
test('quem deixa o e-mail na tela da carta também fica com o anúncio',async()=>{
  const r=await fetch(base+'/api/card',{method:'POST',headers:origin,body:JSON.stringify({email:`carta-origem-${run}@example.test`,signo:2,origem:'Meta/Leao'})});assert.equal(r.status,200);const {id}=await r.json();
  const db=banco({readOnly:true}),passos=db.prepare("SELECT step FROM lead_events WHERE lead_id=? AND step LIKE 'origem:%'").all(id).map(x=>x.step);db.close();
  assert.deepEqual(passos,['origem:meta/leao']);
});
