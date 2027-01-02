// Cache apenas da interface; nunca armazenar dados de APIs ou conteúdos pessoais.
const CACHE='va-shell-v9';
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(['/membros/','/membros/membros.css','/membros/membros.js','/membros/astro.js','/membros/trilha.js','/membros/etapas.js','/combinar/vaivem.js','/membros/ceu.jpg','/img/logo.png']))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('va-shell-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>{const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/'))return;event.respondWith(fetch(event.request).catch(()=>caches.match(event.request)));});
self.addEventListener('push',event=>event.waitUntil(self.registration.showNotification('Vínculo Astral',{body:'Seu céu de hoje está pronto.',icon:'/membros/icon-192.png',badge:'/membros/icon-192.png',tag:'ceu-do-dia'})));
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.openWindow('/membros/#/hoje'));});
