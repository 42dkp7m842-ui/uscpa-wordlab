const VERSION='grammar-lab-shell-20270102.2-steps1';
const ASSETS=["./daily-steps.js?v=1",'../study-switch.js','./','index.html','app.js','course.js','cases.js','visual.js','style.css','icon.svg','apple-touch-icon.png','icon-192.png','icon-512.png','stories.webp','manifest.webmanifest'];
const paths=new Set(ASSETS.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install', event=>event.waitUntil((async()=>{
 const c=await caches.open(VERSION);
 await c.addAll([...paths].map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate', event=>event.waitUntil((async()=>{
 const names=await caches.keys();
 await Promise.all(names.filter(k=>k.startsWith('grammar-lab-shell-')&&k!==VERSION).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);u.search='';u.hash='';
 if(e.request.method!=='GET'||!paths.has(u.href))return;
 e.respondWith(caches.open(VERSION).then(async c=>(await c.match(u.href))||fetch(e.request)));
});
