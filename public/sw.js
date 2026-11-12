// Al modificar archivos de public, incrementar esta versión para actualizar la copia offline.
const CACHE='kino-lab-pwa-v0.2.1';
const ASSETS=['./','./index.html','./style.css','./app.js','./core.js','./pwa.js','./historial.json','./requisitos.md','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));});
// Se espera al cierre de todas las ventanas para no mezclar versiones en una extracción activa.
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kino-lab-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(new URL('./index.html',self.registration.scope)))||fetch(event.request)));return;
 }
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const cached=await cache.match(event.request);if(cached)return cached;
  return fetch(event.request); // No almacenar rutas ajenas a la lista explícita del paquete.
 }));
});
