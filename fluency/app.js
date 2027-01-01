import {speakingPrompts} from './situational-english.js';
import {linkedWords,cardWord,buildSession} from './plan.js';
import {courseMap} from './roadmap.js?v=28';
import {dailyHome,todayPlan} from './daily.js?v=29';
import {createTalk} from './talk.js?v=29';
import {createCourse} from './course.js?v=29';
import {createLive} from './live.js';
import {units,modes,scenarios,stories} from './material.js';
import {createStudio} from './studio.js';
import {localDay,targetMatches,measurementCards,skillStats,latestMeasurement,proficiency,toeicCefr,makeScoreEntry,latestToeic} from './measurement.js';
const KEY='fluency-lab-v1', GENERAL='english-lab-2026-11-v1', CPA='uscpa-wordlab-v1', DAY=86400000;
const backupKeys=[KEY,GENERAL,CPA,'english-lab-current-session-v1','english-lab-retention-v1','uscpa-wordlab-retention-v1','uscpa-wordlab-study-session-v2','uscpa-wordlab-study-contexts-v3','uscpa-wordlab-speech-rate-v1','uscpa-wordlab-display-theme-v1'];
const fresh=()=>({version:1,theme:'system',minutes:10,help:'auto',level:'A1',added:[],log:[],review:{},session:null,exams:[],measurements:[],toeicScores:[],first:Date.now()});
const state=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)||'{}'));
if(!Array.isArray(state.measurements))state.measurements=[];
if(!Array.isArray(state.toeicScores))state.toeicScores=[];
const $=s=>document.querySelector(s), view=$('#view');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.normalize('NFKC').trim().toLowerCase().replace(/[.,?!]/g,'').replace(/\s+/g,' ');
const btn=(a,label,v='',primary=false)=>'<button data-a="'+a+'" data-v="'+esc(v)+'" class="'+(primary?'primary':'')+'">'+esc(label)+'</button>';
const options=(list,selected)=>list.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(t)+'</option>').join('');
const title=(s,t='')=>'<h2>'+esc(s)+'</h2>'+(t?'<p class="sub">'+esc(t)+'</p>':'');
const block=html=>'<section>'+html+'</section>';
const all=()=>units.concat(state.added),levels=['A1','A2','B1','B2'];
window.addEventListener('storage',e=>{if(e.key===CPA)course.refresh();if(e.key===KEY&&e.newValue){try{Object.assign(state,JSON.parse(e.newValue));if(!state.session&&page==='study')page='home';if(page==='talk')talk.clearMedia();if(page==='live')live.leave();course.external();draw()}catch{}}});
const skill=m=>m==='grammar'?'文法':modes[m][1];
const sum=a=>a.reduce((s,v)=>s+v,0);
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{note('端末に保存できません。画面を閉じる前にバックアップしてください。');return false}}
let timer;
function note(s){$('#notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',6000)}
const tabs={home:'今日',map:'教材',review:'復習',insight:'分析',tools:'設定'};
const navPaths={home:'M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10',map:'M4 5h7v14H4zM13 5h7v14h-7',review:'M4 10a8 8 0 1 1 2 8M4 4v6h6',insight:'M4 19h16M6 15v-4M12 15V6M18 15V9',tools:'M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v6H4zM14 15h6v6h-6z'};
let page=(location.hash==='#course'||location.hash.startsWith('#course/'))?'course':location.hash==='#scenes'?'live':location.hash==='#roadmap'?'road':'home',quickWord=null;
if(location.hash==='#use-word'){
 try{
  const w=JSON.parse(sessionStorage.getItem('fluency-use-once')||'null');
  sessionStorage.removeItem('fluency-use-once');
  if(w?.source==='USCPA'&&typeof w.term==='string'&&w.term.trim()&&typeof w.ja==='string'){
   quickWord={m:'speaking',u:all().findIndex(x=>x[0]===state.level),word:cardWord(w)};
   page='useWord';
  }else note('単語帳のカードからもう一度開いてください。');
 }catch{note('単語を読み込めませんでした。')}
 history.replaceState(null,'',location.pathname+location.search);
}

