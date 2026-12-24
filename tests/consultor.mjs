import {test} from 'node:test';
import assert from 'node:assert/strict';
import {onRequestPost} from '../functions/api/chat.js';
// Banco e Gemini simulados: confere o formato do pedido e a leitura da resposta, sem chave real.
const db={prepare:sql=>({bind:()=>({first:async()=>{
  if(sql.includes('FROM sessions')) return {id:'m',email:'admin@example.test',name:'Teste',sign:'Libra'};
  if(sql.includes('chat_quota')) return {used:3};
  return null;},all:async()=>({results:[]})})})};
test('consultor envia o contexto e devolve só o texto do modelo',async()=>{
  const original=globalThis.fetch;let sent;
  globalThis.fetch=async(url,init)=>{sent=JSON.parse(init.body);return new Response(JSON.stringify({steps:[{type:'user_input',content:[{type:'text',text:'eco'}]},{type:'model_output',content:[{type:'text',text:'Resposta do modelo.'}]}]}));};
  try {
    const request=new Request('https://x.test/api/chat',{method:'POST',headers:{Origin:'https://x.test',Cookie:'__Host-va_session='+'a'.repeat(64)},body:JSON.stringify({message:'oi'})});
    const r=await onRequestPost({request,env:{DB:db,ADMIN_EMAIL:'admin@example.test',GEMINI_API_KEY:'x',GEMINI_MODEL:'modelo-teste'}});
    assert.deepEqual(await r.json(),{reply:'Resposta do modelo.',remaining:12});
    assert.equal(sent.model,'modelo-teste');assert.match(sent.input,/Libra/);assert.ok(sent.system_instruction);assert.equal(sent.generation_config.max_output_tokens,500);
  } finally { globalThis.fetch=original; }
});
import {createHmac} from 'node:crypto';
import {onRequestPost as webhook} from '../functions/api/kiwify-webhook.js';
test('webhook aceita o token de qualquer um dos dois webhooks',async()=>{
  const env={DB:{},KIWIFY_WEBHOOK_TOKEN:'um',KIWIFY_WEBHOOK_TOKEN_2:'dois',KIWIFY_PRODUCT_ENTRADA:'e',KIWIFY_PRODUCT_CLUBE:'c'};
  const send=key=>{const raw='{"webhook_event_type":"pix_created"}';return webhook({request:new Request('https://x.test/api/kiwify-webhook?signature='+createHmac('sha1',key).update(raw).digest('hex'),{method:'POST',body:raw}),env});};
  assert.equal((await send('um')).status,200);assert.equal((await send('dois')).status,200);assert.equal((await send('tres')).status,401);
});
