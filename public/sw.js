const version='eventprint-studio-0.3.0'
const files=['./','./index.html','./studio.css','./install.js','./projects.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('eventprint-studio-')&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return
 const file=files.find(f=>new URL(f,self.registration.scope).pathname===url.pathname)
 if(!file)return
 event.respondWith(caches.open(version).then(async cache=>(await cache.match(file))||fetch(event.request)))
})
