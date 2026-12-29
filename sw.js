"use strict";
const CACHE="rainfusion-zambia-v4-10";
const ASSETS=["./","./index.html","./style.css","./app.js","./v4-radar.js","./rain-24h.js","./analytics-config.js","./analytics.js","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png"];

self.addEventListener("install",event=>
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(ASSETS))
      .then(()=>self.skipWaiting())
  )
);

self.addEventListener("activate",event=>
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  )
);

self.addEventListener("fetch",event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=="GET" || url.origin!==self.location.origin) return;

  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try {
      const fresh=await fetch(request,{cache:"no-store"});
      if(fresh.ok) await cache.put(request,fresh.clone());
      return fresh;
    } catch(error) {
      const saved=await cache.match(request);
      if(saved) return saved;
      if(request.mode==="navigate") {
        const home=await cache.match("./index.html");
        if(home) return home;
      }
      throw error;
    }
  })());
});

self.addEventListener("notificationclick",event=>{
  event.notification.close();
  event.waitUntil(
    clients.matchAll({type:"window",includeUncontrolled:true})
      .then(list=>list.length ? list[0].focus() : clients.openWindow("./"))
  );
});
