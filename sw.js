// SITUNAS 2.8.1 — no API, session, document or scanner caching.
const PREFIX='situnas-public:'+self.registration.scope+':';
const CACHE=PREFIX+'2.8.1';
const assets=['offline.html','index.html','icons/icon-192.png','icons/icon-512.png','icons/icon-180.png','icons/maskable-512.png','manifest.webmanifest'];
const url=p=>new URL(p,self.registration.scope).href;
const allowed=new Set(assets.map(url));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(assets.map(p=>new Request(url(p),{cache:'reload',credentials:'omit'})));})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('message',e=>{if(e.data?.type==='SITUNAS_ACTIVATE_UPDATE'&&e.source?.url?.startsWith(self.registration.scope))self.skipWaiting();});
self.addEventListener('fetch',e=>{const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 if(r.mode==='navigate'&&[url(''),url('index.html'),url('scanner.html')].includes(r.url)){e.respondWith((async()=>{try{return await fetch(r,{cache:'no-store'});}catch(_){return (await caches.open(CACHE)).match(url('offline.html'));}})());return;}
 if(allowed.has(r.url)&&!r.headers.has('Authorization'))e.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(r.url))||fetch(r,{cache:'no-store'});})());
});
