// Retire the old PWA shell without deleting learning records or unrelated caches.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const names=await caches.keys();
 await Promise.all(names.filter(name=>name.startsWith('english-lab-shell-')).map(name=>caches.delete(name)));
 await self.registration.unregister();
})()));
