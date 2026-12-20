/* Generated from the production build only. Never caches financial records. */
const VERSION = "0d1035a7ed3efdd336c7";
const ASSETS = ["assets/index-BeIu2VCN.css","assets/index-CxAupalG.js","icons/apple-touch-icon.png","icons/finance-192.png","icons/finance-512.png","icons/finance-maskable-512.png","index.html","manifest.webmanifest"];
const SCOPE = self.registration.scope;
const PREFIX = "personal-finance-shell:"+SCOPE+":";
const CACHE = PREFIX+VERSION;
const urls = ASSETS.map(path=>new URL(path,SCOPE).href);
const allowed = new Set(urls);
const entry = new URL("index.html",SCOPE).href;
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(urls.map(url=>new Request(url,{cache:"reload"})));
  })());
});
self.addEventListener("message",event=>{
  if(event.data?.type==="SKIP_WAITING")self.skipWaiting();
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin!==new URL(SCOPE).origin||!url.href.startsWith(SCOPE))return;
  // App uses no client-side URL routes. Serve the versioned shell only for entry paths.
  if(req.mode==="navigate"&&(url.pathname===new URL(SCOPE).pathname||url.pathname===new URL(entry).pathname)){
    event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(entry))||fetch(req)));
    return;
  }
  if(!allowed.has(url.href))return;
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(req))||fetch(req)));
});
