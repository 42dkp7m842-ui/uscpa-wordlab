import test from 'node:test';
import assert from 'node:assert/strict';
import {plan,schedule} from '../fluency/talk.js';
import {topics} from '../fluency/scenes.js';
test('Three independent scenes for every stable topic ID',()=>{
  assert.equal(new Set(topics.map(t=>t.id)).size,18);
  for(const t of topics){
    assert.equal(new Set(t.scenes.map(c=>c.line)).size,3);
    for(const c of t.scenes){
      assert.equal(c.strip.split('|').length,3);
      assert.ok(c.reply.toLowerCase().includes(c.phrase.toLowerCase()));
    }
    for(const c of t.scenes)for(const k of ['place','context','goal','line','reply','next','finish','strip','easy','phrase','meaning'])assert.ok(c[k].trim());
  }
});
test('Overdue first, then fresh, never future',()=>{
  const records={rain:{due:'2027-03-10'},repeat:{due:'2027-03-02'},help:{due:'2027-03-01'}};
  assert.deepEqual(plan(records,3,'2027-03-02'),{due:2,ids:['help','repeat','curious']});
  assert.equal(plan(records,1,'2027-03-02').ids.length,1);
});
test('Both turns matter and intervals use local dates',()=>{
  let r;
  for(const expected of [1,3,7,14,30,30]){
    r=schedule(r,2,2,'2026-12-31');
    assert.equal(r.due,'2027-01-'+String(expected).padStart(2,'0'));
  }
  assert.equal(schedule(r,1,2,'2027-01-01').streak,0);
  assert.equal(schedule(r,2,0,'2027-01-01').due,'2027-01-02');
});