function nextLesson(){
 const p=todayPlan(state);
 if(p.action==='card')return course.guide(p);
 if(p.action==='talk')return talk.guide(p.talkIds[0]);
 page='home';draw();window.scrollTo(0,0);
}
const talk=createTalk({nextLesson,state,save,esc,note,navigate:dest=>{page=dest;draw();window.scrollTo(0,0)}});
const live=createLive({backToCourse:()=>course.back(),state,save,esc,note,word:()=>quickWord?.word,navigate:dest=>{page=dest;draw();window.scrollTo(0,0)}});
const course=createCourse({nextLesson,state,save,esc,note,vocab,role:scene=>live.fromCourse(scene),navigate:dest=>{page=dest;draw();window.scrollTo(0,0)}});
let shownDay=localDay();
function refreshDay(){
 if(page==='home'&&shownDay!==localDay()&&!document.hidden)draw();
}
document.addEventListener('visibilitychange',refreshDay);
window.addEventListener('pageshow',refreshDay);
setInterval(refreshDay,60000);
window.addEventListener('pageshow',e=>{if(e.persisted&&['talk','live','course'].includes(page)){course.refresh();draw()}});
const studio=createStudio({state,all,esc,save,draw,note,open:()=>{page='studio';draw()}});
const SUN="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>",MOON="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z\"/></svg>";
function paintThemeButton(button,dark){if(!button)return;button.innerHTML=dark?SUN:MOON;button.setAttribute('aria-label',dark?'ライトモードに切り替える':'ダークモードに切り替える');button.title=button.getAttribute('aria-label')}
function resolvedDark(){return state.theme==='dark'||(state.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)}
function syncThemeColor(){const dark=resolvedDark();document.documentElement.dataset.theme=state.theme;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#131B25':'#F1F4F7');paintThemeButton($('#theme-toggle'),dark)}
$('#theme-toggle').addEventListener('click',()=>{state.theme=resolvedDark()?'light':'dark';save();syncThemeColor()});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',syncThemeColor);
function draw(){
 const target=page==='course'?course.hash():page==='road'?'#roadmap':page==='live'?'#scenes':'';
 if(target&&location.hash!==target)history.replaceState(null,'',target);
 if(!target&&['#roadmap','#scenes','#course'].includes(location.hash.split('/')[0]))history.replaceState(null,'',location.pathname+location.search);
 if(document.body.dataset.page==='course'&&page!=='course')course.leave();
 if(document.body.dataset.page==='live'&&page!=='live')live.leave();
 if(document.body.dataset.page==='talk'&&page!=='talk')talk.clearMedia();syncThemeColor();document.body.dataset.page=page;
 document.documentElement.dataset.theme=state.theme;
 $('nav').innerHTML=Object.entries(tabs).map(([k,v])=>'<button type="button" data-a="page" data-v="'+k+'" aria-current="'+(page===k||(page==='course'&&k===(course.guiding()?'home':'map'))||(['study','talk','useWord','road','live'].includes(page)&&k==='home')||(page==='studio'&&k==='map'))+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+navPaths[k]+'"/></svg><span>'+v+'</span></button>').join('');
 view.innerHTML=({home,map,review,insight,tools,study,useWord,road:()=>talk.road(true,courseMap(units,state.review,state.realTalk)),talk:talk.render,live:live.render,course:course.render,studio:studio.render}[page])();
 arrangeFluencyView();
 if(page==='talk')talk.mount();
 if(page==='live')live.mount();
 if(page==='course')course.mount();
}

const flOpen=new Set();
function flFold(node,key,label){
 if(!node)return;
 const d=document.createElement('details');d.className='fl-fold';d.open=flOpen.has(key);d.dataset.section=key;
 const s=document.createElement('summary');s.textContent=label;d.append(s);node.before(d);d.append(node);
 d.addEventListener('toggle',()=>{if(d.isConnected){if(d.open)flOpen.add(key);else flOpen.delete(key)}});
 return d;
}
function arrangeFluencyView(){
 const sections=[...view.children].filter(n=>n.tagName==='SECTION');
 if(page==='home'){
  const extra=document.createElement('div');extra.className='day-extra';
  view.append(extra);
  const details=flFold(extra,'home-more','追加の練習・測定・記録（任意）');
  const resume=sections.find(n=>n.querySelector('[data-a=resume]')),check=sections.find(n=>n.classList.contains('dailycheck')),training=sections.find(n=>n.querySelector('[data-a=daily]')),skills=sections.find(n=>n.querySelector('.skillstudio')),studioCard=sections.find(n=>n.querySelector('.studio-entry')),mission=sections.find(n=>n.classList.contains('mission')),activity=sections.find(n=>n.classList.contains('activity'));
  for(const n of sections)if(!n.matches('.day-guide,.day-map'))extra.append(n);
  for(const n of [resume,training,check,skills,studioCard,mission,activity])if(n)extra.append(n);
  if(resume||state.spokenCourse?.run||state.conversation?.session&&!state.conversation.session.guided)
   details.querySelector('summary').textContent='追加の練習・測定・記録（続きあり）';
  training?.classList.add('fl-training');if(mission)mission.classList.add('fl-compact-mission');
 }else if(page==='map'){
  const grammar=sections.find(n=>n.querySelector('button[data-a=unit]'));
  if(grammar){grammar.classList.add('fl-grammar');const headings=[...grammar.querySelectorAll(':scope > h3')];for(const heading of headings){
   const grid=heading.nextElementSibling;if(!grid?.classList.contains('grid'))continue;
   const d=document.createElement('details');d.className='fl-level';d.open=heading.textContent===state.level||flOpen.has('level-'+heading.textContent);const s=document.createElement('summary');s.textContent=heading.textContent+' ・ '+grid.querySelectorAll('button').length+'単元';d.append(s);heading.before(d);d.append(grid);const hr=d.nextElementSibling===heading?heading.nextElementSibling:null;heading.remove();if(hr?.tagName==='HR')hr.remove();
   const key='level-'+s.textContent.split(' ・ ')[0];d.addEventListener('toggle',()=>{if(d.isConnected){if(d.open)flOpen.add(key);else flOpen.delete(key)}});
  }}
  flFold(sections.find(n=>n.querySelector('button[data-a=mode]')),'map-skill','目的別の練習');
  // Registered vocabulary remains reachable with all original input controls.
  const last=sections.at(-1);if(last&&last!==grammar)flFold(last,'map-word','登録語で練習');
 }else if(page==='tools'){
  flFold(sections.find(n=>n.querySelector('#import')),'tools-ai','AI教材を追加');
  flFold(sections.find(n=>n.querySelector('#restore')),'tools-backup','バックアップ・復元');
 }else if(page==='insight'){
  // Detailed histories and existing chart content remain unchanged.
  const history=sections.find(n=>n.querySelector('summary')?.textContent.startsWith('日別の測定履歴'));
  if(history)history.classList.add('fl-history');
 }
}

function due(){return Object.entries(state.review).filter(([,x])=>x.due<=Date.now()).sort((a,b)=>a[1].due-b[1].due)}

const measuredLabels={reading:'読解',listening:'聴解',writing:'指定英作文',grammar:'文法'};
const todayMeasurement=()=>state.measurements.find(r=>r.day===localDay());

const scoreSources={official:'公式スコア',mock:'模試の換算点（参考推定）',self:'自己申告・過去のスコア'};
const pct=r=>Math.round(100*sum(r.results.map(x=>x.score))/r.results.length);
let analysisLevel=state.level,analysisPeriod=28;
const rankFor=l=>proficiency(skillStats(state.measurements,l),l);
const recentToeic=()=>latestToeic(state.toeicScores);
const scoreCaption=r=>r?scoreSources[r.source]+' · '+r.day:'スコア未登録';
function weekActivity(logs,measurements,now=new Date()){
 const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const seen=new Set([...(logs||[]).filter(x=>Number.isFinite(x.at)).map(x=>day(new Date(x.at))),...(measurements||[]).map(x=>x.day)]);
 return Array.from({length:7},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6+i,12);return {day:day(d),label:['日','月','火','水','木','金','土'][d.getDay()],active:seen.has(day(d)),today:i===6}});
}

