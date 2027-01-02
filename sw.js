const cacheName='uscpa-fluency-shell-v52-switch-steps1';
const paths=["./daily-steps.js?v=1","./fluency/daily-steps.js?v=1",'./study-switch.js','return-nav.js','./vocabulary/english.js','./vocabulary/catalog.js','./vocabulary/bank.js','./vocabulary/practice.js','./vocabulary/cpa.js','./vocabulary/cpa-explanations.js','./vocabulary/dictionary.js','./vocabulary/cpa-sentences.js','./vocabulary/insights.js','./vocabulary/LICENSE.md','./sync-reload-guard.js','./sync-adapter.js','./sync-merge.mjs','./cloud-sync.mjs','./','./index.html','./manifest.webmanifest','./uscpa-icon-180.png','./uscpa-icon-192.png','./uscpa-icon-512.png','./bridge.js','./english-lab/','./english-lab/index.html','./english-lab/sw.js','./fluency/','./fluency/index.html','./fluency/style.css','./fluency/style.css?v=29','./fluency/app.js','./fluency/material.js','./fluency/measurement.js','./fluency/studio.js','./fluency/talk.js','./fluency/scenes.js','./fluency/variation.js','./fluency/plan.js','./fluency/roadmap.js','./fluency/live.js','./fluency/conversation.js','./fluency/speaking-tools.js','./fluency/illustrations.js','./fluency/speech.js','./fluency/day.webp','./fluency/work.webp','./fluency/daily.js','./fluency/situational-english.js','./fluency/verb-meaning.js','./fluency/word-meaning.js','./fluency/scene-ja.js','./fluency/first-phrases.js','./fluency/context-ja.js','./fluency/course.js','./fluency/course-bank.js','./fluency/course-plan.js','./fluency/expressions.js','./fluency/verbs.js','./fluency/frames.js','./fluency/pairs.js','./fluency/phrasal.js','./fluency/sound.js','./fluency/replies.js','./fluency/situations.js','./fluency/spoken721.js','./fluency/word-lines.js'];
const shell=new Set(paths.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(paths.map(p=>new Request(p,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('uscpa-fluency-shell-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);u.search='';u.hash='';
 if(e.request.method!=='GET'||!shell.has(u.href))return;
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  try{
   const response=await fetch(e.request);
   if(response.ok){await cache.put(u.href,response.clone());return response}
   return await cache.match(u.href)||response;
  }catch(error){const offline=await cache.match(u.href);if(offline)return offline;throw error}
 })());
});
