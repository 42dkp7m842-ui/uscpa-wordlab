import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeLearning,projectForSync,withDeviceSession} from '../sync-merge.mjs';
const session='uscpa-wordlab-study-session-v2',contexts='uscpa-wordlab-study-contexts-v3';
const state={words:[{id:'a',term:'asset'}],progress:{a:{last:'good'}}};
const data=(index,more={})=>({state,extras:{[session]:{index},[contexts]:{queue:index},retention:.9,...more}});
test('old and new devices with different queues do not conflict',()=>{
 const b=projectForSync('uscpa',data(0)),l=projectForSync('uscpa',data(1)),r=projectForSync('uscpa',data(2));
 assert.deepEqual(b,l);assert.deepEqual(l,r);assert.equal(mergeLearning(b,l,r).conflicts.length,0);
 assert.deepEqual(withDeviceSession('uscpa',r,data(1)),data(1));
});
test('actual study progress remains in the synchronized state',()=>{
 const b=projectForSync('uscpa',data(0));
 const l={...b,state:{...state,progress:{...state.progress,b:{last:'hard'}}}};
 const r={...b,state:{...state,words:[...state.words,{id:'c',term:'cash'}]}};
 const result=mergeLearning(b,l,r);
 assert.equal(result.conflicts.length,0);
 assert.equal(result.value.state.words.length,2);
 assert.equal(result.value.state.progress.b.last,'hard');
});
test('explicit conflict choice preserves nonconflicting data',()=>{
 const base={state:{words:[{id:'a',term:'asset',ja:'資産'}],progress:{}}};
 const l={state:{words:[{id:'a',term:'asset',ja:'資産A'},{id:'b',term:'cash'}],progress:{b:{last:'good'}}}};
 const r={state:{words:[{id:'a',term:'asset',ja:'資産B'},{id:'c',term:'equity'}],progress:{c:{last:'hard'}}}};
 for(const [prefer,expected] of [['local','資産A'],['remote','資産B']]){
  const x=mergeLearning(base,l,r,prefer);assert.equal(x.conflicts.length,1);assert.equal(x.value.state.words.find(w=>w.id==='a').ja,expected);assert.equal(x.value.state.words.length,3);assert.equal(Object.keys(x.value.state.progress).length,2);
 }
});
test('other apps unaffected',()=>{for(const scope of ['english','fluency','theory']){const a=data(1);assert.strictEqual(projectForSync(scope,a),a);assert.strictEqual(withDeviceSession(scope,a,data(2)),a);}});

const event=(at,rating)=>({at,rating,mode:'all',direction:'en-ja',interval:1});
const review=(at,rating,log,extra={})=>({updated:at,last:rating,reps:rating==='good'?1:0,interval:at/1000,due:at+60000,fsrs:{s:at/1000,d:5,reviewedAt:at},fsrsLog:log,...extra});
const wrapReview=p=>({state:{words:[],progress:{w:p}},extras:{}});
test('concurrent reviews retain both events and the latest complete FSRS schedule',()=>{
 const a=event(1000,'good'),b=event(2000,'again'),c=event(3000,'hard');
 const base=review(1000,'good',[a]),local=review(2000,'again',[a,b],{againCount:1,missDates:[2000]}),remote=review(3000,'hard',[a,c],{hardCount:1,missDates:[3000]});
 const m=mergeLearning(wrapReview(base),wrapReview(local),wrapReview(remote),'local','uscpa');
 assert.deepEqual(m.conflicts,[]);assert.equal(m.reviewMerges.length,1);
 const p=m.value.state.progress.w;
 for(const k of ['updated','last','reps','interval','due','fsrs'])assert.deepEqual(p[k],remote[k]);
 assert.deepEqual(p.fsrsLog,[a,b,c]);assert.deepEqual(p.missDates,[2000,3000]);assert.equal(p.againCount,1);assert.equal(p.hardCount,1);
 const retry=mergeLearning(wrapReview(remote),m.value,wrapReview(remote),'local','uscpa');assert.deepEqual(retry.value,m.value);
 const reversed=mergeLearning(wrapReview(base),wrapReview(remote),wrapReview(local),'local','uscpa');assert.deepEqual(reversed.value,m.value);
});
test('concurrent misses of same rating add independently without duplicating shared history',()=>{
 const a=event(1000,'again'),b=event(2000,'again'),c=event(3000,'again');
 const base=review(1000,'again',[a],{againCount:1}),l=review(2000,'again',[a,b],{againCount:2}),r=review(3000,'again',[a,c],{againCount:2});
 const p=mergeLearning(wrapReview(base),wrapReview(l),wrapReview(r),'local','uscpa').value.state.progress.w;
 assert.equal(p.againCount,3);assert.deepEqual(p.fsrsLog,[a,b,c]);
});
test('ambiguous same-time review remains a manual whole-record conflict',()=>{
 const a=event(1000,'good'),b=event(2000,'again'),c=event(2000,'hard');
 const base=review(1000,'good',[a]),l=review(2000,'again',[a,b]),r=review(2000,'hard',[a,c]);
 const m=mergeLearning(wrapReview(base),wrapReview(l),wrapReview(r),'remote','uscpa');
 assert.deepEqual(m.conflicts,['state.progress.w']);assert.deepEqual(m.value.state.progress.w,r);
});
test('other scopes still report same-word review conflicts',()=>{
 const a=event(1000,'good'),b=event(2000,'again'),c=event(3000,'hard');
 const m=mergeLearning(wrapReview(review(1000,'good',[a])),wrapReview(review(2000,'again',[a,b])),wrapReview(review(3000,'hard',[a,c])),'local','english');
 assert.ok(m.conflicts.length>0);assert.deepEqual(m.reviewMerges,[]);
});
