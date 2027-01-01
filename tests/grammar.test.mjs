/* Offline regression checks for the grammar app. Run with node --test tests/grammar.test.mjs. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {lessons,chapters} from '../grammar/course.js';
import {cases} from '../grammar/cases.js';
import {icon,graph,scene,art,contrast,diagrams} from '../grammar/visual.js';
const read=p=>fs.readFileSync(new URL('../grammar/'+p,import.meta.url),'utf8');

test('Every lesson has an annotated model, unrevealed evidence and a spoken transfer task',()=>{
 assert.equal(lessons.length,120); assert.equal(new Set(lessons.map(x=>x.id)).size,120);
 assert.ok(chapters.every(c=>c.units.length===10));
 for(const l of lessons){
  assert.ok(l.parts.filter(p=>p.focus).length===1,l.id);
  assert.ok(l.parts.every(p=>p.role&&p.en));
  assert.ok(l.en&&l.sample&&l.task&&l.cue&&l.prompt&&l.rule&&l.compare&&l.alt&&l.ja);
  assert.ok(l.parts.length>=2);
  assert.ok(!/[\u200B-\u200D\uFEFF]/.test(JSON.stringify(l)));
 }
 for(const r of [...cases,...lessons]){
  assert.ok(r.meaning&&r.question&&r.right&&r.wrong&&r.right!==r.wrong&&r.why);
  assert.match(r.passage,/\[.+?\]/);
  assert.ok(['FAR','REG','TCP','AUD'].includes(r.subject));
 }
 for(const sub of ['FAR','REG','TCP','AUD'])assert.equal(cases.filter(c=>c.subject===sub).length,3);
});

function mount(snapshot=null){
 const els={},events={},memory=new Map();
 if(snapshot!==null)memory.set('grammar-lab-progress-v1',snapshot);
 function element(name){return els[name]??={innerHTML:'',insertAdjacentHTML(where,html){assert.equal(where,'beforeend');this.innerHTML+=html},focus(){},pause(){},remove(){},scrollIntoView(){},setAttribute(){},querySelector:element,addEventListener(k,cb){events[name+k]=cb}}}
 let now=Date.parse('2026-12-30T04:00:00Z');
 const ctx={
  chapters,lessons,cases,icon,graph,art,scene,contrast,diagrams,
  document:{querySelector:element,documentElement:{dataset:{}},addEventListener(k,cb){events[k]=cb}},
  window:{addEventListener(k,cb){events[k]=cb},scrollTo(){}},location:{hash:'',pathname:'/grammar/',search:'',replace(h){this.hash=h}},history:{replaceState(a,b,url){ctx.location.hash=new URL(url,'https://example.com').hash}},
  matchMedia:()=>({matches:false}),setInterval(){},navigator:{},setTimeout(){},clearTimeout(){},
  Date:class extends Date {constructor(...a){super(...(a.length?a:[now]))}static now(){return now}},
  localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>{assert.equal(k,'grammar-lab-progress-v1');memory.set(k,v)}}
 };
 const app=read('app.js').replace(/^import .*$/gm,'')+'\nthis.instance={state,validate,due,route,nextLesson,weak,complete,session,dayAt};';
 vm.runInNewContext(app,ctx);
 function go(hash){ctx.location.hash='#'+hash;events.hashchange();return html()}
 function click(a,n=''){const b={dataset:{do:a,v:String(n)},remove(){},setAttribute(){}};events.click({target:{closest:()=>b}});return html()}
 function html(){const out=element('#app').innerHTML;assert.doesNotMatch(out,/undefined|NaN/);return out}
 return {...ctx.instance,go,click,html,els,events,getSaved:()=>memory.get('grammar-lab-progress-v1'),advance:ms=>now+=ms,time:()=>now};
}
test('All 120 lesson flows and 252 independent practice items render, answer and save',()=>{
 const m=mount();const {go,click,state,validate}=m;
 for(const item of lessons){
  assert.match(go('lesson/'+item.id),/SCENE/);
  assert.match(click('next'),/BUILD/);
  item.parts.forEach((_,i)=>click('place',i));
  assert.match(click('check'),/例文と一致/);
  assert.match(click('next'),/USCPA ENGLISH/);
  assert.match(click('answer',0),/<mark>/);assert.match(click('next'),/SPEAK/);
  click('peek');click('rate',2);assert.ok(state.records[item.id].level===1);
  assert.match(go('done/'+item.id),/レッスン完了/);
  assert.ok(!go('read/'+item.id).includes(item.meaning));const answered=click('answer',1);assert.ok(answered.includes(item.meaning));assert.match(answered,/<mark>/);
  go('say/'+item.id);click('peek');assert.match(click('rate',1),/次の1問/);
 }
 for(const item of cases){go('case/'+item.id);assert.match(click('answer',2),/<mark>/)}
 for(const p of ['live/case','live/read','live/say','map','home','stats','guide'])assert.ok(go(p).length>800);
 assert.equal(state.log.length,372);validate(state);
 assert.equal(mount(m.getSaved()).state.log.length,372);
});
test('Incorrect order, saved place, missed item, due-first review and interval progression',()=>{
 let m=mount();m.go('lesson/base-1');m.click('next');m.click('place',2);m.click('place',0);m.click('place',1);
 assert.match(m.click('check'),/もう一度/);
 m=mount(m.getSaved());assert.match(m.go('lesson/base-1'),/BUILD/);
 const {go,click,state}=m;const read=()=>state.records['base-1'];
 const build=()=>{[0,1,2].forEach(i=>click('place',i));click('check');click('next')};
 build();click('answer',1);click('next');click('peek');click('rate',2);
 assert.equal(read().due-m.time(),600000);assert.equal(m.due().length,0);
 m.advance(600001);assert.equal(m.nextLesson().id,'base-1');
 for(const days of [1,3,7,14,30,60,60]){
  assert.match(go('lesson/base-1'),/SPEAK/);click('peek');click('rate',2);click('answer',0);click('next');build();
  assert.equal(read().due,m.dayAt(days));m.advance(read().due-m.time()+1);
 }
 assert.equal(m.weak(lessons[0]),false);
});
test('Offline app manifest and service worker do not affect other applications',async()=>{
 const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.scope,'./');assert.equal(m.start_url,'./');assert.equal(m.id,'./');
 const names=[],handlers={},cache={addAll:async reqs=>{for(const r of reqs){const path=new URL(r.url).pathname;assert.ok(path==='/study-switch.js'||path.startsWith('/grammar/'));const p=path==='/study-switch.js'?'../study-switch.js':path.slice('/grammar/'.length);assert.ok(read(p||'index.html').length)}}};
 const ctx={URL,Request,self:{registration:{scope:'https://example.com/grammar/'},addEventListener:(k,f)=>handlers[k]=f,skipWaiting(){},clients:{claim(){}}},caches:{open:async()=>cache,keys:async()=>['grammar-lab-shell-old','uscpa-fluency-shell','study-os-v1'],delete:t=>names.push(t)}};
 vm.runInNewContext(read('sw.js'),ctx);
 await handlers.install({waitUntil:x=>x});await handlers.activate({waitUntil:x=>x});assert.deepEqual(names,['grammar-lab-shell-old']);
 handlers.fetch({request:new Request('https://example.com/other/'),respondWith(){assert.fail()}});
});
test('Storage protection, bookmarks, validation and keyword lookup',()=>{
 const m=mount();m.click('mark','time-7');assert.ok(m.state.marks.includes('time-7'));
 m.go('map');m.events['#appinput']({target:{id:'search',value:'unless'}});assert.match(m.els['#results'].innerHTML,/if-5/);
 assert.throws(()=>m.validate({v:1,log:[]}));
 const protectedApp=mount('{');protectedApp.go('lesson/time-7');assert.equal(protectedApp.getSaved(),'{');
});
test('20 visual contrasts, all variants, and no scoring on preview',()=>{
 const m=mount();assert.equal(diagrams.length,20);
 for(const d of diagrams){
  const html=m.go('visual/'+d.no);
  assert.ok(html.includes('data-diagram="'+d.no+'"'));
  assert.ok(html.includes('href="#lesson/'+lessons[d.no-1].id+'"'));
  const variants=new Set();
  for(let j=0;j<d.count;j++){
   const svg=contrast(d.no,j);
   assert.equal(svg.match(/aria-pressed="true"/g).length,1);
   assert.doesNotMatch(svg,/undefined|NaN/);
   variants.add(svg.match(/<p lang="en">([^<]+)/)[1]);
  }
  assert.equal(variants.size,d.count);
 }
 assert.equal(m.getSaved(),undefined);
 assert.ok(contrast(89,0).includes('class="hit">3</span>'));
 assert.ok(!contrast(89,1).includes('class="hit">3</span>'));
 assert.equal(Object.keys(m.state.sessions).length,0);
});
test('Switching back from another lab selects the last unfinished lesson',()=>{
 const m=mount();m.go('lesson/base-1');m.click('next');
 const back=mount(m.getSaved());
 assert.match(back.go('continue'),/BUILD/);
 assert.equal(back.state.sessions['base-1'].pos,1);
 assert.match(mount().go('continue'),/今日のレッスン/);
});