function dashboard(){
 const rank=rankFor(state.level),latest=latestMeasurement(state.measurements,state.level),today=todayMeasurement(),toeic=recentToeic();
 const week=weekActivity(state.log.concat(studio.records(),talk.records()),state.measurements),active=week.filter(x=>x.active).length;
 const goal=800;
 return '<section class="mission"><div class="mission-top"><span class="mission-kicker">THE ENGLISH PROJECT</span><span class="mission-date">'+esc(localDay().replace(/-/g,'.'))+'</span></div><div class="mission-heading">英語力の現在地</div><p class="mission-sub">TOEIC 800 · USCPA · BUSINESS ENGLISH</p><div class="mission-metrics"><div><small>LEARNING RANK</small><strong>'+esc(rank.code.includes('測定中')?'—':rank.code)+'</strong><span>'+esc(rank.name)+'</span></div><div><small>TOEIC L&amp;R 記録</small><strong>'+(toeic?toeic.total:'—')+'<small class="mission-unit"> / '+goal+'</small></strong><span>'+esc(scoreCaption(toeic))+'</span></div></div>'+(toeic?'<progress max="800" value="'+Math.min(toeic.total,800)+'" aria-label="TOEIC800点目標"></progress>':'')+'</section>'+
 '<section class="activity"><div class="activity-head"><div><div class="eyebrow">CONSISTENCY</div><h2>直近7日の学習</h2></div><div class="activity-count"><strong>'+active+'</strong><span> / 7日</span></div></div><div class="weekstrip">'+week.map(d=>'<div class="weekday '+(d.today?'istoday':'')+'"><small>'+d.label+'</small><span class="daymark '+(d.active?'isactive':'')+'" aria-label="'+esc(d.day+(d.active?' 学習記録あり':' 学習記録なし'))+'">'+(d.active?'✓':'·')+'</span></div>').join('')+'</div><p class="minor">FLUENCY LABの回答・測定記録がある日を表示。</p></section>'+
 '<section class="dailycheck"><div class="section-index">02 <span>DAILY CHECK</span></div><div class="todaystatus"><div><b>今日の実力チェック</b><small>'+(latest?'最新 '+esc(latest.day)+' · '+state.level:'最初の測定から始めよう')+'</small></div><strong>'+(latest?pct(latest)+'%':'—')+'</strong></div><p class="minor">'+esc(rank.next)+' ランクは反復課題の習熟度です。</p>'+(today?'<p class="done">✓ 今日のチェック完了 · '+esc(today.level)+'</p>':btn('measure','実力チェックを始める · 8問','',true))+'<div class="row">'+btn('page','詳しい分析・TOEIC記録','insight')+'</div></section>';
}
function rankPanel(level){
 const stats=skillStats(state.measurements,level),rank=rankFor(level);
 return block('<div class="eyebrow">LEARNING RANK · 直近28日</div><div class="rankname">'+esc(rank.name)+'</div><p><b>'+esc(rank.code)+'</b> · 各技能の最少回答数 '+rank.n+' 問</p><p>'+esc(rank.next)+'</p><div class="rankladder">'+levels.map(l=>'<div class="rankline"><strong>'+l+'</strong><div>'+[1,2,3].map(i=>'<span class="rankstep '+(rank.code===l+'.'+i?'current':'')+'">'+l+'.'+i+'</span>').join('')+'</div></div>').join('')+'</div><p class="minor">各難易度3段階・全12段階。直近28日で各技能6問以上（3回のチェック）かつ、最も低い技能の正答率が60%未満＝1、60〜79%＝2、80%以上＝3。難易度は自分で選択するため、CEFR認定・総合英語力判定ではありません。</p>');
}
function trendPanel(records){
 const rows=records.slice().sort((a,b)=>a.at-b.at).slice(-30),last=rows.at(-1),first=rows[0],diff=rows.length>1?pct(last)-pct(first):null;
 const W=320,H=126,x=i=>rows.length===1?W/2:22+i*(W-44)/(rows.length-1),y=p=>12+(100-p)*.94;
 const graph=rows.length?'<svg class="trendchart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="同一難易度の正答率推移">'+[0,25,50,75,100].map(v=>'<line x1="22" x2="298" y1="'+y(v)+'" y2="'+y(v)+'" stroke="var(--line)" stroke-width="0.5"/><text x="0" y="'+(y(v)+3)+'" fill="var(--sub)" font-size="8">'+v+'</text>').join('')+'<polyline fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" points="'+rows.map((r,i)=>x(i)+','+y(pct(r))).join(' ')+'"/>'+rows.map((r,i)=>'<circle cx="'+x(i)+'" cy="'+y(pct(r))+'" r="3" fill="var(--accent)"><title>'+esc(r.day)+' · '+pct(r)+'%</title></circle>').join('')+'<text x="22" y="122" fill="var(--sub)" font-size="9">'+esc(first.day.slice(5))+'</text>'+(rows.length>1?'<text text-anchor="end" x="298" y="122" fill="var(--sub)" font-size="9">'+esc(last.day.slice(5))+'</text>':'')+'</svg>':'<p class="empty">同じ難易度の測定を開始すると推移が表示されます。</p>';
 return block(title('正答率の推移',analysisLevel+' · 直近'+analysisPeriod+'日（最大30回を表示）')+'<div class="trendmetrics"><div><small>最新</small><strong>'+(last?pct(last)+'%':'—')+'</strong></div><div><small>期間平均</small><strong>'+(rows.length?Math.round(sum(rows.map(pct))/rows.length)+'%':'—')+'</strong></div><div><small>初回との差</small><strong>'+(diff==null?'—':(diff>0?'+':'')+diff+'pt')+'</strong></div></div>'+graph+'<p class="minor">グラフ・平均は表示対象の最大30回。測定回数 '+records.length+' 回。反復による慣れも含みます。</p>');
}
function skillPanel(records){
 const rows=Object.keys(measuredLabels).map(m=>{const a=records.flatMap(r=>r.results.filter(x=>x.m===m));return {m,n:a.length,p:a.length?Math.round(sum(a.map(x=>x.score))*100/a.length):null}});
 const weak=rows.filter(x=>x.n>0).sort((a,b)=>a.p-b.p)[0];
 return block(title('技能別の実力','選択した期間の自動採点のみ')+rows.map(x=>'<div class="analysisSkill"><div><b>'+measuredLabels[x.m]+'</b><small>'+x.n+' 問</small></div><div><strong>'+(x.p==null?'—':x.p+'%')+'</strong><progress max="100" value="'+(x.p??0)+'"></progress></div></div>').join('')+(weak?'<div class="weakpoint"><b>優先練習：'+measuredLabels[weak.m]+'</b><p>この期間で最も正答率が低い技能です。</p>'+(analysisLevel===state.level?btn('mode',measuredLabels[weak.m]+'を練習',weak.m):'<small>今日の学習難易度を'+esc(analysisLevel)+'に変更すると、この難易度で練習できます。</small>')+'</div>':'')+'<p class="minor">発話・自由英作文は未測定。指定英作文の成績と区別します。</p>');
}
const cefrRef=[['A1','基礎入門',60,60],['A2','基礎〜日常',110,115],['B1','中級・実務入門',275,275],['B2','中上級・実務応用',400,385],['C1','上級',490,455]];
function toeicPanel(){
 const r=recentToeic(),level=r?toeicCefr(r.l,r.r):null,goal=800;
 return block('<div class="eyebrow">TOEIC L&R · EXTERNAL BENCHMARK</div>'+title('TOEICスコアと目標')+'<div class="scorehead"><div><small>'+esc(scoreCaption(r))+'</small><div class="bigscore">'+(r?r.total+'<small>点</small>':'—')+'</div></div><div class="scoreaside"><small>目標</small><strong>'+goal+'点</strong><small>'+(r?(r.total>=goal?'目標到達':'あと '+(goal-r.total)+'点'):'記録を追加')+'</small></div></div>'+(r?'<progress max="800" value="'+Math.min(r.total,800)+'" aria-label="800点目標"></progress>':'')+'<p><b>CEFR目安：</b>'+ (level?esc(level)+(r.source==='official'?'（L/R各最低点による）':'（登録値の参考判定）'):'L/R別スコア未登録・判定不可')+'</p><p class="minor">8問の反復ミニチェックからTOEIC相当点を自動推定することはできません。公式・模試の換算点・自己申告を区別して記録します。公式対照表は各技能の最低点が基準です。</p><details class="box"><summary>スコアを登録・更新</summary><label>受験日・記録日<input id="toeicDate" type="date" value="'+localDay()+'" max="'+localDay()+'"></label><label>記録区分<select id="toeicSource">'+options(Object.entries(scoreSources),'official')+'</select></label><label>合計（L/R別が不明な場合のみでも可）<input id="toeicTotal" type="number" min="10" max="990" step="5" placeholder="例：400"></label><div class="scoreinputs"><label>Listening<input id="toeicL" type="number" min="5" max="495" step="5" placeholder="5–495"></label><label>Reading<input id="toeicR" type="number" min="5" max="495" step="5" placeholder="5–495"></label></div>'+btn('toeicSave','スコアを保存','',true)+'</details><details><summary>スコア履歴</summary>'+(state.toeicScores.length?state.toeicScores.slice().sort((a,b)=>b.day.localeCompare(a.day)||(b.at||0)-(a.at||0)).slice(0,30).map(x=>'<div class="history"><div><b>'+esc(x.day)+'</b> <small>'+esc(scoreSources[x.source])+'</small></div><strong>'+x.total+'点</strong><small>'+(x.l==null?'L/R内訳なし':'L '+x.l+' / R '+x.r)+' '+btn('toeicDelete','削除',String(x.at))+'</small></div>').join(''):'<p>記録なし</p>')+'</details><details><summary>公式CEFR対照表（最低点の合計）</summary><div class="ranktable"><div><b>CEFR</b><b>L</b><b>R</b><b>合計</b></div>'+cefrRef.map(([c,name,l,rr])=>'<div><span>'+c+' <small>'+name+'</small></span><span>'+l+'</span><span>'+rr+'</span><b>'+(l+rr)+'</b></div>').join('')+'</div><p class="minor">合計だけでなく両技能の最低点を満たす必要があります。TOEIC L&Rは発話・作文を測定しません。</p><a href="https://www.iibc-global.org/toeic/official_data/toeic_cefr.html" target="_blank" rel="noopener noreferrer">IIBC公式対照表</a></details>');
}
function home(){shownDay=localDay();const s=state.session;return dailyHome(state)+(state.conversation?.session&&!state.conversation.session.guided?block(btn('page','中断した会話へ','talk')):'')+course.entry('home')+live.entry()+(s?block(title('前回の続き',s.name+' · '+(s.i+1)+' / '+s.cards.length)+btn('resume','学習を再開','',true)):'')+dashboard()+block(studio.entry())+block('<div class="section-index">01 <span>TRAINING</span></div>'+title('総合トレーニング','期限の来た復習、単語帳の語を使う練習、苦手な技能を優先します。')+'<div class="row"><label>学習時間　<select id="minutes">'+options([5,10,15,20,25,30].map(n=>[n,n+' 分']),state.minutes)+'</select></label><label>難易度　<select id="level">'+options(levels.map((l,i)=>[l,l+' · '+['基礎','日常','実務入門','応用'][i]]),state.level)+'</select></label></div>'+btn('daily','メニューを始める','',true))+block('<div class="section-index">03 <span>SKILL STUDIO</span></div>'+title('スキル別練習')+'<div class="grid skillstudio">'+['listening','reading','writing','speaking','grammar','business'].map(m=>btn('mode',m==='writing'?'指定英作文':modes[m][0],m)).join('')+btn('freewrite','自由英作文・添削')+'</div>')}
function map(){return course.entry('map')+block(studio.entry())+block(title('Grammar Map','レベル別の文法・例文・練習問題。')+'<a href="../grammar/#map" style="display:flex;align-items:center;min-height:48px;color:inherit">GRAMMAR LAB　図解と発話で英文法を学ぶ ›</a>'+levels.map(l=>'<h3>'+l+'</h3><div class="grid">'+all().map((u,i)=>u[0]===l?btn('unit',u[1],i):'').join('')+'</div>').join('<hr>'))+block(title('目的別の練習')+'<div class="grid">'+Object.entries(modes).filter(([k])=>k!=='grammar').map(([k,v])=>btn('mode',v[0],k)).join('')+'</div>')+block(title('登録語で練習')+wordPanel())}
let vocabularyCache,wordStorage,wordMatches=[];
function vocab(){
 let raw=null;try{raw=localStorage.getItem(CPA)}catch{}
 if(vocabularyCache&&raw===wordStorage)return vocabularyCache;
 let saved;try{saved=JSON.parse(raw)}catch{}
 wordStorage=raw;
 vocabularyCache=linkedWords(saved,GeneralWords,CORE_WORDS,lessonDictionary,cpaSentences);
 return vocabularyCache;
}
function wordPanel(){return '<label>英単語・日本語で検索<input id="search" placeholder="例：invoice"></label><div id="matches">'+matches('')+'</div>'}
function matches(q){
 wordMatches=vocab().filter(w=>(w.term+' '+w.ja).toLowerCase().includes(q.trim().toLowerCase())).slice(0,12);
 return wordMatches.map((w,i)=>btn('word',w.term+' · '+w.subject,i)).join(' ')||'<p>統合単語帳に一致する語はありません。</p>';
}
const card=(m,u,extra={})=>({m,u,...extra});
function key(c){return JSON.stringify([c.m,c.u,c.word?.term||'',c.scene??null,...(c.controlled?['controlled']:[])])}
function candidates(){return all().map((u,i)=>u[0]===state.level?i:-1).filter(i=>i>=0)}
function pick(m,index=0){let pool=candidates();const last=i=>state.review[key(card(m,i))]?.at||0;pool.sort((a,b)=>last(a)-last(b));return card(m,pool[index%pool.length],m==='business'?{scene:(state.log.filter(x=>x.m===m).length+index)%scenarios.length}:{})}
function daily(){return buildSession({state,words:vocab(),units:all(),key})}
function start(name,cards,exam=false,measure=null){if(!cards.length)return note('この範囲では新しい課題・期限の復習がありません。教材から個別練習もできます。');if(state.session?.measure)return note('進行中の実力チェックを先に完了してください。');if(state.session&&!confirm('進行中のメニューを終了して切り替えますか？ 完了済みの練習記録は残ります。'))return;
 state.session={name,cards:cards.map(c=>({...c,...(!exam&&c.m==='writing'&&!c.word&&!c.free&&!Object.prototype.hasOwnProperty.call(c,'controlled')?{controlled:true}:{}),seed:c.seed??Math.floor(Math.random()*1e8)})),i:0,exam,...(measure?{measure}:{})};page='study';save();draw()}
