/* sparar hela appen i telefonen så att den startar utan nät. Ny version = nytt namn på förrådet */
const V='ljud-a5fea3351380',FILER=['./','app.bin','manifest.webmanifest','ikon-180.png','ikon-192.png','ikon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILER.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('ljud-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
e.respondWith((async()=>await(await caches.open(V)).match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||fetch(e.request))())});
/* notiser: innehållet är krypterat med appens nyckel, som sidan har lagt i förrådet 'delnyckel'. En notis måste alltid visas, annars stänger telefonen av dem */
self.addEventListener('push',e=>e.waitUntil((async()=>{let titel='Nytt i Delade ljud',body='Öppna appen och lyssna.',till='';
try{const d=e.data.json();till=String(d.till||'');const m=await(await(await caches.open('delnyckel')).match('nyckel')).json(),u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),k=await crypto.subtle.importKey('raw',u8(m.nyckel),'AES-GCM',false,['decrypt']),las=async s=>{const u=u8(s);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k,u.subarray(12))))};
const l=await las(d.ljud);if(d.kom){const q=await las(d.kom);titel=(q.av||'Någon')+' om '+l.namn;body=q.text}else if(d.proj){titel='Delat projekt: '+l.namn;body=(l.av||'Någon')+' vill redigera ihop'+(m.grupper[l.grupp]?' i '+m.grupper[l.grupp]:'')+'.'}else{titel='Ny låt: '+l.namn;body=(l.av||'Någon')+' har delat'+(m.grupper[l.grupp]?' i '+m.grupper[l.grupp]:'')+'.'}}catch(e){}
await self.registration.showNotification(titel,{body,icon:'ikon-192.png',lang:'sv',data:{till}})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();const till=e.notification.data&&e.notification.data.till||'';e.waitUntil((async()=>{const o=(await self.clients.matchAll({type:'window',includeUncontrolled:true}))[0];if(o){o.postMessage({visaLjud:till});try{await o.focus();return}catch(e){}}await self.clients.openWindow('./#ljud='+till)})())});
