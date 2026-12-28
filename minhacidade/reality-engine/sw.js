const version='reality22-lab-v5',local=['./','./manifest.webmanifest','./city-192.png','./city-512.png','./assets/grass.webp','./assets/leaves.webp','./assets/bark.webp','./assets/home1.glb','./assets/tree0.glb','./assets/office.glb','./assets/asphalt.webp','./assets/roof-normal.webp','./assets/apartments.glb','./assets/retail.glb','./assets/factory.glb','./assets/tree1.glb','./assets/brick.webp','./assets/concrete.webp','./assets/roof.webp','./assets/home2.glb','./assets/asphalt-normal.webp','./assets/home0.glb','./assets/sky.hdr'].map(p=>new URL(p,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(local)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('reality22-lab-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);url.search=''
 if(url.href===local[0]+'index.html')url.href=local[0]
 if(e.request.method!=='GET'||!local.includes(url.href))return
 e.respondWith((async()=>{
 const cache=await caches.open(version)
 try{
 const res=await fetch(e.request)
 if(res.ok&&!res.redirected){await cache.put(url.href,res.clone());return res}
 return await cache.match(url.href)||res
 }catch{return await cache.match(url.href)||Response.error()}
 })())
})
