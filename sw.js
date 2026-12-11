// Guarda a página para abrir sem rede (a lista partilhada vem do Firebase quando há sinal).
// A página vem SEMPRE da rede quando há rede; a cópia guardada só serve sem rede.
const C='bef-v34';
const PAGE=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(fetch(PAGE,{cache:'no-store'}).then(r=>r.ok&&caches.open(C).then(c=>c.put(PAGE,r))).catch(()=>{}))});
// apaga TODAS as cópias antigas (eram elas que traziam páginas velhas)
self.addEventListener('activate',e=>e.waitUntil((async()=>{const ks=await caches.keys();const old=ks.filter(k=>k!==C);await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const isPage=e.request.mode==='navigate'||/(\/|index\.html)$/.test(u.pathname);
  if(isPage){e.respondWith(fetch(u.href,{cache:'no-store',credentials:'same-origin'}).then(r=>{if(r.ok&&!u.search){const cp=r.clone();caches.open(C).then(c=>c.put(PAGE,cp))}return r})
    .catch(()=>caches.open(C).then(c=>c.match(PAGE)).then(r=>r||new Response('<meta charset=utf-8><p style="font:18px sans-serif;padding:20px">Sem rede. Tenta outra vez quando houver sinal.</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}}))));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request)).then(r=>r||Response.error())))});
