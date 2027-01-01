import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank,decks,sections,byId,normalize,viewCard} from '../fluency/course-bank.js';
import {spoken721} from '../fluency/spoken721.js';
import {pieces} from '../fluency/course.js';
import {planCourse,updated,retained,counts,linkScore,priorities} from '../fluency/course-plan.js';
import {mergeLearning} from '../sync-merge.mjs';

test('All ten speaking decks have the requested distinct targets and usable models',()=>{
 assert.deepEqual(sections.map(x=>decks[x.key].length),[721,50,1000,200,100,300,500,100,300,200]);
 assert.equal(bank.length,3471);
 assert.equal(byId.size,bank.length);
 for(const rows of Object.values(decks)){
  assert.equal(new Set(rows.map(c=>normalize(c.label))).size,rows.length);
  assert.equal(new Set(rows.map(c=>normalize(c.model))).size,rows.length);
  for(const c of rows){
   assert.ok(c.model&&c.label&&c.context);
   assert.doesNotMatch(c.model,/undefined|[\[\]~|]|  /);
   if(c.focus)for(let i=0;i<(c.variants?.length||1);i++){
    const v=viewCard(c,i),p=pieces(v);
    assert.ok(p,c.label+' in '+v.model);
    assert.equal(p.join(''),v.model);
    assert.equal(normalize(p[1]),normalize(c.focus));
   }
  }
 }
 assert.deepEqual(decks.word.map(x=>x.label),spoken721);
 assert.ok(decks.verb.every(c=>c.variants.length>=3));
 assert.ok(decks.sound.every(c=>c.tip&&c.focus));
 assert.ok(decks.reply.every(c=>c.cue&&c.alternatives.length===5));
 assert.ok(decks.phrase.every(c=>c.context&&c.alternatives.length===10));
});

test('Every situation has a setting, a task, an opening and two follow-ups',()=>{
 for(const [k,n] of [['life',60],['work',40]]){
  const groups=Map.groupBy(decks[k],r=>r.group);
  assert.equal(groups.size,n);
  for(const rows of groups.values()){
   assert.equal(new Set(rows.map(c=>c.context)).size,5);
   for(const c of rows){
    assert.ok(c.detail&&c.cue&&c.q1&&c.q2&&c.model.includes(c.detail));
    assert.equal(new Set([c.cue,c.q1,c.q2]).size,3);
    assert.ok(c.shot>=0&&c.shot<24);
   }
  }
 }
});

test('A hint or miss resets the streak; repeated early practice cannot inflate it',()=>{
 let rec=updated(null,2,'2026-12-23');
 assert.equal(rec.due,'2026-12-24');
 assert.equal(updated(rec,2,'2026-12-23'),rec);
 rec=updated(rec,2,'2026-12-24');
 assert.ok(retained(decks.word[0],rec));
 assert.equal(updated(rec,0,'2026-12-26'),rec);
 rec=updated(rec,1,rec.due);
 assert.equal(rec.streak,0);assert.equal(rec.due,'2026-12-28');
 assert.equal(updated(rec,7,rec.due),rec);
 assert.equal(retained(decks.word[0],rec),false);
 const v=decks.verb[0];
 assert.equal(v.label,'get');
 assert.equal(retained(v,{streak:5}),false);
 assert.equal(retained(v,{streak:6}),true);
 assert.equal(viewCard(v,4).model,"I'll get back to you.");
});
test('Overdue, weakest, then new; match real word practice without changing its schedule',()=>{
 const day='2026-12-23',one=decks.pair[0].id,two=decks.word[0].id,three=decks.work[0].id;
 const recs={[one]:{due:day,score:1},[two]:{due:day,score:0},[three]:{due:'2026-12-24',score:0}};
 const words=[{term:'INVOICE',studied:true,last:'again',due:1},{term:'never',studied:false,flagged:true}];
 const review={w:{c:{m:'speaking',word:{term:'get'}},streak:0}};
 const snapshot=JSON.stringify([words,review,recs]);
 const weights=priorities(words,review);
 assert.equal(weights.has('never'),false);
 assert.equal(linkScore(decks.pair.find(c=>c.focus==='issue an invoice'),weights),5);
 assert.equal(planCourse(recs,{day,size:5,weights})[2],decks.verb[0].id);
 assert.deepEqual(planCourse(recs,{day,onlyDue:true}),[two,one]);
 assert.deepEqual(planCourse(recs,{day,kind:'work',onlyDue:true}),[]);
 assert.equal(counts(recs,bank,day).due,2);
 assert.equal(JSON.stringify([words,review,recs]),snapshot);
});
test('Mix skills, avoid consecutive paraphrases, and make the end of each deck reachable',()=>{
 const day='2026-12-23',fresh=planCourse({},{size:10,day});
 assert.equal(new Set(fresh.map(id=>byId.get(id).kind)).size,10);
 for(const kind of Object.keys(decks)){
  const deck=decks[kind];
  const queue=planCourse({},{kind,size:10,day});
  assert.equal(new Set(queue).size,10);
  if(deck[0].group)assert.equal(new Set(queue.map(id=>byId.get(id).group)).size,10);
  if(['work','life'].includes(kind)){
   assert.equal(new Set(queue.slice(0,5).map(id=>byId.get(id).context)).size,5);
   assert.ok(new Set(queue.slice(0,5).map(id=>byId.get(id).area)).size>=4);
  }
  const rs=Object.fromEntries(deck.slice(1).map(c=>[c.id,{due:'2026-12-31'}]));
  assert.deepEqual(planCourse(rs,{kind,size:5,day}),[deck[0].id]);
 }
});
test('Two previously synced devices can add independent course records without changing older lessons',()=>{
 const before={state:{conversation:{minutes:10}}};
 const add=id=>({state:{...before.state,spokenCourse:{size:5,records:{[id]:updated(null,2,'2026-12-23')},run:null}}});
 const x=mergeLearning(before,add(bank[0].id),add(bank[1].id),'local','fluency');
 assert.deepEqual(x.conflicts,[]);
 assert.equal(Object.keys(x.value.state.spokenCourse.records).length,2);
 assert.equal(x.value.state.conversation.minutes,10);
});
test('The offline shell includes every speaking deck, imports and guides',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
 const sw=read('sw.js');
 for(const src of ['course.js','course-plan.js','course-bank.js']){
  assert.ok(sw.includes('./fluency/'+src));
  for(const [,dep] of read('fluency/'+src).matchAll(/from '\.\/([^']+)'/g))assert.ok(sw.includes('./fluency/'+dep.split('?')[0]));
 }
 const app=read('fluency/index.html').match(/src="\.\/app\.js\?v=(\d+)"/);
 assert.ok(app,'Versioned app entry point');
 assert.ok(sw.includes('./fluency/app.js'),'Current app entry in offline shell');
});
