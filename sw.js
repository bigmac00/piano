/* Mon Piano : internet d'abord (pour avoir la dernière version), copie locale sinon. */
const CACHE='mon-piano-v1',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mon-piano-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const key=r.mode==='navigate'?'./':r;
  const saved=()=>caches.match(key,{ignoreSearch:true});
  const net=fetch(r,{cache:'no-cache'}).then(async x=>{if(x.ok){const c=await caches.open(CACHE);await c.put(key,x.clone());}return x;});
  e.waitUntil(net.catch(()=>{}));
  /* Wi-Fi très lent : au bout de 4 secondes, on ouvre la copie locale */
  const slow=new Promise(ok=>setTimeout(ok,4000)).then(saved).then(x=>x||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>saved()).then(x=>x||Response.error()));
});
