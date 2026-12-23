import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {topics} from '../fluency/scenes.js';
import {units} from '../fluency/material.js';
import {picture} from '../fluency/illustrations.js';
import {starterIds} from '../fluency/first-phrases.js';
import {bank,byId,decks,viewCard} from '../fluency/course-bank.js';
import {todayPlan} from '../fluency/daily.js';
import {createTalk} from '../fluency/talk.js';
import {createCourse} from '../fluency/course.js';
import {situationsById,showJapanese,showEasy,usage,easyPrompt,meaningOf,tasks,cueHelp,speakingPrompts} from '../fluency/situational-english.js';

const jp=/[\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Han}]/u;
function english(s,label){
  assert.equal(typeof s,'string',label);
  assert.match(s,/[a-z]/i,label);
  assert.doesNotMatch(s,jp,label);
  assert.doesNotMatch(s,/undefined|\[object Object\]/,label);
}
function noVisibleJapanese(html,label){
  assert.doesNotMatch(html,/<details[^>]*class="lang-help"[^>]* open/,label);
  english(html.replace(/<details[^>]*class="lang-help"[^>]*>.*?<\/details>/gs,''),label);
}

test('The daily 54 each have a situation, a change to make and two optional Japanese prompts',()=>{
  assert.equal(situationsById.size,54);
  assert.deepEqual(new Set(situationsById.keys()),new Set(Object.values(starterIds).flat()));
  for(const [id,scene] of situationsById){
    const c=byId.get(id);
    assert.equal(c.kind,'phrase');
    for(const key of ['goal','cue','place','note','change','example'])english(scene[key],id+' '+key);
    assert.notEqual(scene.example,c.model);
    assert.notEqual(scene.cue,c.model);
    assert.match(scene.ja,jp);
    assert.match(scene.changeJa,jp);
    assert.ok(picture(scene.shot,true));
    assert.equal(usage(c),scene.note);
  }
  assert.equal(speakingPrompts.length,units.length);
  speakingPrompts.forEach(english);
  for(const t of topics){
    assert.equal(cueHelp[t.id].length,t.scenes.length);
    cueHelp[t.id].forEach(english);
  }
});
test('English instructions are defined across the 3,471 cards and later variants',()=>{
  assert.equal(bank.length,3471);
  for(const c of bank){
    english(tasks[c.kind],c.kind);
    for(let n=0;n<(c.variants?.length||1);n++){
      const card=viewCard(c,n);
      english(easyPrompt(card),c.id);
      english(usage(card),c.id);
    }
  }
  assert.equal(new Set(decks.reply.map(easyPrompt)).size,40);
});
test('Every first word example and every core verb sense has a line-specific explanation',()=>{
  assert.equal(decks.word.length,721);
  const senses=decks.verb.flatMap(c=>c.variants);
  assert.equal(senses.length,155);
  for(const c of [...decks.word.map(c=>viewCard(c)),...senses]){
    english(meaningOf(c),c.model);
    assert.notEqual(meaningOf(c),c.model);
  }
  assert.match(meaningOf({model:'I get it.'}),/understand/);
  assert.match(meaningOf({model:"I'll get back to you."}),/contact/);
  assert.match(meaningOf({model:'Can I take a rain check?'}),/another day/);
  assert.equal(meaningOf({...decks.word[0],model:'A new sentence.'}),undefined);
});
test('Help fades only after two independent recalls and Japanese is opt-in from the start',()=>{
  for(const mode of [undefined,'auto','en'])assert.equal(showJapanese(mode),false);
  assert.equal(showJapanese('ja'),true);
  assert.equal(showEasy('auto'),true);
  assert.equal(showEasy('auto',{streak:1}),true);
  assert.equal(showEasy('auto',{streak:2}),false);
  assert.equal(showEasy('en'),false);
  assert.equal(showEasy('ja',{streak:2}),true);
});

function harness(t){
  for(const [key,value] of Object.entries({window:{addEventListener(){}},document:{addEventListener(){}},location:{hash:''}})){
    const existing=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>existing?Object.defineProperty(globalThis,key,existing):delete globalThis[key]);
  }
  const state={help:'auto',level:'A1',conversation:{log:[],minutes:10,records:{}},spokenCourse:{records:{}}};
  return {state,save:()=>true,navigate:()=>{},vocab:()=>[],esc:s=>String(s??'')};
}
test('A new learner can attempt, reveal, then change a detail without seeing a translation',t=>{
  const deps=harness(t),{state}=deps,c=createCourse(deps);
  c.guide(todayPlan(state));
  const run=state.spokenCourse.guided;
  assert.match(c.render(),/Want to grab dinner tonight/);
  assert.doesNotMatch(c.render(),/I'd love to/);
  for(const id of situationsById.keys()){
    const scene=situationsById.get(id);
    Object.assign(run,{ids:[id],shown:false,cover:false});
    noVisibleJapanese(c.render(),id);
    assert.ok(c.render().includes(scene.cue));
    run.shown=true;
    noVisibleJapanese(c.render(),id);
    assert.ok(c.render().includes(scene.note));
    run.cover=true;
    const change=c.render();
    noVisibleJapanese(change,id);
    assert.ok(change.includes(scene.changeJa));
    assert.ok(change.includes(scene.change));
    assert.match(change,/<details><summary>Check one answer<\/summary>/);
    assert.ok(!change.includes(scene.note));
  }
  Object.assign(run,{ids:[starterIds.rain[0]],shown:false,cover:false});
  state.help='ja';
  assert.match(c.render(),/lang="ja" open>/);
  state.conversation.audioFirst=true;
  assert.match(c.render(),/class="transcript"><summary>Show words/);
  noVisibleJapanese(c.render());
  assert.deepEqual(state.spokenCourse.records,{});
});
test('All 18 conversations stay in English through both branches and the first-time challenge',t=>{
  const deps=harness(t),{state}=deps,talk=createTalk(deps);
  const d=state.conversation;
  for(const {id} of topics){
    for(const count of [0,1,2]){
      d.records[id]={count,streak:count};
      for(const branch of [0,1])for(const step of [0,1,2,3,4]){
        d.session={ids:[id],i:0,step,branch};
        const html=talk.render();
        noVisibleJapanese(html,id+' '+step);
        assert.match(html,/class="lang-help"/);
        if(step===0)assert.ok(html.includes(cueHelp[id][count*2%3]));
      }
    }
    d.session={ids:[id],i:0,step:0,blind:true};
    assert.doesNotMatch(talk.render(),/lang-help|scene-more/);
    d.session.step=1;
    assert.match(talk.render(),/lang-help/);
  }
  assert.equal(d.log.length,0);
});
test('Offline files and the learner guide cover the new controls and English notes',()=>{
  const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const sw=read('sw.js'),guide=read('fluency/index.html');
  for(const f of ['word-meaning','verb-meaning','situational-english'])assert.ok(sw.includes('./fluency/'+f+'.js'));
  for(const label of ['See an example','Hide it &amp; change one thing','With help','やさしい英語から','Show words','英語で会話練習 v29'])assert.ok(guide.includes(label),label);
  assert.doesNotMatch(guide,/日本語を読んで英語で|自力なら日本語を折りたたみ/);
});
