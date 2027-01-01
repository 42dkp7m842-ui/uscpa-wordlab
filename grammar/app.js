import {chapters, lessons} from './course.js';
import {cases} from './cases.js';
import {icon,scene,art,graph,contrast,diagrams} from './visual.js';

const $=s=>document.querySelector(s), main=$('#app');
const KEY='grammar-lab-progress-v1', ID=new Map(lessons.map(l=>[l.id,l])), CASE=new Map(cases.map(c=>[c.id,c]));
const tabs=[['home','今日'],['map','文法一覧'],['live','実践'],['stats','記録']];
const pad=(n,p=2)=>(''+n).padStart(p,'0');
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const date=(at=Date.now())=>{const t=new Date(at);return [t.getFullYear(),pad(t.getMonth()+1),pad(t.getDate())].join('-')};
const short=at=>{const d=new Date(at);return (d.getMonth()+1)+'月'+d.getDate()+'日'};
const dayAt=(n,at=Date.now())=>{const d=new Date(at);d.setDate(d.getDate()+n);return d.setHours(0,0,0,0)};
const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const permutation=a=>Array.isArray(a)&&a.every((x,i)=>Number.isInteger(x)&&x>=0&&x<a.length&&a.indexOf(x)===i);
const indices=n=>Array.from({length:n},(_,i)=>i);
const fresh=()=>({v:1,theme:'auto',rate:0.9,marks:[],records:{},sessions:{},log:[]});
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const isTime=t=>Number.isSafeInteger(t)&&t>0&&t<9000000000000;
const bool=x=>typeof x==='boolean';
const order=s=>s.review?[3,2,1]:[0,1,2,3];
function validate(x){
 const must=ok=>{if(!ok)throw Error('invalid')};
 must(obj(x)&&x.v===1&&['auto','light','dark'].includes(x.theme)&&[0.7,0.9,1.1].includes(x.rate));
 must(Array.isArray(x.marks)&&x.marks.every(id=>ID.has(id))&&obj(x.records)&&obj(x.sessions)&&Array.isArray(x.log));
 for(const [id,r] of Object.entries(x.records))must(ID.has(id)&&obj(r)&&Number.isInteger(r.level)&&r.level>=0&&r.level<=6&&isTime(r.due)&&isTime(r.at)&&[0,1,2].includes(r.say)&&bool(r.read)&&bool(r.build));
 for(const [id,s] of Object.entries(x.sessions)){
  const l=ID.get(id);
  must(l&&obj(s)&&isTime(s.at)&&bool(s.review)&&indices(order(s).length).includes(s.pos));
  must(permutation(s.bank)&&s.bank.length===l.parts.length&&permutation(s.options)&&s.options.length===2);
  must(Array.isArray(s.chosen)&&s.chosen.length<=s.bank.length&&s.chosen.every((n,i)=>s.bank.includes(n)&&s.chosen.indexOf(n)===i));
  must([-1,0,1].includes(s.answer)&&[-1,0,1,2].includes(s.say)&&bool(s.peek)&&bool(s.show)&&bool(s.tried));
 }
 for(const e of x.log){
  must(obj(e)&&isTime(e.at)&&(e.kind==='case'?CASE.has(e.id):ID.has(e.id)));
  must(e.kind==='lesson'?bool(e.build)&&bool(e.read)&&[0,1,2].includes(e.say):e.kind==='say'?[0,1,2].includes(e.say):['case','read'].includes(e.kind)&&bool(e.read));
 }
 return x;
}
let state=fresh(),saved=null,locked=false,noticeTimer;
function warn(t){$('#warning').hidden=false;$('#warning').textContent=t}
try{saved=localStorage.getItem(KEY);if(saved!==null)state=validate(JSON.parse(saved))}
catch{locked=true;warn('保存データを開けません。上書きを止めています。この画面での新しい記録は一時的です。')}
function save(){
 if(locked)return;
 try{
  if(localStorage.getItem(KEY)!==saved){locked=true;warn('他の画面で変更がありました。上書きを停止しました。再読み込みしてください。');return}
  const s=JSON.stringify(state);localStorage.setItem(KEY,s);saved=s;$('#warning').hidden=true;
 }catch{warn('端末に保存できません。ガイドから記録を書き出してください。')}
}
function toast(t){clearTimeout(noticeTimer);$('#toast').textContent=t;noticeTimer=setTimeout(()=>$('#toast').textContent='',2800)}
const rec=l=>state.records[l.id], done=()=>lessons.filter(rec);
const due=()=>done().filter(l=>rec(l).due<=Date.now()).sort((a,b)=>rec(a).due-rec(b).due);
const starred=l=>state.marks.includes(l.id);
const active=()=>ID.get(Object.keys(state.sessions).sort((a,b)=>state.sessions[b].at-state.sessions[a].at)[0]);
const nextLesson=()=>active()||due()[0]||lessons.find(l=>!rec(l))||done().sort((a,b)=>rec(a).due-rec(b).due)[0];
const latest=(id,kind)=>state.log.slice().reverse().find(e=>e.id===id&&(!kind||e.kind===kind));
const weak=l=>{const r=rec(l);return !!(r&&(r.say<2||!r.build||!r.read))};
function session(l){
 if(!state.sessions[l.id]){
  const bank=shuffle(indices(l.parts.length));
  if(bank.every((e,i)=>e===i))bank.reverse();
  state.sessions[l.id]={pos:0,at:Date.now(),review:!!rec(l)&&rec(l).due<=Date.now(),bank,chosen:[],tried:false,show:false,options:shuffle([0,1]),answer:-1,peek:false,say:-1};
 }
 const s=state.sessions[l.id];s.at=Date.now();save();return s;
}
function complete(l,s){
 const at=Date.now(),prev=rec(l);
 const build=!s.tried&&s.chosen.length===s.bank.length&&s.chosen.every((v,i)=>i===v),read=s.answer===0,say=s.say;
 const good=build&&read&&say===2;
 let level=good?Math.min(6,(prev?.level||0)+1):0;
 let due=say===0||!build||!read?at+10*60000:dayAt([1,1,3,7,14,30,60][level],at);
 if(good&&prev&&prev.due>at){level=prev.level;due=prev.due}
 state.records[l.id]={at,level,due,say,read,build};
 state.log.push({at,id:l.id,kind:'lesson',build,read,say});
 delete state.sessions[l.id];save();
}
function theme(){
 const dark=state.theme==='dark'||state.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches;
 document.documentElement.dataset.theme=dark?'dark':'light';
 $('meta[name=theme-color]').content=dark?'#102224':'#f7f6f1';return dark;
}
const button=(a,label,v='',cls='btn',attrs='')=>`<button type="button" class="${cls}" data-do="${a}" data-v="${esc(v)}" ${attrs}>${label}</button>`;
const link=(url,t,cls='btn')=>`<a class="${cls}" href="#${url}">${t}</a>`;
const say=(t,label='')=>button('listen',icon('play',19)+label,t,label?'listen small':'listen',`aria-label="${esc(t)} を聞く"`);
const tag=t=>`<div class="tag">${t}</div>`;
const mark=l=>button('mark',icon('mark'),l.id,'action',`aria-label="保存リストに追加・解除" aria-pressed="${starred(l)}"`);
const progress=(n,total)=>`<div class="track"><em style="width:${100*n/total}%"></em></div>`;
const heading=(title,sub,extra='')=>`<div class="head"><div>${tag(sub)}<h1>${title}</h1></div>${extra}</div>`;
const back=(url,t)=>link(url,icon('back',17)+t,'back');
const box=(body,cls='')=>`<section class="card ${cls}">${body}</section>`;
const ext=(path,t)=>`<a href="${path}" class="row">${t}${icon('link',17)}</a>`;
const desc=(t,d)=>`<div class="grow"><b>${t}</b><small>${d}</small></div>`;
const row=(i,t,d,url)=>link(url,`<span class="tile">${icon(i)}</span>${desc(t,d)}${icon('chev',17)}`,'row');
const stepLabels=['理解','語順','読解','発話'];
const nextBtn=t=>button('next',t+icon('next'),'','btn primary');
const dayLabel=at=>at<=Date.now()?'復習待ち':date(at)===date()?'今日 '+new Date(at).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}):date(at)===date(dayAt(1))?'明日':short(at);
const labels=['もう一度','ヒントあり','自力で言えた'];
const navItems=()=>tabs.map(([id,title])=>`<a href="#${id}" ${id===navKey()?'aria-current="page"':''}>${icon(id,21)}${title}</a>`).join('');
let page='home',key='',currentFilter='すべて',query='',focusedChapter=-1,mode='case',subject='すべて',solo=null;
function navKey(){return ['case','say','read','live','visual'].includes(page)?'live':page==='map'?'map':page==='stats'?'stats':page==='guide'?'':'home'}
function chrome(){
 const dark=theme();
 $('#top').innerHTML=`<div class="bar"><a href="#home" class="brand"><img width="34" height="34" src="./icon-192.png?v=3" alt="">GRAMMAR <span>LAB</span></a><div class="controls">${button('theme',icon(dark?'sun':'moon',21),'','action',`aria-label="${dark?'ライト':'ダーク'}モードに切り替え"`)}<a class="action" href="#guide" aria-label="使い方・設定">${icon('help',21)}</a></div></div>`;
 $('#nav').innerHTML=navItems();
}
function home(){
 const l=nextLesson(),s=state.sessions[l.id],n=done().length,wait=due().length,c=chapters[l.chapter],dt=new Date(),review=s?.review||(!s&&rec(l)?.due<=Date.now());
 const today=state.log.filter(e=>date(e.at)===date()&&e.kind==='lesson').length;
 const action=s?'続きから始める':review?'復習を始める':n===lessons.length?'もう一度練習する':'レッスンを始める';
 const body=`<div class="heroText"><div class="between">${tag((s?'途中から':review?'期限の復習':'次のレッスン')+' '+pad(l.no,3)+'　/　'+c.title)}${mark(l)}</div>
 <h2 class="lesson-objective">${esc(l.title)}</h2><div class="leadline"><p lang="en" class="lead ${l.en.length>29?'long':''}">${review||s?esc(l.prompt):l.parts.map(p=>p.focus?'<i>'+p.en+'</i>':p.en).join(' ')}</p>${say(review||s?l.prompt:l.en)}</div>
 ${link('lesson/'+l.id,action+icon('next'),'btn primary')}
 <div class="steps">${s?'次は「'+stepLabels[order(s)[s.pos]]+'」から':review?'お手本を見ずに、まず一言':'図解　›　語順　›　読解　›　発話'} <span>約 ${review?3:5} 分</span></div></div>`;
 return heading('今日のレッスン',dt.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'long'}).toUpperCase(),link('stats',`<b>${n}</b> / ${lessons.length} 完了${progress(n,lessons.length)}`,'miniProgress'))+
 `<div class="grammar-week" aria-label="直近7日間のレッスン完了数">${indices(7).map(i=>{const at=dayAt(i-6),total=state.log.filter(e=>e.kind==='lesson'&&date(e.at)===date(at)).length;return `<div class="${total?'practiced':''}" aria-label="${date(at)} 完了${total}回"><small>${i===6?'今日':'日月火水木金土'[new Date(at).getDay()]}</small><b>${total||'–'}</b></div>`}).join('')}</div><div class="homegrid"><div>${box(body+art(scene(l),'wide'),'hero')}${today?'<p class="minor">今日の学習　'+today+' 回完了</p>':''}</div>
 <div class="stack">
 <study-switch current="grammar"></study-switch>
 ${box(row('review','復習 '+wait+'件',wait?'期限の早い順に確認':'次回の予定と苦手な項目','stats')+row('live','会話の瞬発練習','相手の一言に、英語で返す','live/say')+row('file','USCPA 読解演習','FAR・REG・TCP・AUD','live/case')+row('grid','図解で比べる','語順・時制・条件など '+diagrams.length+'テーマ','visual'),'list shortcuts')}
 <div><div class="between subhead"><h2>この先のレッスン</h2>${link('map','全12章 '+icon('chev',14),'textlink')}</div>
 ${box([...lessons.slice(l.no),...lessons.slice(0,l.no-1)].slice(0,3).map(lessonRow).join(''),'list')}</div>
 ${link('guide',icon('help',16)+' はじめての方へ・使い方と設定','textlink helpLink')}</div></div>`;
}
function lessonRow(l){
 const r=rec(l),status=state.sessions[l.id]?'途中':r?(r.due<=Date.now()?'復習':r.level>=3?'定着目安':'完了'):'';
 return link('lesson/'+l.id,`<span class="number">${pad(l.no,3)}</span>${desc(l.title,l.en)}${starred(l)?icon('mark',15):''}${status?'<small class="label">'+status+'</small>':''}${icon('chev',16)}`,'row');
}
const chips=(arr,sel,action)=>`<div class="chips">${arr.map(t=>button(action,t,t,'chip',`aria-pressed="${sel===t}"`)).join('')}</div>`;
function visual(){
 const d=diagrams.find(x=>String(x.no)===key)||diagrams[0],l=lessons[d.no-1];
 return heading('図解で比べる','VISUAL GRAMMAR　/　'+diagrams.length+' THEMES')+
 `<div class="homegrid diagramPage"><div>${box(tag('タップして違いを確認')+contrast(d.no)+link('lesson/'+l.id,'対応レッスンで練習 '+icon('next',17),'btn primary'))}
 <small class="caption">図の切り替えだけでは、学習記録や復習日は変わりません。</small></div>
 <div><h2 class="labelhead">テーマを選ぶ</h2>${box(diagrams.map((ex,i)=>link('visual/'+ex.no,'<span class="number">'+pad(i+1)+'</span>'+desc(ex.title,ex.labels.join(' / '))+icon(ex===d?'check':'chev',16),'row'+(d===ex?' viewed':''))).join(''),'list')}</div></div>`;
}
function catalogue(){
 return heading('文法一覧','CURRICULUM　/　12 CHAPTERS',link('visual',icon('grid',16)+'図解','textlink'))+
 `<div class="search">${icon('search')}<input id="search" value="${esc(query)}" type="search" autocomplete="off" placeholder="現在完了、unless、期限…" aria-label="文法・英語・例文を検索"></div>
 ${chips(['すべて','未学習','復習待ち','苦手','保存済み'],currentFilter,'filter')}
 <div id="results">${results()}</div>`;
}
function results(){
 const terms=query.trim().normalize('NFKC').toLowerCase().split(/\s+/);
 const filter=l=>{
  const full=[chapters[l.chapter].title,l.title,l.rule,l.en,l.ja,l.alt,l.compare,l.subject,l.passage,l.why,l.sample].join(' ').normalize('NFKC').toLowerCase();
  return terms.every(k=>full.includes(k))&&({'すべて':true,'未学習':!rec(l),'復習待ち':rec(l)?.due<=Date.now(),'苦手':weak(l),'保存済み':starred(l)})[currentFilter];
 };
 const blocks=chapters.map(c=>{
  const list=c.units.filter(filter);if(!list.length)return '';
  const count=c.units.filter(rec).length;
  return `<details class="card chapter" data-n="${c.index}" ${(query||currentFilter!=='すべて'||focusedChapter===c.index)?'open':''}><summary><span class="chapterNo">${pad(c.index+1)}</span>${desc(c.title,c.goal)}<div class="numeral">${count} / 10${progress(count,10)}</div>${icon('chev',16)}</summary><div class="list">${list.map(lessonRow).join('')}</div></details>`;
 }).join('');
 return blocks||box('<p>該当する項目はありません。</p>'+button('reset','検索条件をクリア'));
}
function phrase(t,cls=''){return `<div class="phrase ${cls}"><p lang="en">${esc(t)}</p>${say(t)}</div>`}
function chunks(l){return `<div class="chunks">${l.parts.map(p=>button('listen','<span lang="en">'+p.en+'</span><small>'+p.role+'</small>',p.en,p.focus?'chunk focus':'chunk')).join('')}</div>`}
function explanation(l){
 return `${chunks(l)}<p class="translation">${l.ja}</p>${graph(l)}<p class="rule">${l.rule}</p>
 ${contrast(l.no)}
 <details class="contrast"><summary>別の言い方と比べる</summary>${phrase(l.alt)}<p>${l.compare}</p></details>`;
}
function understand(l){
 return box(art(scene(l))+`<div class="pane">${tag('SCENE　/　相手の一言')}${phrase(l.cue,'cue')}<div class="between">${tag('YOUR TURN　/　文のしくみ')}${say(l.en,'全文')}</div>
 ${explanation(l)}<small>文のまとまりをタップすると、音声を聞けます。</small></div>`,'flush');
}
function build(l,s){
 const ready=s.chosen.length===s.bank.length,ok=ready&&s.chosen.every((v,i)=>i===v),end=s.show;
 return box(`${tag('BUILD　/　英文を組み立てる')}<h2 class="question">${l.ja}</h2>
 <p class="minor">例文と同じ順にタップ。選んだ語を押すと戻せます。</p>
 <div class="slots" aria-label="作った英文" aria-live="polite">${s.chosen.map((v,i)=>button('remove',esc(l.parts[v].en),i,'word placed',end?'disabled':'')).join('')}${!ready?'<span class="empty">…</span>':''}</div>
 <div class="choices" ${end?'hidden':''}>${s.bank.map(v=>button('place',esc(l.parts[v].en),v,'word',s.chosen.includes(v)||end?'disabled':'')).join('')}</div>
 ${end?`<div class="feedback ${ok?'':'retry'}" role="status"><b>${ok?'例文と一致しました':'例文の語順を確認しましょう'}</b>${chunks(l)}<p>${l.rule}</p>${say(l.en,'全文を聞く')}</div>`:
 `<div class="between">${button('retry','最初から','','textlink')}${button('showBuild','例文を確認','','textlink')}</div>
 ${s.tried&&!ok?'<p class="minor" role="status">例文とは違う語順です。手がかりを見て、もう一度。</p><p class="rule">'+l.parts.map(p=>p.role).join(' → ')+'</p>':''}
 ${button('check','答え合わせ','','btn primary',ready?'':'disabled')}`}`);
}
const plain=t=>t.replace(/[\[\]]/g,'');
function wordSearch(t){
 const words=[...new Set(plain(t).toLowerCase().match(/[a-z]+/g))].filter(k=>k.length>=3&&!['the','and','was','that','are','were','this','have','has','did','had','she','his','you','with','for'].includes(k));
 return words.length?'<details class="wordlinks"><summary>単語帳で調べる</summary><small>語を選ぶと Word Lab で登録済みの単語を検索します。見つからない場合は原形でも検索してください。</small><div class="choices">'+words.map(k=>'<a class="chip" href="../#term='+encodeURIComponent(k)+'">'+k+icon('link',13)+'</a>').join('')+'</div></details>':'';
}
const marked=t=>esc(t).replace(/\[([^\]]*)\]/g,'<mark>$1</mark>');
function reading(l,s,isCase=false){
 const show=s.answer>=0,list=[l.right,l.wrong,l.other];
 return box(`<div class="between">${tag(l.subject+'　/　'+(isCase?'CASE READING':'USCPA ENGLISH'))}${say(plain(l.passage))}</div>
 <p class="passage ${isCase?'casepass':''}" lang="en">${show?marked(l.passage):plain(l.passage)}</p>
 <h2 class="question ${isCase?'caseq':''}">${esc(l.question)}</h2>
 <div class="options">${s.options.map((n,i)=>button('answer',`<span>${'ABC'[i]}</span><strong>${esc(list[n])}</strong>${show&&(!n||n===s.answer)?icon(n?'cross':'check'):''}`,n,'option '+(show?(n===0?'correct':n===s.answer?'incorrect':''):''),show?'disabled':'')).join('')}</div>
 ${show?`<div role="status" class="feedback ${s.answer?'retry':''}"><b>${s.answer?'もう一度、色のついた箇所に注目':'正解'}　·　${l.right}</b><p>${l.why}</p></div><details class="contrast translationFold"><summary>日本語訳を確認する</summary><p>${l.meaning}</p></details>
 <div class="between">${isCase?link('lesson/'+lessons[l.no-1].id,'文法を確認する '+icon('chev',14),'textlink'):''}
 </div>${wordSearch(l.passage)}`:''}`);
}
function recorder(){
 return `<div class="recordbar"><button class="record" type="button" data-do="record" id="record">${icon('mic',18)} 録音して確認</button><small>任意・最長30秒</small></div><div id="player"></div>`;
}
function speak(l,s){
 return box(`${art(scene(l))}<div class="pane">${tag('SPEAK　/　相手に返す')}${phrase(l.prompt)}
 <p class="task">${l.task}</p><p class="minor">同じ意味なら別の言い方でも大丈夫です。声に出してから、お手本と比べましょう。</p>
 ${recorder()}
 <div id="reveal" ${s.peek?'':'hidden'}>${tag('ONE POSSIBLE ANSWER')}${phrase(l.sample)}<p class="rule">${l.rule}</p>
 <p class="minor">お手本を見る前に、どのくらい言えましたか？</p><div class="grade">${labels.map((t,i)=>button('rate',t,i,'btn '+(i===2?'solid':''))).join('')}</div></div>
 ${s.peek?'':button('peek','お手本を見る'+icon('next'),'','btn primary')}</div>`,'flush');
}
function lesson(l){
 const s=session(l),seq=order(s),step=seq[s.pos],end=step===0||step===1&&s.show||step===2&&s.answer>=0;
 const buttonNext=end?nextBtn(s.pos+1===seq.length?'結果を確認':stepLabels[seq[s.pos+1]]+'に進む'):'';
 return `<div class="between">${back('home','今日へ')}${tag((s.review?'REVIEW':'LESSON')+'　'+pad(l.no,3))}${mark(l)}</div>
 <h1 class="lessonTitle">${l.title}</h1>
 <div class="lesson-progress"><b>ステップ ${s.pos+1} / ${seq.length} · ${stepLabels[step]}</b><progress value="${s.pos}" max="${seq.length}" aria-label="完了した学習ステップ"></progress></div><div class="progress">${seq.map((n,i)=>`<span class="${s.pos>=i?'on':''}" ${s.pos===i?'aria-current="step"':''}>${i+1}　${stepLabels[n]}</span>`).join('')}</div>
 ${[understand,build,reading,speak][step](l,s)}
 ${buttonNext}
 ${step!==0?`<details class="card refresher" id="refresh"><summary>解説を見直す</summary>${explanation(l)}</details>`:''}
 ${link('map','文法一覧へ戻る','back')}`;
}
function finish(l){
 const r=rec(l);if(!r)return home();
 const next=nextLesson();
 return box(`${art(2)}<div class="pane">${tag('LESSON '+pad(l.no,3)+'　/　COMPLETE')}<h1>レッスン完了</h1>${phrase(l.en)}
 <div class="summaryline"><span>語順<b>${r.build?'一度で一致':'要復習'}</b></span><span>読解<b>${r.read?'正解':'要復習'}</b></span><span>発話<b>${labels[r.say]}</b></span></div>
 <p class="rule">次の復習は <b>${dayLabel(r.due)}</b>。期限が来ると「今日」に表示します。</p>
 ${link('lesson/'+next.id,(next===l?'もう一度練習':'次のレッスン')+icon('next'),'btn primary')}
 ${link('home','今日はここまで','back')}</div>`,'flush');
}
function practice(){
 const current=mode==='case',oral=mode==='say',collection=current?cases:lessons;
 const list=collection.filter(l=>oral||subject==='すべて'||l.subject===subject);
 const orderByPractice=[...list].sort((a,b)=>(latest(a.id,mode)?.at||0)-(latest(b.id,mode)?.at||0));
 const preview=oral?'場面を変えて、英語で一言返します。':current?'短い資料から条件を拾う、オリジナルの英文3択です。':'一文の意味を日本語の2択で確認します。';
 return heading('実践','PRACTICE')+`<div class="segments">${[['case','長文読解'],['read','短文読解'],['say','会話']].map(([id,t])=>link('live/'+id,t,id===mode?'on':'')).join('')}</div>
 ${oral?'':chips(['すべて','FAR','REG','TCP','AUD'],subject,'subject')}
 <div class="homegrid"><div>${box(art(oral?2:current?1:3)+`<div class="pane">${tag(oral?'SPEAKING':(subject==='すべて'?'USCPA':subject)+'　/　READING')}<h2>${oral?'会話の瞬発練習':current?'資料と設問を読む':'一文の意味をつかむ'}　${list.length}題</h2><p>${preview}</p>${link(mode+'/'+orderByPractice[0].id,'1問練習する'+icon('next'),'btn primary')}<small>未実施を優先。単独練習は復習日を変更しません。</small></div>`,'flush')}</div><div>${current?box(list.map(l=>{
  const r=latest(l.id,'case');return link('case/'+l.id,`<span class="number">${l.subject}</span>${desc(l.title,l.signal)}${r?(r.read?icon('check',17):'<small>再挑戦</small>'):''}${icon('chev',16)}`,'row');
 }).join(''),'list'):chapters.map(c=>{
  const items=list.filter(l=>l.chapter===c.index);if(!items.length)return '';
  return `<details class="card chapter"><summary><span class="number">${pad(c.index+1)}</span><b class="grow">${c.title}</b>${items.length}${icon('chev',15)}</summary><div class="list">${items.map(l=>link(mode+'/'+l.id,desc(l.title,oral?l.prompt:l.subject+' · '+pad(l.no,3))+icon('chev',15),'row')).join('')}</div></details>`;
 }).join('')}</div></div>`;
}
function drill(l){
 if(!solo)solo={answer:-1,options:shuffle(indices(page==='case'?3:2)),peek:false,say:-1};
 const isOral=page==='say',finished=isOral?solo.say>=0:solo.answer>=0;
 const others=(page==='case'?cases:lessons).filter(v=>v.id!==l.id&&(isOral||subject==='すべて'||v.subject===subject));
 const next=shuffle(others).sort((a,b)=>(latest(a.id,page)?.at||0)-(latest(b.id,page)?.at||0))[0];
 return back('live/'+page,'実践へ')+(isOral?(finished?box(tag('SPEAKING　/　'+labels[solo.say])+phrase(l.sample)+`<p class="rule">${l.rule}</p>`):speak(l,solo)):reading(l,solo,page==='case'))+(finished?link(page+'/'+next.id,'次の1問へ'+icon('next'),'btn primary')+(page!=='case'?link('lesson/'+l.id,'対応するレッスンへ','back'):''):'');
}
function stats(){
 const completed=done(),pending=due(),log=state.log;
 const mastered=completed.filter(l=>rec(l).level>=3).length;
 const metric=(key,flag)=>{const entries=log.filter(e=>e[key]!==undefined);return entries.length?entries.filter(e=>e[key]===flag).length+' / '+entries.length:'—'};
 const days=indices(7).map(i=>{const t=dayAt(i-6);return {at:t,n:log.filter(e=>date(e.at)===date(t)).length}});
 const highest=Math.max(1,...days.map(x=>x.n));
 const upcoming=completed.filter(l=>rec(l).due>Date.now()).sort((a,b)=>rec(a).due-rec(b).due);
 return heading('学習記録','PROGRESS')+`<div class="homegrid"><div class="stack">
 ${box(`<div class="between">${tag('LESSONS')}<small>定着の目安　${mastered}項目</small></div><p class="display">${completed.length} <span>/ ${lessons.length}</span></p>${progress(completed.length,lessons.length)}<div class="summaryline"><span>語順一致<b>${metric('build',true)}</b></span><span>読解正解<b>${metric('read',true)}</b></span><span>自力発話<b>${metric('say',2)}</b></span></div><small>単独練習も含む回数です。発話は自己評価です。</small>`)}
 ${box(`<h2>直近7日間</h2><div class="week">${days.map(d=>`<div><strong>${d.n}</strong><em style="height:${3+d.n/highest*66}px"></em><small>${new Date(d.at).getDate()}日</small></div>`).join('')}</div><small>レッスン完了と実践の解答を各1回として集計</small>`)}
 ${box(button('filterGo',icon('review')+desc('苦手　'+completed.filter(weak).length+'項目','直近のレッスンで要練習')+icon('chev',16),'苦手','row')+button('filterGo',icon('mark')+desc('保存済み　'+state.marks.length+'項目','あとで見直したい文法')+icon('chev',16),'保存済み','row'),'list')}
 </div><div class="stack"><div><h2 class="labelhead">復習待ち　${pending.length}件</h2>
 ${pending.length?box(pending.map(lessonRow).join(''),'list'):box('<p>期限の来た復習はありません。</p>'+link('home','今日のレッスンへ '+icon('next',15),'textlink'))}</div>
 ${upcoming.length?'<div><h2 class="labelhead">次の復習</h2>'+box(upcoming.slice(0,8).map(l=>link('lesson/'+l.id,desc(l.title,dayLabel(rec(l).due))+icon('chev',16),'row')).join(''),'list')+'</div>':''}
 ${log.length?'<div><h2 class="labelhead">最近の学習</h2>'+box(log.slice(-8).reverse().map(e=>{const item=ID.get(e.id)||CASE.get(e.id);return link(e.kind+'/'+e.id,desc(item.title,short(e.at)+' · '+({lesson:'レッスン',say:'会話',read:'短文',case:'長文'})[e.kind]+' · '+(e.say!==undefined?labels[e.say]:e.read?'正解':'要復習'))+icon('chev',16),'row')}).join(''),'list')+'</div>':''}
 ${link('guide','復習の仕組み・バックアップ '+icon('chev',14),'textlink')}</div></div>`;
}
function guide(){
 const fold=(t,html,open=false)=>`<details class="card info" ${open?'open':''}><summary>${t}</summary>${html}</details>`;
 return back('home','今日へ')+heading('使い方と設定','GRAMMAR LAB　/　GUIDE')+
 `<div class="stack" id="embedded-user-guide">
 ${fold('最初の1日　目安10分',`<ol>
 <li>「今日」から1レッスン。英語を聞いたら、色のついた部分をタップして、語順と意味を確認します。</li>
 <li>例文を組み立て、USCPAの英文を1問読みます。色がついた根拠を声に出してください。必要なときは「日本語訳を確認する」を開きます。「単語帳で調べる」で、該当する英単語を Word Lab で検索できます。</li>
 <li>相手の一言に自分で返します。答えの丸暗記は不要です。同じ文法で意味を伝えられたかを自己評価します。</li>
 <li>残り時間は「実践」で会話を1問、または短い資料を1題。翌日以降は復習を優先します。</li></ol>${link('lesson/'+nextLesson().id,'レッスンへ '+icon('next',16),'textlink')}`,true)}
 ${fold('目的別の近道・文法用語',`<p>「図解で比べる」でボタンを選ぶと、英文・図・解説が変わります。音声ボタンで違いを聞き、意味を自分の言葉で説明してみてください。記録を付けたいときは「対応レッスンで練習」へ進みます。</p>
 ${row('grid','図解で比べる','文法を一つずつ切り替えて試す','visual')}
 <p>最初は01〜03章の語順・質問・時間から。文法名が分からないときは例文の語で検索できます。</p>
 ${row('live','会話を続けたい','依頼・省略・言い直し','lesson/speech-2')}
 ${row('file','USCPAの設問に慣れたい','EXCEPT・部分否定・時点','lesson/exam-1')}
 ${row('clock','時制のイメージをつかむ','過去形・現在完了の違い','lesson/time-7')}
 <p>S は主語、V は動詞、O は動作の対象となる目的語、C は主語や目的語の説明をする補語。名詞は人や物、代名詞はその代わり、形容詞は名詞の性質、副詞は動作や程度を表します。</p>
 <p>原形は go、過去形は went、過去分詞は gone、ing 形は going。進行形は be と ing、受け身は be と過去分詞、完了形は have と過去分詞を組み合わせます。</p>`)}
 ${fold('復習日・定着・記録の見方',`<p>途中のレッスン → 期限の早い復習 → 未完了の順に提案。復習は説明を先に見ず、発話から始めます。途中のレッスンは項目ごとに保存します。</p>
 <p>語順が初回で一致し読解も正解、発話も「自力」なら翌日、以後は3・7・14・30・60日後。3回連続の成功から「定着目安」です。前倒しの成功で次回日は延ばしません。</p>
 <p>語順の不一致・例文の先取り・読解の誤答・発話の「もう一度」は10分後、ほかの誤答がなく発話だけ「ヒントあり」は翌日。語順の解説を答え合わせ前に開いた場合も10分後です。いずれも連続段階を戻し、苦手に表示します。語順は例文との一致を確認し、別の自然な英文までは採点しません。</p>
 <p>「実践」は単独練習です。読解は選んだ時点、会話は自己評価時点で記録します。復習日は変わりません。間隔・所要時間は運用上の目安で、合否や英語力の判定ではありません。</p>`)}
 ${box(`<h2>音声と表示</h2><p>英語の読み上げ速度</p>${chips(['0.7倍','0.9倍','1.1倍'],state.rate+'倍','speed')}
 ${say('Could you send me the file?', '試しに聞く')}<p class="minor">端末の英語音声を使用します。録音はボタンを押したときだけマイクを使い、この画面を離れると破棄します。発音の自動判定はありません。音声なしでも学習できます。</p>
 ${button('systemTheme','端末の配色に合わせる','','textlink')}`)}
 ${box(`<h2>ホーム画面と保存</h2><p>iPhoneのSafariで開き、共有 → ホーム画面に追加 →「ウェブアプリとして開く」をオン。ホーム画面から一度オンラインで開いてください。</p>
 <p class="minor" id="offline">${offline}</p><p>文法の記録はこの端末のブラウザ内に保存します。別の端末やSafariとホーム画面版で記録が分かれることがあります。自動同期はありません。機種変更やサイトデータ削除の前に書き出してください。</p>
 <div class="tools">${button('export','JSONに保存')}${button('import','記録を復元')}</div><small>復元は確認後、このアプリの記録と設定を置き換えます。既存の単語帳や会話アプリには影響しません。</small>`)}
 <div><h2 class="labelhead">関連アプリ</h2>${box(ext('../','USCPA Word Lab')+ext('../fluency/','FLUENCY LAB')+ext('../../uscpa-knowledge-lab/','USCPA Knowledge Lab')+ext('../../study-os/daily-guide.html#apps','DAILY GUIDE'),'list')}</div>
 ${fold('教材の範囲・参考資料・更新履歴',`<p>2027年1月2日 · v1.2.1　「教材を切り替える」から単語帳・英会話・USCPA論点演習を開けます。ほかの教材から「再開」を選ぶと、このブラウザで直近に取り組んだ未完了レッスンの続きに戻ります。実践の単発問題と録音は対象外です。オンラインで再読み込みしてください。</p><p>2026年12月30日 · v1.1.1　アイコンを濃紺の背景に白いGと金色の本を配したデザインに変更。学習・保存の仕様変更なし。通常の操作は不要です。ホーム画面に追加し直す場合は、先に元のアプリで「JSONに保存」を実行してください。</p><p>2026年12月30日 · v1.1　「今日」と「文法一覧」から見られる図解を20テーマ追加。各図の英文を切り替えて再生できます。短文120問と資料12問の解答後に日本語訳を開けます。一覧の開閉記号も整理しました。前の版が表示されるときはオンラインで一度閉じ、開き直してください。記録の移行は不要です。</p><p>2026年12月30日 · v1.0　全12章120項目、会話と短文各120問、資料読解12問。初回は通信できる状態で起動します。</p><p>日常会話と業務・試験の読解を対象に、基礎から発展までを選んだ独自教材です。設問はすべて自作で、公式問題の再現や法律・会計処理の解説ではありません。米国英語を基本にしています。</p>
 ${ext('https://learnenglish.britishcouncil.org/free-resources/grammar','British Council · 文法項目')}
 ${ext('https://dictionary.cambridge.org/us/grammar/british-grammar/','Cambridge · 英文法と会話')}
 ${ext('https://www.aicpa-cima.com/resources/article/learn-what-is-tested-on-the-cpa-exam','AICPA · 試験の形式と範囲')}
 ${ext('https://doi.org/10.1111/lang.12479','Kim &amp; Webb · 第二言語の分散学習')}
 ${ext('https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf','IES · 図解と想起練習')}`)}
 </div>`;
}
let voice=null,recording=null,clip=null,serial=0,offline='オフライン用教材を準備しています。';
function stopAudio(){
 voice=null;window.speechSynthesis?.cancel();$('#player audio')?.pause();
}
function listen(t){
 stopAudio();
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return toast('端末の英語読み上げが使えません');
 const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=state.rate;
 const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')==='en-US'&&v.localService);
 if(v)u.voice=v;
 u.onerror=e=>{if(voice===u&&!['canceled','interrupted'].includes(e.error))toast('英語音声を再生できません。端末の音声設定をご確認ください')};
 voice=u;speechSynthesis.speak(u);
}
function stopRecording(){
 if(recording){
  const r=recording;recording=null;clearTimeout(r.timer);
  if(r.rec.state!=='inactive')r.rec.stop();r.stream.getTracks().forEach(t=>t.stop());
 }
}
function clearAudio(){
 serial++;stopAudio();stopRecording();
 if(clip){URL.revokeObjectURL(clip);clip=null}
}
async function record(btn){
 if(recording){stopRecording();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast('この環境では録音が使えません。声に出して続けられます');
 clearAudio();const token=serial;
 const field=$('#player');field.textContent='';let stream;
 btn.disabled=true;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==serial||document.hidden){stream.getTracks().forEach(t=>t.stop());return}
  const rec=new MediaRecorder(stream),parts=[];
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onstop=()=>{
   if(recording?.rec===rec)stopRecording();
   if(token!==serial||!field.isConnected)return;
   btn.innerHTML=icon('mic',18)+' 録り直す';
   if(!parts.length)return toast('音声を取得できませんでした');
   clip=URL.createObjectURL(new Blob(parts,{type:parts[0].type||rec.mimeType}));
   const a=document.createElement('audio');a.controls=true;a.src=clip;field.replaceChildren(a);
  };
  rec.onerror=()=>{stopRecording();toast('録音を停止しました')};
  rec.start();recording={rec,stream,timer:setTimeout(stopRecording,30000)};
  btn.innerHTML=icon('mic',18)+' 録音を止める';
 }catch{stream?.getTracks().forEach(t=>t.stop());toast('録音にはマイクの許可が必要です。録音なしでも続けられます')}
 finally{btn.disabled=false}
}
function showPage(scroll=true){
 const l=ID.get(key);chrome();
 const views={home,map:catalogue,stats,guide,live:practice,visual};
 if(Object.hasOwn(views,page))main.innerHTML=views[page]();
 else if(l&&page==='lesson')main.innerHTML=lesson(l);
 else if(l&&page==='done')main.innerHTML=finish(l);
 else if(l&&['say','read'].includes(page))main.innerHTML=drill(l);
 else if(page==='case'&&CASE.has(key))main.innerHTML=drill(CASE.get(key));
 else main.innerHTML=home();
 if(['lesson','done','live','read','say','case'].includes(page))main.insertAdjacentHTML('beforeend','<study-switch current="grammar"></study-switch>');
 main.className=['lesson','done','guide','case','read','say'].includes(page)?'narrow':'';
 if(scroll){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
function route(){
 clearAudio();solo=null;
 if(location.hash==='#continue'){
  const unfinished=active();
  history.replaceState(null,'',location.pathname+location.search+(unfinished?'#lesson/'+unfinished.id:'#home'));
 }
 const dest=location.hash.slice(1).split('/');
 page=dest[0]||'home';key=dest[1]||'';
 if(page==='live'&&['say','read','case'].includes(key))mode=key;
 showPage();
}
function download(){
 const blob=new Blob([JSON.stringify({app:KEY,state})],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='GrammarLab-'+date()+'.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$('#pick').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{
  const data=JSON.parse(await file.text());if(data.app!==KEY)throw Error();
  const x=validate(data.state);
  if(!confirm('このアプリの現在の記録と設定を、選んだファイル（完了 '+Object.keys(x.records).length+' 項目）で置き換えますか？'))return;
  if(locked||localStorage.getItem(KEY)!==saved)return toast('記録を保護中です。再読み込み後にお試しください。');
  const value=JSON.stringify(x);localStorage.setItem(KEY,value);saved=value;state=x;showPage();toast('復元しました');
 }catch{toast('復元できませんでした。Grammar Lab のバックアップをご確認ください')}
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-do]');if(!b||b.disabled)return;
 const a=b.dataset.do,v=b.dataset.v,n=+v,l=ID.get(key),s=page==='lesson'?state.sessions[key]:solo;
 if(a==='theme'||a==='systemTheme'){
  state.theme=a==='theme'?(theme()?'light':'dark'):'auto';save();chrome();if(a==='systemTheme')toast('端末の配色に合わせました');return;
 }
 if(a==='listen'){if(recording)return toast('先に録音を止めてください');listen(v);return}
 if(a==='contrast'){
  const demo=b.closest('[data-diagram]');if(!demo)return;
  stopAudio();
  const wrap=document.createElement('div');wrap.innerHTML=contrast(+demo.dataset.diagram,n);
  const fresh=wrap.firstElementChild;
  if(fresh){
   const controls=demo.querySelectorAll('button[data-do="contrast"]');
   controls.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));
   demo.querySelector('[aria-live]').innerHTML=fresh.querySelector('[aria-live]').innerHTML;
  }
  return;
 }
 if(a==='record'){record(b);return}
 if(a==='mark'){
  state.marks=state.marks.includes(v)?state.marks.filter(x=>x!==v):[...state.marks,v];
  b.setAttribute('aria-pressed',String(state.marks.includes(v)));save();toast(state.marks.includes(v)?'保存済みに追加しました':'保存済みから外しました');return;
 }
 if(a==='speed'){state.rate=parseFloat(v);save();showPage(false);return}
 if(a==='export')return download();
 if(a==='import')return $('#pick').click();
 if(a==='subject'){subject=v;showPage(false);return}
 if(['filter','filterGo','reset'].includes(a)){
  currentFilter=v||'すべて';if(a!=='filter')query='';
  if(a==='filterGo')location.hash='map';else showPage(false);return;
 }
 if(!s)return;
 const stage=page==='lesson'?order(s)[s.pos]:page==='say'?3:2;
 if(a==='peek'&&stage===3){
  stopRecording();s.peek=true;if(page==='lesson')save();
  $('#reveal').hidden=false;b.remove();$('#reveal').scrollIntoView({block:'nearest'});return;
 }
 if(a==='rate'&&stage===3&&s.peek&&s.say<0){
  s.say=n;clearAudio();
  if(page==='say'){state.log.push({kind:'say',id:key,say:n,at:Date.now()});save();showPage();return}
 }else if(a==='answer'&&stage===2&&s.answer===-1){
  s.answer=n;
  if(page!=='lesson')state.log.push({kind:page,id:key,read:n===0,at:Date.now()});
  save();showPage(false);main.querySelector('.feedback')?.scrollIntoView({block:'nearest'});return;
 }else if(stage===1&&!s.show){
  if(a==='place'&&!s.chosen.includes(n))s.chosen.push(n);
  if(a==='remove')s.chosen.splice(n,1);
  if(a==='retry')s.chosen=[];
  if(a==='showBuild'){s.tried=true;s.show=true}
  if(a==='check'&&s.chosen.length===s.bank.length){
   if(s.chosen.every((x,i)=>x===i))s.show=true;
   else {s.tried=true;s.chosen=[]}
  }
  save();showPage(false);return;
 }else if(a!=='next')return;
 if(page!=='lesson'||(stage===2&&s.answer===-1)||(stage===3&&s.say===-1))return;
 clearAudio();
 if(s.pos===order(s).length-1){
  complete(l,s);location.replace('#done/'+l.id);
 }else{s.pos++;save();showPage()}
});
main.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;$('#results').innerHTML=results()}});
main.addEventListener('toggle',e=>{
 if(e.target.matches('details[data-n][open]'))focusedChapter=+e.target.dataset.n;
 if(e.target.id==='refresh'&&e.target.open&&page==='lesson'){
  const s=state.sessions[key];if(order(s)[s.pos]===1&&!s.show){s.tried=true;save()}
 }
},true);
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',clearAudio);
let lastDay=date();
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopAudio();stopRecording();return}
 if(['home','stats'].includes(page))showPage(false);
});
setInterval(()=>{if(document.hidden)return;const d=date();if(['stats','home'].includes(page)&&(lastDay!==d||done().some(l=>rec(l).due>Date.now()-30000&&rec(l).due<=Date.now())))showPage(false);lastDay=d},30000);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>chrome());
route();
function offlineStatus(t){offline=t;if($('#offline'))$('#offline').textContent=t}
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async r=>{
  const ready=await navigator.serviceWorker.ready;
  if(ready.scope===r.scope||r.active)offlineStatus('オフライン用教材は準備済みです。外部リンクと一部の音声には通信が必要です。');
  else r.installing?.addEventListener('statechange',()=>{if(r.active)offlineStatus('オフライン用教材は準備済みです。')});
 }).catch(()=>offlineStatus('オフライン用教材を準備できません。通信を確認してください。'));
}else offlineStatus('ここではオフライン保存は使えません。');
