import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {topics} from '../fluency/scenes.js';
import {settings,picture,emphasis} from '../fluency/illustrations.js';
import {presets,cleanScene,nextLine,coachTip} from '../fluency/conversation.js';
import {detector,latencyStats,latencyPanel,profile,chart} from '../fluency/speech.js';
import {align,checkText,modelLine,createDictation} from '../fluency/speaking-tools.js';
import {mergeLearning} from '../sync-merge.mjs';

test('Each preset has a specific tip even without a local model',()=>{
  for(const scene of presets)assert.match(coachTip(['Sure.','I see.','OK.'],scene),/“/);
  assert.match(coachTip(['How about to go tomorrow?'],presets[1]),/meeting at seven/);
});

test('Independent speaking cards merge by ID, including a baseline from before role plays',()=>{
  const setup=cards=>({state:{roleplay:{cards,history:{}}}});
  const a={id:'own-a',title:'Train'},b={id:'own-b',title:'Review'};
  for(const base of [{state:{}},setup([])]){
    const r=mergeLearning(base,setup([a]),setup([b]),'local','fluency');
    assert.deepEqual(r.conflicts,[]);
    assert.deepEqual(r.value.state.roleplay.cards.map(x=>x.id),[a.id,b.id]);
  }
  const c=mergeLearning(setup([a]),setup([]),setup([{...a,title:'New'}]),'remote','fluency');
  assert.equal(c.conflicts.length,1);
  assert.equal(c.value.state.roleplay.cards[0].title,'New');
});

test('All 54 regular scenes have an illustration and a matching emphasis cue',()=>{
  const pictures=new Set();
  for(const t of topics) t.scenes.forEach((scene,i)=>{
    const [shot,word]=settings[t.id][i];
    pictures.add(shot);
    assert.match(picture(shot),/role="img" aria-label=".+"/);
    assert.match(emphasis(scene.reply,word,x=>x),/<strong class="beat">[^<>]+<\/strong>/);
  });
  assert.equal(pictures.size,24);
  assert.equal(picture(null),'');
  assert.equal(picture(24),'');
  const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
  for(const file of ['day.webp','work.webp','illustrations.js','speech.js','live.js','conversation.js','speaking-tools.js']){
    assert.ok(sw.includes('./fluency/'+file));
  }
});

test('Spoken alternatives respond to the proposed plan, not a rejected time',()=>{
  const pick=(i,...answer)=>nextLine(presets[i],answer,[presets[i].line]);
  assert.match(pick(1,"I can’t tonight. How about Friday?"),/for Friday/);
  assert.match(pick(1,'Friday?','Around seven.'),/Where/);
  assert.match(pick(1,'I’m busy on Monday.'),/better/);
  assert.match(pick(2,'Could you send me the invoice?'),/need it by/);
  assert.match(pick(2,'I need a copy.','By three tomorrow.'),/PDF/);
  assert.doesNotMatch(pick(3,"I’ll send you my report."),/need it by/);
  assert.match(pick(0,'The train stopped. I’ll be ten minutes late.'),/go ahead/);
  assert.match(pick(4,'An iced latte to go.','Medium, please.'),/anything else/);
  assert.match(pick(5,'How do you like it here?'),/lived here/);
  assert.match(coachTip(['I am agree.']),/I agree/);
  for(const scene of presets){
    assert.equal(cleanScene(scene).title,scene.title);
    const a=nextLine(scene,['Great.'],[scene.line]);
    const b=nextLine(scene,['Great.','Makes sense.'],[scene.line,a]);
    assert.equal(a,scene.q1);
    assert.equal(b,scene.q2);
    assert.notEqual(a,b);
  }
  assert.throws(()=>cleanScene({title:'  '}));
  const clean=cleanScene({...presets[0],title:'x'.repeat(99),shot:24,id:'__proto__'});
  assert.equal(clean.title.length,50);assert.equal(clean.shot,0);assert.ok(!('id' in clean));
});

test('Word comparison respects repeated words, contractions and order',()=>{
  assert.deepEqual(align("I’d say so, too.","i'd say so too"),{missed:[],extra:[]});
  assert.deepEqual(align('Go go now','Go then now'),{missed:['go'],extra:['then']});
  assert.match(checkText('How about Friday?','How about Thursday?'),/friday.*thursday/);
  assert.match(checkText('Try again.',''),/English/);
});

test('Voice onset ignores playback tail, short noise and gaps, then estimates the start',()=>{
  const listen=detector(.01);
  for(const [ms,v] of [[30,.5],[115,.5],[140,.06],[160,.01],[210,.04],[370,.04],[415,.04]]){
    assert.equal(listen(ms,v),null);
  }
  assert.equal(listen(460,.04),370);
  assert.equal(listen(12001,.04),null);
});
test('Only self-rated independent attempts contribute to each latency statistic',()=>{
  const log=Array.from({length:10},(_,i)=>({first:2,second:0,delayMs:2000-i*100,secondMs:810}));
  log.push({first:1,second:2,delayMs:150,secondMs:800,followMs:700},{first:2,delayMs:12001},{first:2,delayMs:119},{first:2});
  assert.deepEqual(latencyStats(log),{n:10,recent:1300,prior:1800});
  assert.deepEqual(latencyStats(log,'secondMs'),{n:1,recent:800,prior:null});
  assert.equal(latencyStats(log,'followMs').recent,700);
  assert.match(latencyPanel(log),/1.3 秒.*1.8秒.*0.8 秒.*0.7 秒/s);
  assert.equal(latencyStats([]).recent,null);
});
test('Pitch reports only relative movement and sustained pauses between voiced windows',()=>{
  const rate=16000;
  const signal=Float32Array.from({length:rate*2},(_,i)=>{
    const t=i/rate;
    if(t<.16||t>=.56&&t<1.04||t>1.84)return 0;
    return .2*Math.sin(2*Math.PI*(140*t+80*Math.max(0,t-1.32)**2));
  });
  const p=profile(signal,rate);
  assert.equal(p.pauses,1);assert.equal(p.ending,'rising');
  assert.ok(!chart(p).includes('NaN'));
  assert.equal(profile(new Float32Array(rate),rate),null);
});

test('No download or network recognition fallback when local speech packs and model are missing',async t=>{
  let attempted=0;
  class Recognition {
    static async available(opts){assert.equal(opts.processLocally,true);return 'downloadable'}
    get processLocally(){return false}
    start(){attempted++}
  }
  globalThis.window={SpeechRecognition:Recognition,LanguageModel:{availability:async()=>'downloadable',create(){attempted++}}};
  t.after(()=>delete globalThis.window);
  const hint={};
  await createDictation().start({isConnected:true},{},hint,()=>{attempted++});
  assert.match(hint.textContent,/Type or use keyboard/);
  assert.equal(await modelLine(presets[1],[],new AbortController().signal),'');
  assert.equal(attempted,0);
});
