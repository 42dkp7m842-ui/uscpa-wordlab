import {topics} from './scenes.js';
import {localDay,dayNumber} from './measurement.js';

const intervals=[1,3,7,14,30];
function offset(day,n){
  const d=new Date(day+'T12:00:00'); d.setDate(d.getDate()+n); return localDay(d);
}
export function plan(records,limit,day=localDay()){
  const due=topics.filter(t=>records[t.id]?.due<=day).sort((a,b)=>records[a.id].due.localeCompare(records[b.id].due));
  const fresh=topics.filter(t=>!records[t.id]);
  return {due:due.length,ids:[...due,...fresh].slice(0,limit).map(t=>t.id)};
}
export function schedule(old,first,second,day=localDay()){
  const score=Math.min(first,second);
  const streak=score===2?(old?.streak||0)+1:0;
  return {due:offset(day,intervals[Math.min(4,Math.max(0,streak-1))]),count:(old?.count||0)+1,streak,score};
}
// A reserved prompt is attempted only at a scheduled review.
// Shortcuts, manual repeats and word-card drills are not speaking milestones.
export const isTrial=r=>!!r&&r.count>=2&&!r.blindDone;
const groups=[
  [6,'短い日常のやりとり','誘いに別の日を提案する、聞き返す、お願いする'],
  [12,'状況に合わせた返答','遅れを伝える、言い直す、意見が違うときに代案を出す'],
  [18,'仕事でも会話をつなぐ','理由を伝える、進捗を尋ねる、手助けを申し出る']
];
export function milestones(records){
  return groups.map(([n,name,can])=>{
    const items=topics.slice(0,n).map(t=>{
      const r=records[t.id],done=r?.streak>=2&&(n<18||!!r.blindDone);
      return {title:t.title,done,tag:done?'達成':!r?'未練習':r.streak<2?(r.streak===1?'自力 1回':'練習中'):'初見待ち'};
    });
    return {n,name,can,items,count:items.filter(x=>x.done).length};
  });
}
export function pace(log,day=localDay()){
  const rows=log.filter(x=>Number.isFinite(x.at)&&topics.some(t=>t.id===x.id)&&localDay(x.at)<=day);
  const first=rows.reduce((date,x)=>Math.min(date,dayNumber(localDay(x.at))),dayNumber(day));
  const span=Math.min(28,dayNumber(day)-first+1);
  const cut=offset(day,1-span);
  const recent=rows.filter(x=>localDay(x.at)>=cut);
  const successes=recent.filter(x=>x.first===2&&x.second===2);
  const days=new Set(recent.map(x=>localDay(x.at))).size;
  return {span,days,success:successes.length,attempts:recent.length,
    today:recent.filter(x=>localDay(x.at)===day).length,
    ready:span>=7&&days>=3&&successes.length>=3};
}
// Simulate the actual due-first queue on a copy. The projection holds current
// records fixed and credits only full successes. It cannot predict future ability.
export function forecast(records,{day=localDay(),minutes=10,weekly=5,today=0,observed=null}={}){
  const copy={...records},initial=milestones(copy);
  const result=initial.map(x=>x.count===x.n?0:null);
  const slots=Math.max(1,Math.floor(minutes/5));
  const budget=observed?observed.success:slots*weekly;
  const period=observed?observed.span:7;
  const times=observed?Math.min(observed.days,budget):weekly;
  if(!(budget>0&&times>0))return result;
  let visit=0;
  for(let i=0;i<365&&result.includes(null);i++){
    if(Math.floor(visit*period/times)>i)continue;
    const count=Math.floor((visit+1)*budget/times)-Math.floor(visit*budget/times);
    visit++;
    const date=offset(day,i),capacity=count-(i===0?today:0);
    if(capacity<1)continue;
    for(const id of plan(copy,capacity,date).ids){
      const old=copy[id];
      copy[id]={...schedule(old,2,2,date),blindDone:old?.blindDone||isTrial(old)};
    }
    for(const [j,[n]] of groups.entries()){
      if(result[j]===null&&topics.slice(0,n).every(t=>copy[t.id]?.streak>=2&&(n<18||copy[t.id].blindDone)))result[j]=i+1;
    }
  }
  return result;
}
function horizon(n){
  if(n===0)return '達成';
  if(n==null)return '期間を算出できません';
  if(n===1)return '今日';
  return n<14?'約'+n+'日':'あと約'+Math.ceil(n/7)+'週間';
}
const levels=[
 ['A1','ゆっくり話してもらい、簡単な質問に答える','道を聞く、時刻を答える'],
 ['A2','身近な用件で短いやりとりをする','予定をすり合わせる、注文を変える'],
 ['B1','身近な話題なら準備なしで会話に参加する','週末の出来事を話し、予想外の質問に答える'],
 ['B2','意見と根拠を述べ、自然に議論を続ける','会議で相手の懸念に応じて別案を出す']
];
export function courseMap(units,review,real={}){
  const done=new Set(Object.values(review).flatMap(x=>x?.c?.m==='speaking'&&!x.c.word?[x.c.u]:[]));
  return '<details class="road-course"><summary>文法教材と実際の会話の目安<br><small>A1〜B2　発話練習 '+units.filter((_,i)=>done.has(i)).length+' / '+units.length+' 単元</small></summary>'+
    '<p>教材の表示は発話練習を一度でも評価した単元数。下の会話例は、初めて話す人ともできるかを確かめる目安です。できた日を任意で記録できます。</p>'+
    levels.map(([level,skill,example])=>{
      const list=units.flatMap((u,i)=>u[0]===level?[i]:[]);
      const next=list.find(i=>!done.has(i));
      const on=typeof real[level]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(real[level])?real[level]:'';
      return '<div class="road-unit"><b>'+level+'　'+list.filter(i=>done.has(i)).length+' / '+list.length+' 単元</b><p>'+skill+'<br><small>'+example+'</small></p>'+
        (next==null?'発話練習済み':'<button data-a="unit" data-v="'+next+'">次へ　'+units[next][1]+' →</button>')+
        '<button data-a="real" data-v="'+level+'" aria-pressed="'+!!on+'">'+(on?'✓ '+on+' にできた · 取り消す':'実際の会話でできた')+'</button></div>';
    }).join('')+
    '<p>標準教材のみ。CEFRのやりとりの記述を参考にした例で、単元数やTOEICから会話レベルは判定しません。</p><a href="https://www.coe.int/en/web/common-european-framework-reference-languages/table-2-cefr-3.3-common-reference-levels-self-assessment-grid" target="_blank" rel="noopener">CEFR 自己評価表 ↗</a></details>';
}
// The daily lesson reserves one five-minute block for three short expressions.
export const dailyTopics = minutes => Math.max(1,Math.floor(minutes/5)-1);
export function roadmap(d,full=false,course=''){
  const {records,minutes=10,weekly=5}=d,stages=milestones(records);
  const stats=pace(d.log),target=stages.findIndex(x=>x.count<x.n),j=target===-1?2:target;
  const next=stages[j],start=Object.keys(records).filter(id=>topics.some(t=>t.id===id)).length;
  const opts={minutes:5*dailyTopics(minutes),weekly,today:stats.today};
  const ideal=forecast(records,opts),actual=stats.ready?forecast(records,{...opts,observed:stats}):null;
  const blind=d.log.filter(x=>x.blind);
  const sub=target<0?'全18テーマの目標を達成。次は実際の会話で試しましょう。':(actual?'実績ペースで '+horizon(actual[j])+'<br>':'')+minutes+'分 × 週'+weekly+'日・毎回自力なら '+horizon(ideal[j]);
  const top='<div class="talk-top"><b>会話の到達目安</b><small>練習済み '+start+' / 18</small></div>'+
    '<h2>'+String(j+1).padStart(2,'0')+'　'+next.name+'</h2>'+
    '<div class="road-bar"><progress aria-label="次の目標の達成度" value="'+next.count+'" max="'+next.n+'"></progress><b>'+next.count+' / '+next.n+'</b></div>'+
    '<p>'+sub+'</p>'+(!full&&target>=0?'<small>別の日にも自力で返せたテーマを集計</small>':'');
  if(!full)return '<section class="road">'+top+'<button data-a="page" data-v="road">目標・教材・期間を見る →</button></section>';
  return '<section class="road road-detail">'+top+course+
    '<p>相手の一言に答え、別の場面でさらに2往復。別の日に取り組んだ直近2回とも、両方をヒントなしで話せたら達成です。自己評価で記録します。</p>'+
    '<div class="row"><label>1日の目安 <select id="talk-time">'+[5,10,15,20].map(n=>'<option value="'+n+'" '+(n===minutes?'selected':'')+'>'+n+'分</option>').join('')+'</select></label>'+
    '<label>練習日数 <select id="talk-week">'+[1,2,3,4,5,6,7].map(n=>'<option value="'+n+'" '+(n===weekly?'selected':'')+'>週'+n+'日</option>').join('')+'</select></label></div>'+
    '<small>今日の目安は'+(minutes>5?'表現3問と':'')+'会話'+dailyTopics(minutes)+'テーマ。週の日数は試算用です。</small>'+
    (ideal.includes(null)||actual?.includes(null)?'<p>復習に時間がかかり、365日以内に届かない目標は期間を表示しません。練習日を増やすか、1回の時間を5分延ばして試せます。</p>':'')+
    stages.map((x,i)=>'<div class="road-unit"><div class="talk-top"><b>0'+(i+1)+'　'+x.name+'</b><b>'+x.count+' / '+x.n+'</b></div><p>'+x.can+'</p>'+
      (i===2?'<p>この段階では全テーマで初見の確認にも挑戦。初見での自力成功数は別に記録します。</p>':'')+
      '<p class="road-time">'+(x.count===x.n?'達成':(actual?'実績ペース　'+horizon(actual[i])+'<br>':'')+'毎回自力なら　'+horizon(ideal[i]))+'</p>'+
      '<details><summary>対象テーマを確認</summary>'+x.items.map(item=>'<div class="talk-top"><span>'+item.title+'</span><small>'+item.tag+'</small></div>').join('')+'</details></div>').join('')+
    '<div class="road-unit"><b>初見の一言に自力で返せた回数</b><p>'+(blind.length?blind.filter(x=>x.first===2).length+' / '+blind.length+' 回':'各テーマの3回目以降に、未提示の場面が一度だけ登場します。')+'</p>'+
    '<p>直近'+stats.span+'日間　練習'+stats.days+'日 · 自力 '+stats.success+' / '+stats.attempts+' 回</p>'+
    (!actual?'<p>初回を含め7日以上、直近28日で練習3日以上・自力3回以上になると実績ペースも表示します。</p>':'')+
    '<details><summary>計算方法と注意点</summary><p>1日10分以上なら表現練習の5分を差し引き、会話5分で1テーマとして計算。週の練習日を均等に配置し、復習期限を優先して今日から試算。実績ペースは直近最大28日間の自力成功数を同じ期間に配分します。今後の失敗や連続記録のリセットは見込んでいません。復習の結果によって到達時期は前後します。</p><p>両方とも今日を含む見積もりです。実績時の学習量が設定より多い場合は、実績のほうが短くなることもあります。実際の会話力や資格の取得時期を保証するものではありません。</p></details></div>'+
    '<button class="primary" data-a="page" data-v="home">今日の練習に戻る</button></section>';
}
