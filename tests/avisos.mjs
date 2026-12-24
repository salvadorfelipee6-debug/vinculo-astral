import {test} from 'node:test';
import assert from 'node:assert/strict';
import {authorization,sendDue} from '../workers/avisos/worker.js';
import {validEndpoint,onRequestPut} from '../functions/api/push.js';
const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
const env={VAPID_PRIVATE_KEY:JSON.stringify(await crypto.subtle.exportKey('jwk',pair.privateKey)),VAPID_PUBLIC_KEY:'chave',VAPID_SUBJECT:'mailto:suporte@example.test'};
const fakeDb=(rows,deleted)=>({prepare:sql=>({bind:(...args)=>({all:async()=>({results:rows,args}),run:async()=>{deleted.push(args[0]);}})})});
test('só aceita serviços de push conhecidos',()=>{
  assert.ok(validEndpoint('https://fcm.googleapis.com/fcm/send/abc'));assert.ok(validEndpoint('https://web.push.apple.com/abc'));
  for(const bad of ['http://fcm.googleapis.com/x','https://fcm.googleapis.com.exemplo.test/x','https://127.0.0.1/x','https://fcm.googleapis.com:8443/x','texto']) assert.equal(validEndpoint(bad),false,bad);
});
test('assinatura VAPID confere com a chave pública',async()=>{
  const value=await authorization('https://fcm.googleapis.com/fcm/send/abc',env);const [,jwt]=value.match(/t=([^,]+),/);const [h,p,s]=jwt.split('.');
  assert.ok(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pair.publicKey,Buffer.from(s,'base64url'),new TextEncoder().encode(h+'.'+p)));
  assert.equal(JSON.parse(Buffer.from(p,'base64url')).aud,'https://fcm.googleapis.com');
});
test('envia sem corpo e apaga inscrição expirada',async()=>{
  const deleted=[],calls=[];
  const sent=await sendDue({...env,DB:fakeDb([{id:'a',subscription:'https://fcm.googleapis.com/a'},{id:'b',subscription:'https://fcm.googleapis.com/b'},{id:'c',subscription:'https://malicioso.example.test/c'}],deleted)},new Date(),async(url,init)=>{calls.push([url,init]);return {ok:url.endsWith('/a'),status:url.endsWith('/a')?201:410};});
  assert.equal(sent,1);assert.deepEqual(deleted,['b']);assert.equal(calls.length,2);assert.equal(calls[0][1].body,undefined);
});
test('inscrição sem origem própria é recusada',async()=>{const r=await onRequestPut({request:new Request('https://x.test/api/push',{method:'PUT',headers:{Origin:'https://outro.test'}}),env:{}});assert.equal(r.status,403);});