function descriptor(c){const u=all()[c.u], word=c.word;
 if(c.exam)return c.task;
 if(c.m==='writing'&&!word&&c.controlled)return {prompt:'指定語句で日本語に対応する英文を完成させましょう。自由英作文ではなく指定文の再現です。',text:u[4],parts:u[5].split(' / '),answer:u[3]};
 if(word&&['speaking','writing'].includes(c.m)){
 const work=word.subject&&/FAR|REG|AUD|TCP/.test(word.subject);
 const action=c.m==='writing'?'Write':'Say';
 return {text:word.term,prompt:action+(work?' one sentence to a new teammate using this term. Add a simple example.':' one sentence using this expression. Change one detail and try again.'),
  hint:word.ja,answer:(word.example?'One example\n'+word.example+'\n\n':'')+'Does your sentence make sense? Can you use it in another situation?'+(c.m==='writing'?'\n'+word.term+' · '+word.ja:''),...(c.checked&&word.example?{audio:word.example}:{})};
 }
 if(word?.example&&c.m==='reading')return {text:word.example,prompt:'登録例文の主語と動詞を見つけ、文全体を自分の言葉で説明してください。',answer:(word.translation||word.ja)+'\n注目する語：'+word.term};
 if(word){const lead='登録語 “'+word.term+'”';return {prompt:({grammar:lead+' を使って一文を作り、主語と動詞を示しましょう。',reading:'Read the request. What should you explain?',writing:lead+' を使い、仕事で使える一文を書いてください。',speaking:lead+' の意味や使用場面を英語で説明してください。'})[c.m],text:c.m==='reading'?'A colleague asks, “What does '+word.term+' mean in this document?” Explain the term in context.':'',answer:c.m==='reading'?'Explain what '+word.term+' means in the document.':word.term+' · '+word.ja+'\n語が文の意味に合っているか、主語と動詞があるかを確認。',hint:word.ja}}
 const scene=scenarios[c.scene??0];
 const base={hint:u[4],answer:u[3],audio:u[3]};
 switch(c.m){
 case 'grammar':return {...base,prompt:u[1]+'を使って表現してください。',text:u[4],answer:u[5]+'\n'+u[2]};
 case 'pattern':return {...base,prompt:'Read it aloud. Change one detail to fit your life.',text:u[3],answer:u[5]+'\nCan you say both lines without looking?'};
 case 'reading':return {...base,prompt:u[6],text:u[9],choices:[u[7],u[8]],answer:u[7]+'\n'+u[5]+'\n'+u[2]};
 case 'listening':return {...base,prompt:u[6]+'　聞いた一文をリピートしてから選びましょう。',audio:u[9],choices:[u[7],u[8]],answer:u[7]+'\n'+u[9]};
 case 'speaking':return {...base,prompt:'Say one line. Add a detail of your own.',text:speakingPrompts[c.u]||'Use this pattern to talk about your life. '+u[5],hint:[u[10],c.checked&&u[4]].filter(Boolean).join(' '),audio:c.checked?u[3]:null};
 case 'builder':return {...base,prompt:'語句を順番にタップして英文を組み立てましょう。',text:u[4],parts:u[5].split(' / ')};
 case 'immersion':if(c.u===all().findIndex(item=>item[0]===u[0])){const [name,text,prompt,answer]=stories[u[0]];return {text,audio:text,prompt:name+' · '+prompt,answer}}return {...base,prompt:'Read or listen. Summarize the main point in one sentence.',text:u[9],audio:u[9],answer:u[3]+'\nDid you tell the main idea in your own words?'};
 case 'business':return {...base,prompt:scene[0]+' · Give a short reply.',hint:scene[3],text:scene[1],audio:scene[1],follow:scene[2],answer:scene[4]??['I will take the bus. I expect to arrive around ten.','I will check the invoice against the purchase order. Could you send me a copy?','We need to verify the terms. Please send the signed copy through our secure portal by Friday.','Let’s ship the available items first. I will email the client an update this afternoon.'][c.scene??0]};
 default:return {...base,prompt:u[10],answer:u[3]+'\n意図が伝わるか、文の形と時制を確認。'}
 }}
