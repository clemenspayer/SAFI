const V='safi-v2';
const CORE=['./','index.html','manifest.json','icons/icon-192.png','icons/icon-512.png','data/hp.json','data/gefahren.json','data/arbeitsmittel.json','data/stoffe.json','fonts/DejaVuSans.ttf','fonts/DejaVuSans-Bold.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&r.ok&&(r.type==='basic'||r.type==='cors')){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);return hit||net}))});
