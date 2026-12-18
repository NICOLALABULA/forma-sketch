const cacheName='forma5'
const assets=['./','./main.js','./quest.js','./icon.svg','./manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets.map(s=>new Request(new URL(s,self.location),{cache:'reload'}))))))
self.addEventListener('fetch',e=>{if([...assets,'./index.html'].some(s=>new URL(s,self.location).href===e.request.url))e.respondWith(fetch(e.request).catch(async()=>{const c=await caches.open(cacheName);return await c.match(e.request)||c.match('./')}))})
