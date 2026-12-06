const CACHE='memento-yuch-v13-20261206';
const BASE=self.registration.scope;
const ROOT=new URL('./',BASE).href;
const DOC=new URL('index.html',BASE).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const response=await fetch(DOC,{cache:'no-store'});
  if(!response.ok) throw Error('Cannot precache index.html');
  await cache.put(DOC,response.clone());
  await cache.put(ROOT,response.clone());
  await Promise.allSettled(['manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'].map(path=>cache.add(new URL(path,BASE).href)));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('memento-yuch-')&&k!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
  (await self.clients.matchAll()).forEach(client=>client.postMessage({cached:true}));
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(new URL(request.url).origin!==self.location.origin)return;
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try {
        const response=await fetch(request,{cache:'no-store'});
        if(response.ok){await cache.put(DOC,response.clone());await cache.put(ROOT,response.clone());}
        return response;
      } catch(err){return await cache.match(DOC)||Response.error();}
    })());
  }else{
    event.respondWith((async()=>await caches.match(request)||await fetch(request))());
  }
});
