const version = 'gb-cobrinha-v1';
const root = self.registration.scope;
const files = ['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','maskable.png','apple.png'];
const urls = files.map(path => new URL(path,root).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(urls)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    const keys = await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('gb-cobrinha-') && k!==version).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  url.search = '';
  if(request.method!=='GET'||!urls.includes(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    try {
      const fresh=await fetch(request);
      if(fresh.ok){
        try {await cache.put(url.href,fresh.clone())}catch{}
        return fresh;
      }
      return (await cache.match(url.href))||fresh;
    }catch{
      return (await cache.match(url.href))||Response.error();
    }
  })());
});
