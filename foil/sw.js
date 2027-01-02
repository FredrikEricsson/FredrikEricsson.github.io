/* sparar panelen i telefonen så att den startar utan nät. Med nät hämtas senaste versionen först */
const V='foil-12558b347c7c',FILER=['./','app.bin','manifest.webmanifest','ikon-180.png','ikon-192.png','ikon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILER.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('foil-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
const spar=async()=>(await caches.open(V)).match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true});
e.respondWith((async()=>{const k=new AbortController,t=setTimeout(()=>k.abort(),3000);
try{const s=await fetch(e.request.url,{signal:k.signal,cache:'no-cache'});if(s.ok)return s;throw 0}catch(x){return await spar()||fetch(e.request)}finally{clearTimeout(t)}})())});