function shuffled(a,offset){let b=[...a];for(let i=b.length-1;i>0;i--){offset=(offset*1664525+1013904223)>>>0;let j=offset%(i+1);[b[i],b[j]]=[b[j],b[i]]}return b}
function help(c){if(['speaking','pattern','immersion','business'].includes(c.m))return state.help==='ja';const u=state.review[key(c)];return state.help==='ja'||(state.help==='auto'&&(!u||u.streak<2))}
function study(){let s=state.session;if(!s)return home();let c=s.cards[s.i],d=descriptor(c),checked=!!c.checked,locked=c.score!=null;
 const choices=d.choices?shuffled(d.choices,c.seed):null;const listening=c.m==='listening'&&!!d.audio;const subjective=!d.choices&&!d.parts&&!d.accepted;
 return block('<div class="sessionhead"><div class="eyebrow">FOCUS SESSION</div><small>'+esc(s.name)+' · '+(s.i+1)+' / '+s.cards.length+'</small></div><progress max="'+s.cards.length+'" value="'+s.i+'"></progress>'+title(modes[c.m][0],d.prompt)+(d.text?'<p class="english">'+esc(d.text)+'</p>':'')+(d.audio?btn('audio',listening?(c.heard?(s.measure?'再生済み':'もう一度聞く'):'音声を聞く'):'音声を聞く').replace('<button','<button '+(listening&&s.measure&&c.heard?'disabled':'')):'')+(listening?'<p class="minor">'+(c.heard?'再生完了 · 回答できます':'音声を最後まで聞いてから回答してください。')+(s.measure?' · 測定は1回再生':'')+'</p>':'')+(d.follow?(c.follow?'<blockquote>'+esc(d.follow)+'</blockquote>':btn('follow','返答後、相手の次の発言へ')):'')+
 (!s.exam&&(!listening||checked)&&d.hint&&d.hint!==d.text?'<details '+(help(c)&&c.m!=='listening'&&(!c.word||state.help==='ja')?'open':'')+'><summary>日本語ヒント</summary>'+esc(d.hint)+'</details>':'')+
 (choices?'<div class="row">'+choices.map(v=>btn('choice',(c.choice===v?'✓ ':'')+v,v).replace('<button','<button aria-pressed="'+(c.choice===v)+'" '+(checked||(listening&&!c.heard)?'disabled':''))).join('')+'</div>':'')+
 (d.parts&&!checked?'<div class="row">'+shuffled(d.parts.map((p,i)=>i),c.seed).map(i=>btn('part',d.parts[i],i).replace('<button','<button '+((c.used||[]).includes(i)?'disabled':''))).join('')+btn('undo','一語句戻る')+'</div>':'')+
 (!choices?'<label>'+(['speaking','business','pattern'].includes(c.m)?'発話メモ（任意）':'自分の英文・回答')+'<textarea id="draft" '+(checked||d.parts?'readonly':'')+'>'+esc(c.draft||'')+'</textarea></label>':'')+
 (!checked?((subjective?'<p class="minor">自由練習：自動採点できないため、実力スコアには加算しません。ChatGPTの添削も利用できます。</p>':'')+btn('check',s.exam?'回答を確定':'答えを確認','',true).replace('<button','<button '+(listening&&!c.heard?'disabled':''))):'<div class="answer">'+esc(d.answer)+'</div>'+(locked?'<p class="result '+(c.score===1?'correct':'retry')+'">'+(subjective?'練習記録済み':c.score===1?'正解':'不正解')+' · '+Math.round(c.score*100)+'%</p>'+btn('next','次へ','',true):'<p>練習の手応え（実力スコア対象外）</p><div class="row">'+btn('grade','再練習','0')+btn('grade','補助があれば言えた','0.5')+btn('grade','自力でできた','1',true)+'</div>'))+
 '<hr><div class="row">'+btn('prev','前の問題').replace('<button','<button '+(s.i===0?'disabled':''))+btn('skip','スキップ')+btn('pause','中断して保存')+(s.measure?btn('cancelmeasure','測定を取り消す'):'')+'</div>')+
 (!s.exam?'<details class="box"><summary>単語帳に登録</summary>'+transferForm()+'</details><details class="box"><summary>ChatGPTで練習</summary>'+coach(c)+'</details>':'')}
function transferForm(){return '<label>英単語<input id="term" maxlength="160"></label><label>日本語の意味<input id="ja" maxlength="300"></label><label>USCPA Word Lab の登録先<select id="dest">'+options([['GENERAL','一般・ビジネス'],...['FAR','AUD','REG','TCP'].map(s=>[s,s]),...['600','730','860'].map(n=>['TOEIC-'+n,'TOEIC · '+n])],'GENERAL')+'</select></label>'+btn('transfer','単語帳に追加')}
function coach(c){return '<label>練習の種類<select id="coachType">'+options([['添削','英文添削'],['解析','構文解析'],['会話','英会話ロールプレイ']],'添削')+'</select></label>'+btn('coach','プロンプトを作る')+'<div id="prompt"></div>'}
function promptBox(text){return '<textarea id="copyText" readonly>'+esc(text)+'</textarea><div class="row">'+btn('copy','コピー')+'<a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPTを開く ↗</a></div>'}
function review(){const entries=Object.values(state.review),errors=entries.filter(x=>x.misses>0&&x.streak<2);
 return talk.entry()+course.entry('review')+live.entry()+block('<h2>Skill Studioの復習</h2><p>'+studio.dueCount()+' 件が復習期限です。</p>'+studio.entry())+block(title('Review',due().length+' 件が復習期限です。答えを思い出してから確認しましょう。')+btn('due','期限が来た問題を復習'))+block(title('Personal Error Bank',errors.length+' 件の再練習候補。連続2回の自力正解で一覧を卒業します。')+errors.map(r=>'<p>'+esc(modes[r.c.m][0]+' · '+(r.c.word?.term||all()[r.c.u][1]))+' '+(r.lastAnswer?'<small>前回の回答：'+esc(r.lastAnswer)+'</small>　':'')+btn('retry','再練習',key(r.c))+'</p>').join(''))}
