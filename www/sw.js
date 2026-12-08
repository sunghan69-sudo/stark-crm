const CACHE="stark-crm-v104";
const ASSETS=["./","./index.html","./css/app.css?v=104","./js/01-core.js?v=104","./js/02-store.js?v=104","./js/03-views.js?v=104","./js/04-client.js?v=104","./js/05-products.js?v=104","./js/06-report.js?v=104","./js/07-import.js?v=104","./js/08-modules.js?v=104","./js/08-line.js?v=104","./js/09-boot.js?v=104","./manifest.webmanifest","./firebase-config.js","./vendor/firebase-app-compat.js","./vendor/firebase-auth-compat.js","./vendor/firebase-firestore-compat.js","./vendor/stark-ai.js","./vendor/jspdf.umd.min.js","./vendor/html2canvas.min.js","./icons/icon-192.png","./icons/icon-512.png","./logos/cathay.png","./logos/nanshan.png","./logos/esun.png","./logos/yuanta.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.includes("/media/")||u.pathname.includes("/proposals/files/")||u.pathname.includes("/proposals/models/"))return;
  // 網路優先，離線時用快取
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("./index.html"))));
});
