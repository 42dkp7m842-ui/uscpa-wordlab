import {bank,byId,decks,sections,viewCard,normalize,searchKey} from './course-bank.js';
import {counts,ready,retained,updated,planCourse,priorities,linkScore} from './course-plan.js';
import {picture} from './illustrations.js';
import {localDay} from './measurement.js';
import {createDictation,localSpeech,checkText} from './speaking-tools.js';

const info=Object.fromEntries(sections.map(x=>[x.key,x]));
const index=new Map(bank.map(r=>[r.id,searchKey(r)]));
const number=n=>n.toLocaleString('en-US');
const labelOf=k=>info[k]?.name||'全分野';
const rowOf=run=>byId.get(run?.ids?.[run.i]);
const running=run=>!!run&&Array.isArray(run.ids)&&run.ids.length>0&&run.ids.every(id=>byId.has(id))&&Number.isInteger(run.i)&&run.i>=0&&run.i<=run.ids.length;
const entryHash=()=>location.hash.split('/')[1];
const symbol=['01','02','03','04','05','06','07','08','09','10'];
const roll=(row,record)=>row.kind==='verb'?record?.streak||0:record?.count||0;
const isScene=c=>c.kind==='life'||c.kind==='work';
const ask=(c)=>c.kind==='sound'?'Listen, then say it back.':c.kind==='frame'?'Start the sentence. Use your own ending.':
 c.kind==='word'?'Say the missing word and the whole line.':c.kind==='pv'||c.kind==='pair'||c.kind==='verb'?'Complete the line out loud.':
 isScene(c)?'Reply in your own words.':'Say one natural reply out loud.';