function insight(){const logs=state.log,history=state.measurements.filter(r=>r.level===analysisLevel&&r.at>=Date.now()-analysisPeriod*DAY).sort((a,b)=>b.at-a.at);
 return block('<div class="eyebrow">ANALYTICS</div>'+title('英語力の分析','測定・練習・TOEICの記録を分けて確認します。')+'<div class="scoreinputs"><label>分析対象<select id="analysisLevel">'+options(levels.map(l=>[l,l]),analysisLevel)+'</select></label><label>期間<select id="analysisPeriod">'+options([7,28,90].map(n=>[n,n+'日']),analysisPeriod)+'</select></label></div>')+talk.stats(analysisPeriod)+course.entry('insight')+rankPanel(analysisLevel)+trendPanel(history)+skillPanel(history)+studio.stats(analysisLevel,analysisPeriod)+toeicPanel()+block('<details><summary>日別の測定履歴（'+history.length+'回）</summary>'+(history.length?history.slice(0,60).map(r=>'<div class="history"><div><b>'+esc(r.day)+'</b><small> · '+esc(r.level)+'</small></div><strong>'+pct(r)+'%</strong><small>'+Object.keys(measuredLabels).map(m=>{const a=r.results.filter(x=>x.m===m);return measuredLabels[m]+' '+sum(a.map(x=>x.score))+'/'+a.length}).join(' · ')+'</small></div>').join(''):'<p>該当期間の記録なし</p>')+'</details>')+block(title('練習記録（測定とは別）','直近28日。以前の記録は自己評価を含むため、自動採点率の算出から除外します。')+['読解','聴解','発話','作文','文法'].map(sk=>{const a=logs.filter(x=>skill(x.m)===sk&&x.at>Date.now()-28*DAY),objective=a.filter(x=>x.method==='objective');return '<p><b>'+sk+'</b>　'+a.length+' 回 · 自動採点 '+(objective.length?Math.round(sum(objective.map(x=>x.score))*100/objective.length)+'%（'+objective.length+'問）':'—')+'</p>'}).join('')+'<details><summary>旧4技能チェック（参考）</summary>'+(state.exams.map(e=>'<p>'+new Date(e.at).toLocaleDateString('ja-JP')+' · '+e.results.map(r=>skill(r.m)+' '+Math.round(100*r.score)+'%').join(' / ')+'</p>').join('')||'記録なし')+'</details><p class="minor">自由作文・発話は自己評価の練習回数のみ。客観的な能力評価には含めません。</p>')}
const schema='各行は文字列11個の配列。順番は [レベル(A1/A2/B1/B2),文法名,文法の説明,例文,例文の和訳,例文を「 / 」で区切った語句,本文の英語理解問題,正答,誤答,3文以上の英語本文,自由作文の課題]。語句を空白で結ぶと必ず例文に一致。正答は本文から一意。';
function tools(){return block(title('English Thinking Mode')+'<label>日本語ヒント　<select id="help">'+options([['auto','やさしい英語から（推奨）'],['ja','日本語も初めから表示'],['en','短い英語から']],state.help)+'</select></label><p class="minor">会話・実践教材では、日本語はタップして開きます。推奨設定では2回続けて自力で言えたら英語の補足も減らします。「短い英語から」は最初から補足を折りたたみます。「日本語も初めから表示」を選ぶと英語と訳を併記します。初見確認・音声優先の出題は例外です。</p>')+block(title('AI教材を追加','ChatGPTでオリジナル教材を作り、JSONを貼り付けて追加できます。')+btn('generate','教材生成プロンプト')+'<div id="prompt"></div><label>教材JSON<textarea id="import"></textarea></label>'+btn('import','確認して取り込む'))+block(title('バックアップ・復元','統合単語帳と会話の記録を端末用JSONに保存します。残っている旧データも含めます。辞書の再取得用キャッシュは対象外です。')+btn('backup','バックアップを保存')+'<label>バックアップから復元<input type="file" id="restore" accept=".json,application/json"></label>')}
function clean(c){const {m,u,word,scene,controlled,free}=c;return {m,u,...(m==='writing'?{controlled:!!controlled}:{}),...(free?{free:true}:{}),...(word?{word}:{}),...(scene!=null?{scene}:{})}}
function grade(value){let s=state.session,c=s.cards[s.i];if(c.score!=null)return;
 c.score=value;if(!s.exam)savePractice(c,value);save();draw()}
function savePractice(c,value){const k=key(c),old=state.review[k]||{},streak=value===1?(old.streak||0)+1:0;state.review[k]={c:clean(c),at:Date.now(),streak,lastAnswer:c.draft||c.choice||'',misses:(old.misses||0)+(value<1?1:0),due:Date.now()+(value===0?10/1440:value===.5?1:[1,3,7,14,30,60][Math.min(5,streak-1)])*DAY};state.log.push({wordPractice:!!c.word,m:c.m,at:Date.now(),score:value,method:(descriptor(c).choices||descriptor(c).parts||descriptor(c).accepted)?'objective':'practice'})}
// One-off practice does not displace a saved menu, an exam or a conversation.
function useWord(){
 if(!quickWord)return home();
 const c=quickWord,w=c.word,done=c.score!=null;
 const sentence=w.example?'<div class="talk-sample"><small>One example</small><p lang="en">'+esc(w.example)+'</p>'+btn('wordSound','▶︎ Listen','example')+'</div>':'';
 const content='<div class="talk-top"><small>USCPA Word Lab</small><a href="../">単語帳に戻る</a></div>'+
   '<h2>Use it in a sentence</h2>'+enWord(w.term)+btn('wordSound','▶︎ Listen','term')+
   '<p lang="en">Imagine a colleague asks about this. Say one sentence. Add a detail about your work or your day.</p>';
 const reveal=sentence+'<details><summary>日本語で確認</summary>'+esc(w.ja)+'</details>'+
   '<p lang="en">Did the meaning fit? Change one detail and say it again.</p>';
 return '<section class="talk word-use">'+content+
 (done?'<p class="done">発話の自己評価を記録しました。単語帳の復習日は変わりません。</p>'+course.related(w.term)+'<button data-live="word">この語で会話の場面を作る</button> <a href="../">単語帳の続きへ →</a>':
  c.checked?reveal+'<div class="talk-grade">'+btn('wordScore','Not yet','0')+btn('wordScore','With help','0.5')+btn('wordScore','On my own','1',true)+'</div>':
  btn('wordCompare','Review my sentence','',true))+'</section>';
}
function enWord(term){return '<p class="talk-en" lang="en">'+esc(term)+'</p>'}
function advance(){const s=state.session;if(s.i<s.cards.length-1){s.i++;save();draw();return}
 if(s.exam&&s.cards.some(c=>c.score==null)){s.i=s.cards.findIndex(c=>c.score==null);save();draw();note('未回答の課題に戻ります');return}
 if(s.measure){if(!state.measurements.some(r=>r.day===s.measure.day))state.measurements.push({day:s.measure.day,level:s.measure.level,at:Date.now(),version:1,results:s.cards.map(c=>({m:c.m,score:c.score,plays:c.plays||0}))});}else if(s.exam)state.exams.push({at:Date.now(),results:s.cards.map(c=>({m:c.m,score:c.score})),variant:s.variant});
 const n=s.cards.filter(c=>c.score!=null).length;state.session=null;page=s.exam?'insight':'home';save();draw();note(n+' 件の結果を保存しました')}
