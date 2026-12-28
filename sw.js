const F=["./","index.html","bot.js","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open("quiz").then(c=>c.addAll(F))));
self.addEventListener("fetch",e=>e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open("quiz").then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request))));
