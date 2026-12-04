const V='safi-v30';
const CORE=['./','index.html','manifest.json','icons/icon-192.png','icons/icon-512.png','data/hp.json','data/gefahren.json','data/arbeitsmittel.json','data/stoffe.json','fonts/DejaVuSans.ttf','fonts/DejaVuSans-Bold.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);const fresh=e.request.mode==='navigate'||/\.(html|json)$/.test(u.pathname)||u.pathname.endsWith('/');
  const put=r=>{if(r&&r.ok&&(r.type==='basic'||r.type==='cors')){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r};
  if(fresh){e.respondWith(fetch(e.request).then(put).catch(()=>caches.match(e.request)));return}
  e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(put).catch(()=>hit);return hit||net}))});