const nextExam=()=>(state.exams.at(-1)?.at||0)+28*DAY;
const examDue=()=>!state.exams.length||Date.now()>=nextExam();
function makeExam(){
 const n=state.exams.length,company=['Iris','Cedar','River','North','Maple','Linden','West'][n%7],day=['Tuesday','Monday','Friday','Thursday','Wednesday'][n%5],other=day==='Monday'?'Tuesday':'Monday',amount=12+n*3;
 const tasks=[
 ['reading',{text:company+' ordered '+amount+' chairs. The supplier sent '+(amount+2)+'. Only the quantity ordered was approved.',prompt:'How many chairs were approved?',choices:[String(amount),String(amount+2)],answer:String(amount)}],
 ['listening',{audio:'The call with '+company+' was originally planned for '+other+'. It has been moved to '+day+'. Please update your calendar.',prompt:'On which day will the call take place?',choices:[day,other],answer:day}],
 ['speaking',{prompt:company+'社への納品が'+day+'に遅れます。相手に理由を伝え、代案を英語で提案してください。',answer:'自己評価：新しい納期・理由・代案を伝えたら「自力」、一部なら「補助」、伝えられなければ「再練習」。'}],
 ['writing',{prompt:company+'社に、注文した'+amount+'個と届いた'+(amount+2)+'個との差を伝え、対応を依頼する英文を書いてください。',answer:'自己評価：両方の数量と具体的な依頼を英文で書けたら「自力」、一部なら「補助」、書けなければ「再練習」。'}]];
 if(n%3===1){
 tasks[0][1]={text:company+' paid for two shipments. The first cost '+amount+' dollars. The second cost five dollars less.',prompt:'What was the cost of the second shipment?',choices:[String(amount-5),String(amount+5)],answer:String(amount-5)};
 tasks[1][1]={audio:'Please send the draft to '+company+' on '+other+'. We only need the signed version on '+day+'.',prompt:'When is the draft needed?',choices:[other,day],answer:other};
 tasks[2][1].prompt=company+'社の担当者が契約書を見つけられません。保存場所を案内し、見つからない場合の連絡方法を伝えてください。';
 tasks[2][1].answer='自己評価：保管場所と連絡方法の両方を明確に伝えられたか確認。';
 tasks[3][1].prompt=company+'社との会議を'+other+'から'+day+'へ移す依頼を、理由を添えて書いてください。';
 tasks[3][1].answer='自己評価：変更前後の日程・理由・依頼を含められたか確認。';
 }else if(n%3===2){
 tasks[0][1]={text:company+' requires approval for orders above '+amount+' dollars. One order equals the limit. A second order exceeds it by a dollar.',prompt:'Which order requires approval?',choices:['Only the second','Both orders'],answer:'Only the second'};
 tasks[1][1]={audio:'We expected '+amount+' guests from '+company+', but two people canceled this morning. Please adjust the lunch order.',prompt:'How many lunches are needed?',choices:[String(amount-2),String(amount)],answer:String(amount-2)};
 tasks[2][1].prompt=company+'社に、見積りの前提を一つ質問し、その情報が必要な理由を英語で説明してください。';
 tasks[2][1].answer='自己評価：具体的な質問と理由が相手に伝わったか確認。';
 tasks[3][1].prompt=company+'社から納品の連絡がありました。受領を伝え、'+day+'までに内容を確認すると英語で返信してください。';
 tasks[3][1].answer='自己評価：受領・次の行動・期限を明確に書けたか確認。';
 }
 return tasks.map(([m,task])=>card(m,0,{exam:true,task,seed:Math.floor(Math.random()*1e8)}))}
