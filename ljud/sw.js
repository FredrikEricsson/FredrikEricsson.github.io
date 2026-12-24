/* sparar hela appen i telefonen så att den startar utan nät. Ny version = nytt namn på förrådet */
const V='ljud-a9dea1200679',FILER=['./','app.bin','manifest.webmanifest','ikon-180.png','ikon-192.png','ikon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILER.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('ljud-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
e.respondWith((async()=>await(await caches.open(V)).match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||fetch(e.request))())});
