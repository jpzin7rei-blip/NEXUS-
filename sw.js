const CACHE='nexus-shell-v0424';
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('nexus-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 const isPage=req.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname==='/';
 event.respondWith((async()=>{
  try{
   const fresh=await fetch(isPage?new Request(req,{cache:'reload'}):req);
   if(fresh&&fresh.ok){const copy=fresh.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}
   return fresh;
  }catch(error){
   const hit=await caches.match(req);
   if(hit)return hit;
   if(isPage)return caches.match('./index.html');
   throw error;
  }
 })());
});
