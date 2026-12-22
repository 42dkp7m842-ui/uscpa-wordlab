import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {topics} from '../fluency/scenes.js';
import {units} from '../fluency/material.js';
import {variations} from '../fluency/variation.js';
import {buildSession,linkedWords} from '../fluency/plan.js';
import {forecast,milestones,isTrial,pace,courseMap,schedule} from '../fluency/roadmap.js';

const practice=runInNewContext(readFileSync(new URL('../vocabulary/practice.js',import.meta.url),'utf8')+'\nLabPractice');
test('Each topic holds back a new situation and varies all three follow-ups',()=>{
  for(const t of topics){
    const v=variations[t.id];
    assert.equal(v.turns.length,t.scenes.length);
    assert.ok(v.casual&&v.polite&&v.tip&&v.trial.context&&v.trial.reply);
    t.scenes.forEach((s,i)=>{
      assert.notEqual(s.line,v.trial.line);
      assert.notEqual(s.next,v.turns[i][0]);
      assert.ok(v.turns[i].every(Boolean));
    });
  }
  assert.equal(isTrial({count:1}),false);
  assert.equal(isTrial({count:2}),true);
  assert.equal(isTrial({count:6,blindDone:true}),false);
});
test('Practice does not count as mastery and misses reopen a milestone',()=>{
  const rows=Object.fromEntries(topics.map(t=>[t.id,{streak:1,count:4}]));
  assert.deepEqual(milestones(rows).map(x=>x.count),[0,0,0]);
  for(const r of Object.values(rows))r.streak=2;
  assert.deepEqual(milestones(rows).map(x=>x.count),[6,12,0]);
  for(const r of Object.values(rows))r.blindDone=true;
  assert.deepEqual(forecast(rows),[0,0,0]);
  rows.rain={...rows.rain,...schedule(rows.rain,2,1,'2026-12-23')};
  assert.deepEqual(milestones(rows).map(x=>x.count),[5,11,17]);
});
test('Forecast simulates due dates, respects a completed day and never edits saved records',()=>{
  const rows={},opts={minutes:10,weekly:5,day:'2026-12-23'};
  assert.deepEqual(forecast(rows,opts),[10,27,55]);
  const firstDay={rain:schedule(null,2,2,opts.day),repeat:schedule(null,2,2,opts.day)};
  assert.deepEqual(forecast(firstDay,{...opts,today:2}),[10,27,55]);
  assert.ok(forecast(firstDay,opts)[0]<10);
  assert.ok(forecast(rows,{...opts,weekly:7})[0]<10);
  assert.ok(forecast(rows,{...opts,minutes:5})[0]>10);
  assert.deepEqual(rows,{});
  const graded={rain:{due:'2027-02-01',count:1,streak:1}};
  assert.ok(forecast(graded,opts)[0]>=41);
  assert.equal(graded.rain.count,1);
});
test('Actual pace waits for distinct days and successes, ignores future and stale events',()=>{
  const day='2026-12-23',at=new Date(day+'T12:00:00').getTime(),D=86400000;
  const row=d=>({id:'rain',at:at-d*D,first:2,second:2});
  assert.equal(pace([row(0),row(1),row(2)],day).ready,false);
  assert.equal(pace([row(7),row(7),row(1)],day).ready,false);
  const p=pace([row(-1),row(1),row(2),row(8),row(45),{...row(4),first:1}],day);
  assert.deepEqual(p,{span:28,days:4,success:3,attempts:4,today:0,ready:true});
  assert.equal(forecast({},{observed:p,day})[0],null); // Outside the one-year window.
  const common=pace([row(1),row(2),row(3),row(4),row(6),row(8)],day);
  assert.ok(forecast({},{observed:common,day})[0]>10);
});
test('Course progress excludes word handoffs and non-speaking work',()=>{
  const map=courseMap(units,{a:{c:{m:'speaking',u:0}},b:{c:{m:'speaking',u:1,word:{term:'one'}}},c:{c:{m:'grammar',u:2}}});
  assert.match(map,/A1　1 \/ 4/);
  assert.match(map,/次へ　be動詞と状態/);
});
test('Word tasks follow each last review, with text and audio fallbacks',()=>{
  const {choose,cap}=practice,p={last:'good'};
  assert.equal(choose(null,'en-ja',true,true),'en-ja');
  assert.equal(choose(p,'en-ja',true,true),'context');
  assert.equal(choose(p,'en-ja',false,true),'ja-en');
  assert.equal(choose(p,'context',true,true),'listen');
  assert.equal(choose(p,'listen',true,true),'en-ja');
  assert.equal(choose(p,'ja-en',true,false),'en-ja');
  assert.equal(choose({last:'hard'},'context',true,true),'context');
  assert.equal(choose({last:'again'},'context',true,true),'en-ja');
  assert.equal(cap(10),24);
});
test('24-hour recall excludes first views, same-day retries and outside dates',()=>{
  const now=Date.now(),D=86400000;
  const row=(d,rating='good')=>({at:now-D*d,id:'a',rating,direction:'en-ja'});
  const events=[row(35),row(30),row(2,'again'),row(1.99),{...row(0),mode:'cloze'}, {...row(1),id:'b'}];
  const report=practice.delayed(events,new Set(['a']),now);
  assert.equal(report.n,2);
  assert.equal(report.ok,1);
  assert.equal(report.byMode.context.ok,1);
});
test('Training draws from the integrated bank, prioritizes due/weak items without repeats',()=>{
  const words=[{id:'x',term:'Check',ja:'確認',subjects:['GENERAL']},{id:'y',term:'Sales',ja:'売上',subjects:['FAR']},{id:'z',term:'  check',ja:'確認'}];
  const source={words,progress:{x:{last:'hard',updated:10},y:{last:'again',updated:8}}};
  const linked=linkedWords(source,{hydrate:x=>x,active:x=>x.words},[],new Map(),new Map());
  assert.equal(linked.length,2);
  const key=c=>JSON.stringify([c.m,c.u,c.word?.term||'']);
  const target={m:'reading',u:1},later={m:'grammar',u:0};
  const state={minutes:10,level:'A1',measurements:[],log:[],review:{
    [key(target)]:{c:target,due:1},[key(later)]:{c:later,due:500}
  }};
  const cards=buildSession({state,words:linked,key,units,now:50});
  assert.equal(cards.length,5);
  assert.equal(cards[0].m,'reading');
  assert.equal(cards[1].word.term,'Sales');
  assert.equal(cards.some(c=>key(c)===key(later)),false);
  assert.equal(cards.some(c=>c.m==='listening'&&c.u===1),false);
  assert.equal(new Set(cards.map(key)).size,cards.length);
});
