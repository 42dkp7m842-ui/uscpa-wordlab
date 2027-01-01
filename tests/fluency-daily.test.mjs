import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {topics} from '../fluency/scenes.js';
import {dailyTopics,schedule,roadmap} from '../fluency/roadmap.js';
import {todayPlan,dailyHome} from '../fluency/daily.js';
import {bank,byId,viewCard} from '../fluency/course-bank.js';
import {updated} from '../fluency/course-plan.js';
import {taskJa} from '../fluency/course.js';
import {contextJa,turnsJa,soundJa} from '../fluency/context-ja.js';
import {starterIds,phraseJa} from '../fluency/first-phrases.js';
import {sceneJa} from '../fluency/scene-ja.js';
import {localDay} from '../fluency/measurement.js';

const at=day=>new Date(day+'T12:00:00').getTime();
const day='2027-02-10',tomorrow='2027-02-11';
const empty=(minutes=10)=>({conversation:{records:{},log:[],minutes},spokenCourse:{records:{}}});
const grade=(state,date,score)=>{
  const d=state.conversation,rs=state.spokenCourse.records;
  const p=todayPlan(state,date);
  for(const id of p.ids)rs[id]=updated(rs[id],score,date);
  for(const id of p.talkIds){
    const old=d.records[id];
    d.records[id]={...schedule(old,score,score,date),blindDone:!!old?.blindDone||p.blind};
    d.log.push({id,review:!!old,at:at(date),first:score,second:score});
  }
};
test('A new learner sees one starting action, three ordered warm-ups and one conversation',()=>{
  const p=todayPlan({},day);
  assert.deepEqual([p.minutes,p.weekly,p.action,p.cardTotal,p.talkTotal],[10,5,'card',3,1]);
  assert.deepEqual(p.talkIds,['rain']);
  assert.deepEqual(p.ids.map(id=>byId.get(id).model),["I'd love to.","I've got plans tonight.","Would Friday work for you?"]);
  assert.equal(dailyHome({}).match(/data-a="guided"/g).length,1);
  for(const t of topics)assert.ok(dailyHome({}).includes(t.title));
});
test('Time settings cap reviews plus new content, including catch-up after a break',()=>{
  for(const [n,c,t] of [[5,0,1],[10,3,1],[15,3,2],[20,3,3]]){
    const s=empty(n);
    const overdue={due:'2026-01-01',day:'2025-12-31',count:1,streak:0,score:0};
    for(const topic of topics)s.conversation.records[topic.id]=overdue;
    for(const k of bank.slice(0,10))s.spokenCourse.records[k.id]=overdue;
    const before=structuredClone(s),p=todayPlan(s,day);
    assert.deepEqual([p.cardTotal,p.cardReviews,p.talkTotal,p.talkReviews],[c,c,t,t]);
    assert.equal(dailyTopics(n),t);
    assert.ok(roadmap(s.conversation,true).includes('会話'+t+'テーマ'));
    assert.deepEqual(s,before);
    grade(s,day,1);
    assert.equal(todayPlan(s,day).action,'done');
  }
});
test('Paused cards come first and the daily lesson does not consume a separate manual set',()=>{
  const s=empty(),[a,b,c]=starterIds.rain;
  s.spokenCourse.run={ids:[a],i:0,ratings:[]};
  s.spokenCourse.guided={ids:[c],i:0,shown:true,hint:true};
  const p=todayPlan(s,day);
  assert.ok(p.resumed);assert.equal(p.ids[0],c);
  assert.ok(!p.ids.includes(a));assert.ok(p.ids.includes(b));assert.equal(new Set(p.ids).size,3);
  s.spokenCourse.records[c]=updated(null,0,day);
  assert.equal(todayPlan(s,day).resumed,false);
  assert.equal(todayPlan(s,day).cardDone,1);
});
test('Days roll over locally and recorded topics and expressions are never charged twice',()=>{
  const s=empty(),date=localDay();
  grade(s,date,2);
  const d=s.conversation;
  d.log.push({...d.log[0]});
  assert.equal(todayPlan(s,date).action,'done');
  assert.doesNotMatch(dailyHome(s),/data-a="guided"/);
  assert.match(dailyHome(s),/今日はここまで/);
  d.minutes=15;
  assert.deepEqual(todayPlan(s,date).talkIds,['repeat']);
  const next=d.records.rain.due;
  assert.equal(todayPlan(s,next).cardDone,0);
  assert.equal(todayPlan(s,next).talkIds[0],'rain');
  assert.equal(todayPlan(s,next).cardReviews,3);
});
test('A paused conversation resumes before new cards without reversing already finished steps',()=>{
  const s=empty();
  s.conversation.session={ids:['repeat'],i:0,step:3,guided:true};
  const p=todayPlan(s,day);
  assert.equal(p.action,'talk');assert.equal(p.talkIds[0],'repeat');
  for(const id of p.ids)s.spokenCourse.records[id]=updated(null,1,day);
  assert.equal(todayPlan(s,day).talkFirst,false);
  assert.equal(todayPlan(s,day).action,'talk');
});
test('Two difficult rounds ending in a review allow a new topic without deleting the due review',()=>{
  const s=empty();
  grade(s,day,1);
  assert.equal(todayPlan(s,tomorrow).talkIds[0],'rain');
  grade(s,tomorrow,0);
  const p=todayPlan(s,'2027-02-12');
  assert.equal(p.mix,true);
  assert.deepEqual(p.talkIds,['repeat']);assert.deepEqual(p.ids,starterIds.repeat);
  grade(s,'2027-02-12',1);
  assert.equal(todayPlan(s,'2027-02-13').talkIds[0],'rain');
  assert.equal(s.conversation.records.rain.due,'2027-02-12');
});
test('An unseen conversation does not give away its subject in the daily warm-up',()=>{
  const s=empty();
  grade(s,day,2);grade(s,tomorrow,2);
  const p=todayPlan(s,s.conversation.records.rain.due);
  assert.ok(p.blind);assert.equal(p.talkIds[0],'rain');
  assert.ok(p.ids.every(id=>!starterIds.rain.includes(id)));
});
test('Move on to other decks, wait when everything is scheduled, never schedule early',()=>{
  const s=empty(5),future={day:'2027-02-09',due:tomorrow,streak:2,score:2,count:2};
  for(const id of phraseJa.keys())s.spokenCourse.records[id]=future;
  for(const t of topics)s.conversation.records[t.id]=future;
  const p=todayPlan(s,day);
  assert.equal(p.action,'card');assert.equal(p.ids.length,3);
  assert.equal(p.talkTotal,0);
  assert.ok(p.ids.every(id=>!phraseJa.has(id)));
  for(const c of bank)s.spokenCourse.records[c.id]=future;
  assert.equal(todayPlan(s,day).action,'done');
});
test('Japanese prompts cover all ten decks, 54 starter cards, both turn variants, and 18 trials',()=>{
  const ja=/[ぁ-んァ-ン一-龥]/;
  assert.equal(phraseJa.size,54);
  for(const t of topics){
    assert.equal(starterIds[t.id].length,3);
    for(const id of starterIds[t.id]){
      assert.equal(byId.get(id).kind,'phrase');
      assert.match(phraseJa.get(id).ja,ja);assert.match(phraseJa.get(id).tip,ja);
    }
    for(let i=0;i<3;i++)for(const branch of [0,1]){
      const j=sceneJa(t.id,i,branch);
      for(const key of ['line','reply','next','finish','point'])assert.match(j[key],ja,t.id+' '+key);
    }
    for(const key of ['line','reply'])assert.match(sceneJa(t.id,3)[key],ja,t.id);
  }
  for(const c of bank){
    if(c.kind==='life'||c.kind==='work')assert.match(turnsJa[c.cue],ja);
    if(c.kind==='sound')assert.match(soundJa[c.tip],ja);
    assert.ok(contextJa[c.kind==='reply'?c.cue:c.context],c.id);
    for(let i=0;i<(c.variants?.length||1);i++)assert.match(taskJa(viewCard(c,i)),ja,c.id);
  }
});
test('Daily manual, display version and offline shell agree',()=>{
  const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
  const index=read('fluency/index.html'),sw=read('sw.js');
  assert.match(index,/英語で会話練習 v29/);
  assert.match(index,/最初の1日　10分でここまで/);
  assert.match(index,/style.css\?v=29/);
  assert.match(sw,/uscpa-fluency-shell-v46-responsive/);
  assert.match(index,/2027年1月1日 更新 · v32/);
  for(const name of ['daily','situational-english','context-ja','scene-ja','first-phrases'])assert.ok(sw.includes('./fluency/'+name+'.js'));
});
