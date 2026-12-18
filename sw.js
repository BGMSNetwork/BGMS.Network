const V='cm-v3';
const CORE=['./','index.html','style.css','polish.css','premium.css','script.js','favicon.svg','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const put=(req,res)=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(x=>x.put(req,c))}return res};
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  if(new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));
    return;
  }
  // Картинки — из кэша; CSS/JS — сразу из кэша, но тихо обновляются в фоне
  const img=r.destination==='image';
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r).then(res=>put(r,res)).catch(()=>hit);
    return hit&&img?hit:(hit||net);
  }));
});