function validateUnit(u){return Array.isArray(u)&&u.length===11&&u.every(x=>typeof x==='string'&&x.trim()&&x.length<=4000)&&levels.includes(u[0])&&norm(u[3])===norm(u[5].split(' / ').join(' '))&&u[5].includes(' / ')&&norm(u[7])!==norm(u[8])}
function backup(){const entries=Object.fromEntries(backupKeys.flatMap(k=>localStorage.getItem(k)===null?[]:[[k,localStorage.getItem(k)]]));const url=URL.createObjectURL(new Blob([JSON.stringify({format:'word-labs-backup-v1',entries})],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='word-labs-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function restore(raw){const b=JSON.parse(raw);if(b.format!=='word-labs-backup-v1'||!b.entries||!Object.keys(b.entries).length)throw Error('バックアップ形式が違います');
 const pairs=Object.entries(b.entries);for(const [k,v] of pairs){if(!backupKeys.includes(k)||typeof v!=='string')throw Error('保存キーが不正です');const d=k==='uscpa-wordlab-display-theme-v1'&&['light','dark'].includes(v)?v:JSON.parse(v);
 if(k==='uscpa-wordlab-display-theme-v1'&&!['light','dark'].includes(d))throw Error('テーマ設定が不正です');
 if((k===KEY&&(d?.version!==1||!Array.isArray(d.log)||!Array.isArray(d.added)||!d.added.every(validateUnit)||!Array.isArray(d.exams)||!d.review))||([GENERAL,CPA].includes(k)&&!Array.isArray(d?.words))||(k===GENERAL&&!Array.isArray(d.phrases)))throw Error('保存データの構造が違います')}
 if(!confirm('ファイルに含まれる '+pairs.length+' 件の保存項目をこの端末に上書きしますか？'))return;
 const before=pairs.map(([k])=>[k,localStorage.getItem(k)]);try{for(const [k,v] of pairs)localStorage.setItem(k,v)}catch(e){for(const [k,v] of before){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}throw e}location.reload()}
function audio(t,c,s){if(!window.speechSynthesis){note('この端末では読み上げを利用できません');return}if(s?.measure&&c?.heard&&c.m==='listening')return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=(s?.measure?.level||state.level)==='A1'?.85:.95;const listen=c?.m==='listening';u.onend=()=>{if(listen&&state.session===s){c.heard=true;c.plays=(c.plays||0)+1;save();if(page==='study'&&s.cards[s.i]===c)draw()}};u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))note('音声を再生できません。端末の英語音声・音量を確認してください。未測定のまま保存できます。')};speechSynthesis.speak(u)}
document.addEventListener('input',e=>{if(studio.handleInput(e))return;if(e.target.id==='draft'){state.session.cards[state.session.i].draft=e.target.value;save()}if(e.target.id==='search')$('#matches').innerHTML=matches(e.target.value)});
document.addEventListener('change',async e=>{if(e.target.id==='hear-first'){talk.setAudio(e.target.checked);return}if(e.target.id==='talk-week'){talk.setWeek(+e.target.value);draw();return}if(e.target.id==='talk-time'){talk.setTime(+e.target.value);draw();return}if(studio.handleChange(e))return;const id=e.target.id;if(id==='analysisLevel'){analysisLevel=e.target.value;draw();return}if(id==='analysisPeriod'){analysisPeriod=Number(e.target.value);draw();return}if(['minutes','level','help'].includes(id)){state[id]=id==='minutes'?Number(e.target.value):e.target.value;save();if(id==='level'&&page==='home'){analysisLevel=state.level;draw()}}if(id==='restore'&&e.target.files[0])try{restore(await e.target.files[0].text())}catch(err){note(err.message)}});
document.addEventListener('click',async e=>{const courseButton=e.target.closest('[data-course]');if(courseButton){await course.click(courseButton);return}const roomButton=e.target.closest('[data-live]');if(roomButton){await live.click(roomButton);return}const tb=e.target.closest('[data-talk]');if(tb){await talk.click(tb);return}if(e.target.closest('[data-studio]')){await studio.handleClick(e);return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,s=state.session,c=s?.cards[s.i];
 try{switch(a){
 case 'guided':if(b.isConnected)nextLesson();break;
 case 'real':if(levels.includes(v)){
   const real=state.realTalk??={},previous=real[v];
   if(previous)delete real[v];else real[v]=localDay();
   if(!save()){if(previous)real[v]=previous;else delete real[v];break}
   b.setAttribute('aria-pressed',String(!!real[v]));
   b.textContent=real[v]?'✓ '+real[v]+' にできた · 取り消す':'実際の会話でできた';
 }break;
 case 'wordSound':if(quickWord)audio(v==='term'?quickWord.word.term:quickWord.word.example);break;
 case 'wordCompare':if(quickWord){quickWord.checked=true;draw()}break;
 case 'wordScore':if(quickWord?.checked&&quickWord.score==null){
   const k=key(quickWord),previous=state.review[k];
   savePractice(quickWord,Number(v));
   if(!save()){state.log.pop();if(previous)state.review[k]=previous;else delete state.review[k];break}
   quickWord.score=Number(v);draw()
 }break;
 case 'page':if(page==='course'||page==='talk'||page==='live'||page==='road'||v==='road')window.scrollTo(0,0);if(v==='insight'&&page!=='insight')analysisLevel=state.level;page=v;draw();break;
 case 'resume':page='study';draw();break;
 case 'pause':page='home';save();draw();break;
  case 'cancelmeasure':if(s?.measure&&confirm('今回の未完了チェックを取り消しますか？ 過去の記録は残ります。')){state.session=null;page='home';save();draw()}break;
 case 'daily':start(state.minutes+'分のメニュー',daily());break;
 case 'exam':if(examDue())start('初見チェック',makeExam(),true);break;
  case 'measure':if(todayMeasurement())return note('本日の測定は完了しています');if(state.session?.measure){page='study';draw();break}start('Daily Check · '+state.level,measurementCards(state.level,localDay()),true,{day:localDay(),level:state.level});break;
 case 'unit':start(all()[+v][1],['grammar','builder','reading','speaking'].map(m=>card(m,+v)));break;
 case 'mode':start(v==='writing'?'指定英作文':modes[v][0],candidates().map((_,i)=>pick(v,i)));break;
  case 'freewrite':start('自由英作文・添削',candidates().map((_,i)=>({...pick('writing',i),free:true})));break;
 case 'word':{const w=wordMatches[+v];if(w)start(w.term,['grammar','reading','writing','speaking'].map(m=>card(m,candidates()[0],{word:cardWord(w)})));break}
 case 'due':start('期限の復習',due().slice(0,Math.max(1,Math.floor(state.minutes/2))).map(([,r])=>r.c));break;
 case 'retry':start('苦手の再練習',[state.review[v].c]);break;
 case 'audio':audio(descriptor(c).audio,c,s);break;
 case 'follow':c.follow=true;save();draw();break;
 case 'choice':if(!c.checked)c.choice=v;save();draw();break;
 case 'part':if(!c.checked){(c.used??=[]).push(+v);c.draft=c.used.map(i=>descriptor(c).parts[i]).join(' ');save();draw()}break;
 case 'undo':if(c.checked)return;c.used?.pop();c.draft=(c.used||[]).map(i=>descriptor(c).parts[i]).join(' ');save();draw();break;
 case 'check':{const d=descriptor(c);if(c.checked)return;if(c.m==='listening'&&d.audio&&!c.heard)return note('音声を最後まで聞いてください');if(d.accepted&&!c.draft?.trim())return note('英文を入力してください');if(d.choices&&!c.choice)return note('答えを選んでください');if(d.follow&&!c.follow)return note('相手の次の発言を開いて返答してください');if((d.parts||c.m==='writing'||(c.word&&c.m==='grammar'))&&!c.draft?.trim())return note('回答を入力してください');c.checked=true;if(d.choices)grade(Number(c.choice===d.choices[0]));else if(d.parts)grade(Number(norm(c.draft||'')===norm(d.answer)));else if(d.accepted)grade(Number(targetMatches(c.draft,d.accepted)));else{save();draw()}break}
 case 'grade':if(s.measure)return;grade(Number(v));advance();break;
 case 'prev':if(s.i>0)s.i--;save();draw();break;
 case 'next':case 'skip':advance();break;
 case 'transfer':{const term=$('#term').value.trim(),ja=$('#ja').value.trim(),dest=$('#dest').value;if(!term||!ja)return note('単語と意味を入力してください');const [subject,level]=dest.split('-');sessionStorage.setItem('fluency-transfer',JSON.stringify({term,ja,key:CPA,subject,...(level?{level}:{})}));location.href='../#fluency-add';break}
 case 'coach':{
 const d=descriptor(c);
 const speaking=['speaking','business','pattern','immersion'].includes(c.m);
 const prompt=speaking?'My level is '+state.level+'. Use simple spoken English. Use Japanese only if I ask. '+({
  添削:'Tell me what was clear. Give one natural alternative and a short reason. Let me try again.',
  解析:'Explain one useful group of words in simpler English. Give a new example. Ask one short question.',
  会話:'Play the other person in this situation. Ask one question at a time and wait for my reply. Give one tip at the end.'
 })[$('#coachType').value]+'\nTask: '+d.prompt+'\nSituation: '+(d.text||d.audio||d.answer)+'\nMy reply: '+(c.draft||c.choice||'[add my reply]'):
 '私のレベルは'+state.level+'です。'+({添削:'私の英文を添削し、伝わった点、自然な言い換え、理由を日本語で示してから再挑戦させてください。',解析:'英文を意味のまとまりで区切り、主語・動詞・修飾関係を日本語で説明して、理解を問う質問を一つ出してください。',会話:'この場面で英語の会話相手になり、一度に一問だけ質問してください。最後に訂正を一つください。'})[$('#coachType').value]+'\n課題：'+d.prompt+'\n教材：'+(d.text||d.audio||d.answer)+'\n私の回答：'+(c.draft||c.choice||'（ここに入力）');
 $('#prompt').innerHTML=promptBox(prompt);break}
 case 'generate':$('#prompt').innerHTML=promptBox('レベル'+state.level+'のオリジナルの実務英語教材を3件作り、{"units":[...]} のJSONだけを返してください。'+schema);break;
 case 'copy':try{await navigator.clipboard.writeText($('#copyText').value);note('コピーしました')}catch{$('#copyText').select();note('選択した文章をコピーしてください')}break;
 case 'import':{const arr=JSON.parse($('#import').value).units;if(!Array.isArray(arr)||!arr.length||arr.length>100||!arr.every(validateUnit))throw Error('教材形式を確認してください（最大100件）');const seen=new Set(all().map(u=>norm(u[3])));let n=0;for(const u of arr)if(!seen.has(norm(u[3]))){state.added.push(u);seen.add(norm(u[3]));n++}save();draw();note(n+' 件追加しました');break}
 case 'toeicSave':{const record=makeScoreEntry($('#toeicTotal').value,$('#toeicL').value,$('#toeicR').value,$('#toeicSource').value,$('#toeicDate').value);if(record.day>localDay())throw Error('未来の日付は登録できません。');state.toeicScores.push({...record,at:Date.now()});save();draw();note('TOEICスコアを保存しました');break}
 case 'toeicDelete':if(confirm('このTOEIC記録を削除しますか？')){state.toeicScores=state.toeicScores.filter(x=>String(x.at)!==v);save();draw()}break;
 case 'backup':backup();break;
 }}catch(err){note(err.message)}
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>note('オフライン準備が完了していません'));
function restoreFromLab(){
 if(location.hash!=='#continue')return draw();
 history.replaceState(null,'',location.pathname+location.search);
 const [where]=window.studyVoice?.(state)||[];
 if(where==='course')return course.back();
 if(where==='guided'&&todayPlan(state).resumed)return course.guide(todayPlan(state));
 if(where==='talk'||where==='study')page=where;
 draw();
}
save();restoreFromLab();

window.LearningSyncAdapter=window.makeLearningSyncAdapter('fluency',KEY,()=>state,[],v=>v&&v.version===1&&Array.isArray(v.added)&&Array.isArray(v.log)&&v.review&&typeof v.review==='object'&&Array.isArray(v.exams)&&Array.isArray(v.measurements)&&Array.isArray(v.toeicScores));
import('../cloud-sync.mjs').catch(e=>console.warn('Cloud Sync preview unavailable',e));
