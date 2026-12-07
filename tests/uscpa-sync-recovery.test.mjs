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
