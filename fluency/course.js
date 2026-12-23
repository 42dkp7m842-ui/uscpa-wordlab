import {phraseJa} from './first-phrases.js';
import {contextJa,turnsJa,soundJa} from './context-ja.js';
import {todayPlan} from './daily.js';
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
const directions={
 phrase:'場面に合う一言を、英語で声に出しましょう。',
 verb:'この意味に合う動詞を入れて、文全体を言います。',
 word:'空欄に単語を入れて、文全体を言います。',
 frame:'空欄に文の出だしを入れます。言えたら後半も替えてみましょう。',
 pv:'動詞とそれに続く語をセットで補い、文全体を言います。',
 pair:'空欄にひとまとまりの語を入れて、文全体を言います。',
 sound:'一度聞いて、音のつながりをまねてみましょう。',
 reply:'相手の一言に、英語で短く返します。',
 life:'枠内の情報を使って、相手に一言返します。',
 work:'枠内の情報を使って、相手に丁寧に返します。'
};
export const taskJa=c=>phraseJa.get(c.id)?.ja || contextJa[c.kind==='reply'?c.cue:c.context] || directions[c.kind];
export function pieces(c){
 const focus=c.focus;
 if(!focus)return null;
 const re=new RegExp('\\b'+focus.replace(/[.*+?^$\\{}()|[\]\\]/g,'\\$&').replace(/[’']/g,"[’']")+'(?![a-z])','i');
 const m=c.model.match(re);
 if(!m)return null;
 return [c.model.slice(0,m.index),m[0],c.model.slice(m.index+m[0].length)];
}

export function createCourse({nextLesson,state,save,navigate,note,esc,vocab,role}){
 const mic=createDictation();
 const snapshot=()=>state.spokenCourse||{records:{},size:5};
 const recs=()=>snapshot().records||{};
 const active=()=>running(snapshot().run)?snapshot().run:null;
 const initial=info[entryHash()]?entryHash():'all';
 let kind=initial,mode=kind==='all'?'menu':'browse',query='',limit=20,filter='all',single=null,weights=null;
 const guiding=()=>mode==='lesson';
 const run=()=>guiding()?snapshot().guided:single||active();
 function guide(p){
  single=null;
  if(!p.resumed&&!change({...snapshot(),guided:{day:p.day,kind:'all',ids:[p.ids[0]],i:0,ratings:[]}}))return;
  if(p.resumed&&snapshot().guided.day!==p.day&&!change({...snapshot(),guided:{...snapshot().guided,day:p.day}}))return;
  go('lesson');
 }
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
  if(guiding()){
   if(change({...snapshot(),guided:next}))go('lesson');
   return;
  }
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
   (kind==='all'?'':'<p>'+esc(directions[kind])+'</p>')+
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
  return '<div class="cx-audio">'+button('say','聞く',key)+button('slow','ゆっくり',key)+'</div>';
 }
 function prompt(c,s){
  const repeated=c.kind==='word'&&normalize(c.context).split(/[^a-z]+/).includes(normalize(c.label));
  const goal=esc(repeated?'':c.context),hint=c.focus||c.model;
  const role=isScene(c),intro=role?picture(c.shot)+'<small>'+esc(c.group)+'</small>':'';
  const ja=taskJa(c),show=state.help==='ja'||state.help!=='en'&&!(recs()[c.id]?.streak>=2);
  const step=guiding()&&!recs()[c.id]?phraseJa.get(c.id)?.step:null;
  const subtitle=step|| (phraseJa.has(c.id)?'英語で伝えたいこと':'場面・目的');
  const native='<small>'+subtitle+'</small><h3>'+esc(ja)+'</h3>';
  const english=goal&&c.kind!=='reply'&&(!step||!show)?'<p lang="en">'+goal+'</p>':'';
  const direction=c.kind==='reply'?'':show?native+(english?'<details><summary>英語で確認</summary>'+english+'</details>':''):
    english+'<details><summary>日本語で確認</summary>'+native+'</details>';
  const lineJa=role?turnsJa[c.cue]:ja,first=state.conversation?.audioFirst;
  const line='<p class="talk-en" lang="en">'+esc(c.cue)+'</p>';
  const prompt=c.cue?'<div class="talk-cue">'+
    (first?'<details class="transcript"><summary>英文を表示</summary>'+line+'</details>':line)+
    (show&&!first?'<p>'+esc(lineJa)+'</p>':'<details class="transcript"><summary>日本語で確認</summary><p>'+esc(lineJa)+'</p></details>')+
    sound('cue')+'</div>':'';
  const blank=c.kind==='sound'?'<div class="talk-cue"><p>リズムを聞いてみましょう。</p>'+sound()+'</div>':
   c.focus?'<p class="talk-en cx-gap">'+example(c,false)+'</p>':'';
  const clue=c.focus||!hint.includes(' ')?hint.split(' ').map(w=>w.slice(0,1)+'…').join(' '):hint.split(' ').slice(0,Math.max(1,Math.floor(hint.split(' ').length/2))).join(' ')+' …';
  return intro+direction+(role?'<p class="cx-detail">'+esc(c.detail)+'</p>':'')+
    prompt+blank+'<p>'+directions[c.kind]+'</p><small>出てこなければ、すぐ例を見てまねてください。</small>'+
    (s.hint?'<p class="talk-hint">'+esc(c.kind==='sound'?c.model:clue)+'</p>':button('hint','ヒントを見る'))+
    main('show','例文を見て、まねる　→')+
    (role?button('role','3往復の応用練習へ →','','cx-due'):'');
 }
 function answer(c,s,scored){
  const also=c.alternatives?.filter(x=>x!==c.model).slice(0,3)||[];
  const other=c.kind==='verb'?c.variants.filter(v=>v.model!==c.model):[];
  const rephrase=c.kind==='sound'?'同じリズムでもう一度。':c.kind==='frame'?'出だしを残し、後半を替えてみましょう。':'聞いて一度まねたら、例を隠してもう一度。';
  const starter=phraseJa.get(c.id),ja=taskJa(c);
  const explanation=starter?.tip||soundJa[c.tip];
  const label=starter?'':c.kind==='reply'?'相手の一言　':'課題　';
  const feedback='<div class="cx-meaning"><p>'+label+esc(ja)+'</p>'+
    (explanation?'<p>'+esc(explanation)+'</p>':'')+'</div>';
  const changed=s.cover;
  const grades=button('rate','出なかった','0')+button('rate','見て言えた','1')+(s.hint?'':main('rate','自力で言えた','2'));
  return (starter?'':'<small>'+esc(c.cue||c.context||'返答例')+'</small>')+'<div class="talk-sample">'+
   (changed?'<p>'+esc(ja)+'</p>':'<p class="talk-en" lang="en">'+example(c,true)+'</p>'+
   (state.help==='en'||state.help!=='ja'&&recs()[c.id]?.streak>=2?'<details><summary>日本語で確認</summary>'+feedback+'</details>':feedback))+sound()+
   (!changed&&c.tip?'<details><summary>英語の解説</summary><p>'+esc(c.tip)+'</p></details>':'')+'</div>'+
   (!changed?'<p>'+rephrase+'</p>':'')+button('cover',changed?'例文をもう一度見る':'例を隠して言い直す')+
   (scored?'<h3>最初はどこまで言えた？</h3><small>'+(s.hint?'ヒントを使いました。次は何も見ずに試しましょう。':'例を見てから言えたら「見て言えた」を選びます。')+'</small><div class="talk-grade">'+grades+'</div>':
    '<p lang="ja">記録外の練習です。次の復習日は変わりません。</p>'+main('skip','次へ →'))+
   (changed?'':(also.length?'<details><summary>'+(c.kind==='pair'?'ほかの組み合わせ':'ほかの言い方')+'</summary>'+also.map(t=>'<div class="cx-another"><span>'+esc(t)+'</span>'+button('listen','聞く',t)+'</div>').join('')+'</details>':'')+
    (other.length?'<details><summary>同じ動詞の別の使い方</summary>'+other.map(x=>'<div class="cx-another"><span><small>'+esc(x.context)+'</small>'+esc(x.model)+'</span>'+button('listen','聞く',x.model)+'</div>').join('')+'</details>':'')+
    '<details class="echo"><summary>発話した単語を照合する（任意）</summary><p>例文をまねて、話した英文を入力します。</p><textarea id="cx-words" maxlength="320" rows="2" lang="en" aria-label="Your version"></textarea>'+
    (localSpeech()?button('mic','マイク入力'):'')+button('compare','単語を比較')+'<p role="status" id="cx-heard"></p><small>単語の比較のみです。音声入力には聞き違いがあります。</small></details>')+
   (isScene(c)?button('role','3往復の応用練習へ →','','cx-due'):'');
 }
 function exercise(){
  const s=run();if(!s)return menu();
  const row=rowOf(s);if(!row)return finish(s);
  const record=recs()[row.id],c=viewCard(row,roll(row,record));
  const scoring=ready(record)&&!s.retry;
  const linked=linkScore(c,weight());
  const p=guiding()?todayPlan(state):null;
  const n=p?Math.max(1,p.cardTotal):s.ids.length, i=p?Math.min(n,p.cardDone+1):s.i+1;
  return '<section class="cx talk cx-study"><div class="cx-top"><small>'+(p?'今日の表現':labelOf(row.kind))+'　'+i+' / '+n+'</small>'+button('pause',single?'戻る':'中断')+'</div>'+
    '<progress max="'+n+'" value="'+i+'" aria-label="セット内の位置"></progress>'+
    '<div class="cx-meta">'+(s.retry?'言い直し':record?(scoring?'復習':'記録外'):'新規')+(linked?'　·　学習語':'')+'</div>'+
    '<div class="cx-inner">'+(s.shown?answer(c,s,scoring):prompt(c,s))+'</div>'+
    (p?'<p class="lesson-next">'+(i<n?'この後は表現をあと'+(n-i)+'問。':'')+(p.talkIds.length?'表現が終わったら会話へ進みます。':'表現が終わったら今日の練習は完了です。')+'</p>':'')+'</section>';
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
  return mode==='run'||guiding()?exercise():mode==='browse'?browse():menu();
 }
 function open(k){kind=info[k]?k:'all';query='';filter='all';limit=20;single=null;go('browse')}
 function begin(k,due){
  single=null;
  if(active())return go('run');
  const ids=planCourse(recs(),{kind:k,size:snapshot().size||5,weights:weight(),onlyDue:due});
  if(!ids.length){note('この範囲の新規・復習は完了です。一覧から記録外で練習できます。');return}
  mode='run';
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
  if(a==='pause'&&guiding())return navigate('home');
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
  if(guiding()){
   stateNext.guided=null;
   if(change(stateNext)){
    if(s.day&&s.day!==localDay()){
     navigate('home');note('日付が変わりました。今の1問は今日の練習に含まれます。');
    }else nextLesson();
   }
   return;
  }
  if(!single)stateNext.run=next;
  if(!change(stateNext))return;
  if(single)single=next;
  go('run');
 }
 function related(term){
  const q=normalize(term);
  return q&&bank.some(c=>index.get(c.id).includes(q))?button('related','この語を含む実践教材へ',term,'cx-due'):'';
 }
 return {render,guide,guiding,entry,mount,click,leave,related,back:()=>go(run()?(guiding()?'lesson':'run'):'menu'),
  external:()=>{weights=null;single=null;close();if(guiding()?!snapshot().guided:!active())mode='menu'},
  refresh:()=>{weights=null},hash:()=>guiding()?'':mode==='browse'&&kind!=='all'?'#course/'+kind:'#course'};
}
