/* SAFI – Sicher arbeiten · © 2026 Clemens Payer – Lizenzinhaber, rechtmäßiger Eigentümer und Entwickler. Alle Rechte vorbehalten. Nicht genehmigte kommerzielle Nutzung und Verbreitung werden zivil- und strafrechtlich verfolgt. */
const V='safi-v41-11';
const CORE=['./','index.html','manifest.json','icons/icon-192.png','icons/icon-512.png','data/hp.json','data/gefahren.json','data/arbeitsmittel.json','data/stoffe.json','fonts/DejaVuSans.ttf','fonts/DejaVuSans-Bold.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='safi-meta').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);const fresh=e.request.mode==='navigate'||/\.(html|json)$/.test(u.pathname)||u.pathname.endsWith('/');
  const put=r=>{if(r&&r.ok&&(r.type==='basic'||r.type==='cors')){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r};
  if(fresh){e.respondWith(fetch(e.request).then(put).catch(()=>caches.match(e.request)));return}
  e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(put).catch(()=>hit);return hit||net}))});

/* Fristen-Mitteilung im Hintergrund (installierte App, Android) */
async function dueNotify(){try{const c=await caches.open('safi-meta');const r=await c.match('due');if(!r)return;const d=await r.json();const t=new Date().toISOString().slice(0,10);if(d.shown===t||!(d.late+d.now))return;
  await self.registration.showNotification('SAFI – Fristen',{body:d.txt+(d.top&&d.top.length?'\n'+d.top.slice(0,3).join('\n'):''),tag:'safi-due',icon:'icons/icon-192.png',badge:'icons/icon-192.png'});d.shown=t;await c.put('due',new Response(JSON.stringify(d),{headers:{'Content-Type':'application/json'}}))}catch(e){}}
self.addEventListener('periodicsync',e=>{if(e.tag==='safi-due')e.waitUntil(dueNotify())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
