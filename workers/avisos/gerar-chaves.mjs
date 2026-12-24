// Rode uma vez: node gerar-chaves.mjs. Cole os valores direto na Cloudflare e não salve em arquivo.
const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
console.log('VAPID_PUBLIC_KEY='+Buffer.from(await crypto.subtle.exportKey('raw',pair.publicKey)).toString('base64url'));
console.log('VAPID_PRIVATE_KEY='+JSON.stringify(await crypto.subtle.exportKey('jwk',pair.privateKey)));
