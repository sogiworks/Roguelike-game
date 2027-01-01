const prefix='chronolith:'+self.registration.scope;
const version=prefix+'@012-b8dee8d53f00';
const url=name=>new URL(name,self.registration.scope).href;
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(url);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version);
 await c.addAll(files.map(f=>new Request(f,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const names=await caches.keys();
 for(const id of names)if(id.startsWith(prefix+'@')&&id!==version)await caches.delete(id);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 let u=new URL(e.request.url);u.search='';u.hash='';
 const key=u.href===self.registration.scope?files[0]:u.href;
 if(!files.includes(key))return;
 e.respondWith((async()=>{
  const c=await caches.open(version);
  const saved=await c.match(key);
  if(key===files[0]&&e.request.mode==='navigate'&&self.navigator.onLine!==false){
   try{
    const fresh=await fetch(e.request,{cache:'no-cache'});
    if(fresh.ok&&fresh.type==='basic'&&fresh.headers.get('content-type')?.includes('text/html')){
     try{await c.put(key,fresh.clone())}catch{}
     return fresh
    }
   }catch{}
  }
  return saved||fetch(e.request)
 })())
});