export function pieces(c){
 const focus=c.focus;
 if(!focus)return null;
 const re=new RegExp('\\b'+focus.replace(/[.*+?^$\\{}()|[\]\\]/g,'\\$&').replace(/[’']/g,"[’']")+'(?![a-z])','i');
 const m=c.model.match(re);
 if(!m)return null;
 return [c.model.slice(0,m.index),m[0],c.model.slice(m.index+m[0].length)];
}

export function createCourse({state,save,navigate,note,esc,vocab,role}){
 const mic=createDictation();
 const snapshot=()=>state.spokenCourse||{records:{},size:5};
 const recs=()=>snapshot().records||{};
 const active=()=>running(snapshot().run)?snapshot().run:null;
 const initial=info[entryHash()]?entryHash():'all';
 let kind=initial,mode=kind==='all'?'menu':'browse',query='',limit=20,filter='all',single=null,weights=null;
 const run=()=>single||active();
 const weight=()=>weights??=priorities(vocab(),state.review);
 const button=(action,name,value='',cls='')=>'<button type="button" class="'+cls+'" data-course="'+action+'" data-key="'+esc(value)+'">'+esc(name)+'</button>';
 const main=(action,name,value='')=>button(action,name,value,'primary');
 const meter=(v,n)=>'<progress max="'+n+'" value="'+v+'" aria-label="自力で定着した項目"></progress>';
 const close=()=>{mic.stop();window.speechSynthesis?.cancel()};
 function change(next){
  const old=state.spokenCourse;
  state.spokenCourse=next;
  if(save())return true;
  if(old)state.spokenCourse=old;else delete state.spokenCourse;
  return false;
 }
 function go(next){close();mode=next;navigate('course')}
 function leave(){close();weights=null}
 window.addEventListener('pagehide',leave);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
 function commit(next){
  if(single)single=next;
  else if(!change({...snapshot(),run:next}))return;
  go('run');
 }
 function progress(s){
  return '<div class="cx-data"><span>練習済み <b>'+number(s.seen)+'</b> / '+number(s.n)+'</span><span>定着 <b>'+number(s.done)+'</b></span><span>復習 <b>'+s.due+'</b></span></div>'+meter(s.done,s.n);
 }
 function entry(place){
  const s=counts(recs()),r=active();
  const action=r?'resume':place==='review'&&s.due?'due':'start';
  const label=r?(rowOf(r)?'続きから '+(r.i+1)+' / '+r.ids.length:'結果を見る'):action==='due'?'期限の復習へ':(snapshot().size||5)+'問を始める';
  return '<section class="cx cx-entry"><div class="cx-top"><div><small>SPEAKING · 10分野</small><h2>会話の実践教材</h2></div>'+button('menu','教材一覧 →')+'</div>'+
   (place==='insight'?progress(s)+'<p>自力で話せた日を分けて集計します。復習前の再挑戦は記録外です。</p>':
    '<div class="cx-top cx-action"><small>今日 '+s.today+'件　復習 '+s.due+'件</small>'+main(action,label,'all')+'</div>')+'</section>';
 }
 function starter(k){
  const r=active(),size=snapshot().size||5;
  if(r)return '<div class="cx-resume"><small>進行中 · '+labelOf(r.kind)+'</small>'+main('resume',rowOf(r)?'途中から再開　'+(r.i+1)+' / '+r.ids.length:'結果を見る')+button('end','このセットを終了')+'</div>';
  const s=counts(recs(),decks[k]||bank);
  return '<div class="cx-runbar"><select aria-label="練習する件数" id="course-size">'+[3,5,10].map(n=>'<option value="'+n+'" '+(n===size?'selected':'')+'>'+n+' 問</option>').join('')+'</select>'+
   main('start',k==='all'?'おまかせで話す →':'この分野を練習 →',k)+'</div>'+
   (s.due?button('due','復習期限の '+s.due+' 件から出題',k,'cx-due'):'');
 }
 function heading(header,back='home',name='今日へ'){
  return '<div class="cx-top"><h2>'+esc(header)+'</h2>'+button(back,name)+'</div>';
 }
 function menu(){
  const records=recs(),s=counts(records);
  return '<section class="cx cx-head">'+heading('会話の実践教材')+progress(s)+starter('all')+
   '<small>復習を優先し、単語帳で学んだ語と未練習の分野を組み合わせます。</small></section>'+
   '<section class="cx">'+heading('10分野から選ぶ','open','すべて検索')+
   '<div class="cx-grid">'+sections.map((v,i)=>{
    const s=counts(records,decks[v.key]);
    return '<button class="cx-tile" data-course="open" data-key="'+v.key+'"><span class="cx-no">'+symbol[i]+'</span><span><b>'+esc(v.name)+'</b><small>'+s.seen+' / '+number(s.n)+'　'+(s.due?'復習 '+s.due+'件':'定着 '+s.done+'件')+'</small>'+meter(s.done,s.n)+'</span><span aria-hidden="true">›</span></button>';
   }).join('')+'</div></section><section class="cx"><details><summary>教材の数え方と出典</summary><p>項目数には同じ語を別の技能で練習する場合も含みます。日常60場面・仕事40場面に各5課題。会話例は学習用に作成したもので、頻度順ではありません。音の変化は話す人や速さで変わり、合成音声で再現されない場合もあります。</p>'+
   '<p><a href="https://www.newgeneralservicelist.com/ngsl-spoken" target="_blank" rel="noopener">NGSL-Spoken 1.2</a> · Browne &amp; Culligan (2013) · 721語の見出し語を教材用に整形。<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p></details></section>';
 }
 function browse(){
  const s=counts(recs(),decks[kind]||bank);
  return '<section class="cx">'+heading(labelOf(kind),'menu','一覧へ')+
   (kind==='all'?'':'<p lang="en">'+esc(info[kind].description)+'</p>')+
   progress(s)+starter(kind)+'</section><section class="cx">'+
   '<div class="cx-find"><input type="search" aria-label="教材を検索" id="course-search" placeholder="英語で検索　例　get / invoice" value="'+esc(query)+'">'+
   '<select id="course-filter" aria-label="練習状態">'+[['all','すべて'],['due','復習期限'],['fresh','未練習'],['weak','苦手'],['linked','学習語'],['done','定着']].map(([key,v])=>'<option value="'+key+'" '+(filter===key?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'+
   '<small>項目を選んで1問練習。学習語は単語帳・発話・作文の履歴と一致したものです。</small><div id="course-list">'+list()+'</div></section>';
 }
 function list(){
  const rs=recs(),now=localDay(),q=normalize(query);
  const pool=decks[kind]||bank;
  let matches=pool.filter(c=>{
   const r=rs[c.id];
   if(q&&!index.get(c.id).includes(q)&&!info[c.kind].name.includes(q))return false;
   switch(filter){
    case 'due':return r&&ready(r,now);
    case 'weak':return r&&r.score<2;
    case 'fresh':return !r;
    case 'linked':return !!linkScore(c,weight());
    case 'done':return retained(c,r);
    default:return true;
   }
  });
  if(q)matches.sort((a,b)=>Number(normalize(b.label)===q)-Number(normalize(a.label)===q));
  return '<div class="cx-found" role="status">'+number(matches.length)+' 件'+(!matches.length?'　検索条件を変えてください。':'')+'</div>'+
   matches.slice(0,limit).map(c=>{
    const r=rs[c.id],status=!r?'未練習':ready(r,now)?'復習期限':(retained(c,r)?'定着 · ':'')+'次回 '+r.due;
    return '<button data-course="one" data-key="'+c.id+'" class="cx-item"><span><b lang="en">'+esc(c.label)+'</b>'+
     '<small>'+esc((kind==='all'?labelOf(c.kind)+'　':'')+status)+'</small></span><span>›</span></button>';
   }).join('')+(matches.length>limit?button('more','さらに表示','','cx-due'):'');
 }
 function mount(){
  const box=document.getElementById('course-list');
  if(box){
   const rerender=()=>{limit=20;box.innerHTML=list()};
   document.getElementById('course-search').oninput=e=>{query=e.target.value;rerender()};
   document.getElementById('course-filter').onchange=e=>{filter=e.target.value;rerender()};
  }
  const size=document.getElementById('course-size');
  if(size)size.onchange=()=>change({...snapshot(),size:Number(size.value)});
 }
function example(c,show){
  const p=pieces(c);
  if(!p)return show?esc(c.model):'';
  return esc(p[0])+(show?'<strong class="beat">'+esc(p[1])+'</strong>':'<span class="cx-blank" aria-label="missing words">　　</span>')+esc(p[2]);
 }
 function sound(key='model'){
  return '<div class="cx-audio">'+button('say','Listen',key)+button('slow','Slow',key)+'</div>';
 }
 function prompt(c,s){
  const repeated=c.kind==='word'&&normalize(c.context).split(/[^a-z]+/).includes(normalize(c.label));
  const goal=esc(repeated?'':c.context),hint=c.focus||c.model;
  const role=isScene(c),intro=role?picture(c.shot)+'<small>'+esc(c.group)+'</small>':'';
  const direction=goal?'<h3>'+goal+'</h3>':'';
  const prompt=c.cue?'<div class="talk-cue">'+(state.conversation?.audioFirst?'<details class="transcript"><summary>Show text</summary><p class="talk-en">'+esc(c.cue)+'</p></details>':'<p class="talk-en">'+esc(c.cue)+'</p>')+sound('cue')+'</div>':'';
  const blank=c.kind==='sound'?'<div class="talk-cue"><p>Listen for the rhythm.</p>'+sound()+'</div>':
   c.focus?'<p class="talk-en cx-gap">'+example(c,false)+'</p>':'';
  const clue=c.focus||!hint.includes(' ')?hint.split(' ').map(w=>w.slice(0,1)+'…').join(' '):hint.split(' ').slice(0,Math.max(1,Math.floor(hint.split(' ').length/2))).join(' ')+' …';
  return intro+direction+(role?'<p class="cx-detail">'+esc(c.detail)+'</p>':'')+
    prompt+blank+'<p>'+ask(c)+'</p>'+
    (s.hint?'<p class="talk-hint">'+esc(c.kind==='sound'?c.model:clue)+'</p>':button('hint','Hint'))+
    main('show','Compare my answer')+
    (role?button('role','Practice 3 turns →','','cx-due'):'');
 }
 function answer(c,s,scored){
  const also=c.alternatives?.filter(x=>x!==c.model).slice(0,3)||[];
  const other=c.kind==='verb'?c.variants.filter(v=>v.model!==c.model):[];
  const rephrase=c.kind==='sound'?'Try it again with one smooth rhythm.':c.kind==='verb'?'Use the same verb in a different way.':c.kind==='reply'?'Say it again in a different tone.':c.kind==='frame'?'Keep the beginning. Change the ending.':'Change one detail and say it again.';
  const changed=s.cover;
  const grades=button('rate','Not yet','0')+button('rate','With help','1')+(s.hint?'':main('rate','On my own','2'));
  return '<small>'+esc(c.cue||c.context||'One example')+'</small><div class="talk-sample">'+
   (changed?'<p>'+rephrase+'</p>':'<p class="talk-en">'+example(c,true)+'</p>')+sound()+
   (!changed&&c.tip?'<p>'+esc(c.tip)+'</p>':'')+'</div>'+
   (!changed?'<p>'+rephrase+'</p>':'')+button('cover',changed?'Show example':'Hide & try again')+
   (changed?'':(also.length?'<details><summary>'+(c.kind==='pair'?'More word combinations':'Other possible replies')+'</summary>'+also.map(t=>'<div class="cx-another"><span>'+esc(t)+'</span>'+button('listen','Listen',t)+'</div>').join('')+'</details>':'')+
    (other.length?'<details><summary>Same verb, different situations</summary>'+other.map(x=>'<div class="cx-another"><span><small>'+esc(x.context)+'</small>'+esc(x.model)+'</span>'+button('listen','Listen',x.model)+'</div>').join('')+'</details>':'')+
    '<details class="echo"><summary>Repeat &amp; check</summary><p>Repeat the example. Type what you said or use dictation.</p><textarea id="cx-words" maxlength="320" rows="2" lang="en" aria-label="Your version"></textarea>'+
    (localSpeech()?button('mic','Use mic'):'')+button('compare','Compare words')+'<p role="status" id="cx-heard"></p><small>Words only. Dictation can make mistakes.</small></details>')+
   (isScene(c)?button('role','Practice 3 turns →','','cx-due'):'')+
   (scored?'<h3>How was your first try?</h3><small>Different wording is fine if it fits. '+(s.hint?'Try without a hint next time.':'Did you use the target naturally?')+'</small><div class="talk-grade">'+grades+'</div>':
    '<p lang="ja">記録外の練習です。次の復習日は変わりません。</p>'+main('skip','Continue →'));
 }
 function exercise(){
  const s=run();if(!s)return menu();
  const row=rowOf(s);if(!row)return finish(s);
  const record=recs()[row.id],c=viewCard(row,roll(row,record));
  const scoring=ready(record)&&!s.retry;
  const linked=linkScore(c,weight());
  return '<section class="cx talk cx-study"><div class="cx-top"><small>'+labelOf(row.kind)+'　'+(s.i+1)+' / '+s.ids.length+'</small>'+button('pause',single?'戻る':'中断')+'</div>'+
    '<progress max="'+s.ids.length+'" value="'+(s.i+1)+'" aria-label="セット内の位置"></progress>'+
    '<div class="cx-meta">'+(s.retry?'RETRY':record?(scoring?'REVIEW':'PRACTICE'):'NEW')+(linked?'　·　学習語':'')+'</div>'+
    '<div lang="en" class="cx-inner">'+(s.shown?answer(c,s,scoring):prompt(c,s))+'</div></section>';
 }
 function finish(s){
  const ratings=s.ratings||[],n=ratings.filter(v=>v!==null).length,good=ratings.filter(v=>v===2).length;
  const mistakes=s.ids.filter((id,i)=>[0,1].includes(ratings[i]));
  return '<section class="cx cx-summary"><small>SESSION COMPLETE</small><h2>お疲れさまでした</h2>'+
   (n?'<p>自力で言えた　<strong>'+good+' / '+n+'</strong> 件</p>':'<p>記録外の練習を終えました。</p>')+
   s.ids.map((id,i)=>{const c=byId.get(id),r=recs()[id];
    return '<div class="cx-log"><b lang="en">'+esc(c.label)+'</b><small>'+(['もう一度','補助あり','自力'][ratings[i]]||'記録外')+(r?'　次回 '+esc(r.due):'')+'</small></div>';
   }).join('')+(mistakes.length?main('redo','苦手な '+mistakes.length+'件を言い直す'):'')+
   button('done',single?'教材に戻る':'一覧へ戻る','',mistakes.length?'cx-due':'primary')+'</section>';
 }
 function render(){
  return mode==='run'?exercise():mode==='browse'?browse():menu();
 }
 function open(k){kind=info[k]?k:'all';query='';filter='all';limit=20;single=null;go('browse')}
 function begin(k,due){
  single=null;
  if(active())return go('run');
  const ids=planCourse(recs(),{kind:k,size:snapshot().size||5,weights:weight(),onlyDue:due});
  if(!ids.length){note('この範囲の新規・復習は完了です。一覧から記録外で練習できます。');return}
  commit({kind:k,ids,i:0,ratings:[]});
 }
 function clear(){
  if(single){single=null;go('browse');return}
  if(change({...snapshot(),run:null})){kind='all';go('menu')}
 }
 async function click(el){
  if(!el.isConnected)return;
  const {course:a,key:v}=el.dataset,s=run();
  if(a==='menu'){single=null;kind='all';go('menu');return}
  if(a==='related'){
   single=null;kind='all';query=v;filter='all';limit=20;weights=null;go('browse');return;
  }
  if(a==='home'){navigate('home');return}
  if(a==='open')return open(v);
  if(a==='start'||a==='due')return begin(v||'all',a==='due');
  if(a==='more'){limit+=20;document.getElementById('course-list').innerHTML=list();return}
  if(a==='one'&&byId.has(v)){single={kind,ids:[v],i:0,ratings:[]};go('run');return}
  if(a==='resume'){single=null;go(active()?'run':'menu');return}
  if(a==='end'){
   if(!active()||!rowOf(active())||confirm('残りの出題を終了しますか？ 評価済みの記録は残ります。'))clear();
   return;
  }
  if(!s)return go('menu');
  if(a==='pause'){const one=!!single;single=null;go(one?'browse':'menu');return}
  if(a==='done')return clear();
  if(a==='redo'){
   const ids=s.ids.filter((id,i)=>[0,1].includes(s.ratings[i]));
   if(ids.length)commit({kind:s.kind,ids,i:0,ratings:[],retry:true});
   return;
  }
  const row=rowOf(s);if(!row)return;
  const rs=recs(),r=rs[row.id],c=viewCard(row,roll(row,r));
  if(a==='role'&&isScene(c)){
   close();role({id:'scene-'+c.id,title:c.label,context:c.context+' Key detail: '+c.detail+'.',line:c.cue,place:c.group,model:c.model,shot:c.shot,q1:c.q1,q2:c.q2});
   return;
  }
  if(a==='say'||a==='slow'||a==='listen'){
   close();
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return note('端末の読み上げを利用できません。');
   const u=new SpeechSynthesisUtterance(a==='listen'?v:v==='cue'?c.cue:c.model);
   u.lang='en-US';u.rate=a==='slow'?.72:1;
   u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))note('端末の英語音声を確認してください。')};
   speechSynthesis.speak(u);return;
  }
  if(a==='compare'||a==='mic'){
   const field=document.getElementById('cx-words'),status=document.getElementById('cx-heard');
   const compare=t=>{status.textContent=checkText(c.model,t)};
   if(a==='mic')return mic.start(el,field,status,compare);
   mic.stop();compare(field.value);return;
  }
  if(a==='hint'||a==='show'||a==='cover')return commit({...s,...(a==='hint'?{hint:true}:a==='cover'?{cover:!s.cover}:{shown:true})});
  if(!s.shown||!['rate','skip'].includes(a))return;
  const value=a==='rate'?Number(v):null;
  if(value!==null&&(![0,1,2].includes(value)||value===2&&s.hint))return;
  const graded=value!==null&&!s.retry&&ready(r);
  const next={...s,i:s.i+1,ratings:[...s.ratings,graded?value:null],hint:false,shown:false,cover:false};
  const stateNext={...snapshot()};
  if(graded)stateNext.records={...rs,[row.id]:updated(r,value)};
  if(!single)stateNext.run=next;
  if(!change(stateNext))return;
  if(single)single=next;
  go('run');
 }
 function related(term){
  const q=normalize(term);
  return q&&bank.some(c=>index.get(c.id).includes(q))?button('related','この語を含む実践教材へ',term,'cx-due'):'';
 }
 return {render,entry,mount,click,leave,related,back:()=>go(run()?'run':'menu'),
  external:()=>{weights=null;single=null;close();if(!active())mode='menu'},
  refresh:()=>{weights=null},hash:()=>mode==='browse'&&kind!=='all'?'#course/'+kind:'#course'};
}
