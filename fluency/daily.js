import {topics} from './scenes.js';
import {localDay,dayNumber} from './measurement.js';
import {plan, isTrial, dailyTopics} from './roadmap.js?v=28';
import {counts, planCourse, ready} from './course-plan.js';
import {bank, byId} from './course-bank.js';
import {starterIds} from './first-phrases.js';
import {settings, picture} from './illustrations.js';

const findTopic = id => topics.find(t => t.id === id);
const starts = Object.values(starterIds).flat();
const stages = ['日常の短いやりとり','状況に合わせた返答','仕事を含む会話'];
const pad = n => String(n).padStart(2,'0');
const dateLabel = day => day ? Number(day.slice(5,7))+'月'+Number(day.slice(8))+'日' : '';

// Use the two existing review histories, including activity outside the guided
// lesson. A view, a skipped question or an early retry never earns credit.
export function todayPlan(state, day = localDay()) {
  const d = state.conversation || {}, records = d.records || {}, active = d.session;
  const minutes = [5,10,15,20].includes(d.minutes) ? d.minutes : 10;
  const weekly = [1,2,3,4,5,6,7].includes(d.weekly) ? d.weekly : 5;
  const history = (d.log || []).filter(x => findTopic(x.id) && Number.isFinite(x.at) && localDay(x.at)<=day);
  const spoken = history.filter(x=>localDay(x.at)===day);
  const days = new Set(history.map(x=>localDay(x.at)).filter(x=>dayNumber(day)-dayNumber(x)<7)).size;
  const talkDone = new Set(spoken.map(x => x.id)).size;
  const limit = dailyTopics(minutes);
  const remaining = Math.max(0,limit - talkDone);
  const queue = plan(records,remaining,day);
  const pending = active && !active.extra && active.step < 5 && active.ids[active.i];
  // A single five-minute slot should not trap a beginner on one topic.
  // After two difficult attempts ending in a review, interleave a new topic.
  const recent=history.slice(-2), fresh=topics.find(t=>!records[t.id]);
  const mix = !!(fresh && !pending && remaining && !talkDone && recent.length===2 && recent[1].review &&
    recent.every(x=>Math.min(x.first,x.second)<2) && queue.due);
  if (mix) queue.ids=[fresh.id,...queue.ids.filter(id=>id!==fresh.id)].slice(0,remaining);
  if (pending && remaining && findTopic(pending)) {
    queue.ids = [pending,...queue.ids.filter(id => id !== pending)].slice(0,remaining);
  }
  const talkTotal = Math.min(limit,talkDone) + queue.ids.length;
  const target = queue.ids[0], current = findTopic(target || spoken.at(-1)?.id);
  const blind = !!target && (pending ? !!active.blind && active.step === 0 : isTrial(records[target]));
  const course = state.spokenCourse || {}, rs = course.records || {};
  const size = minutes > 5 || !talkTotal ? 3 : 0;
  const cardDone = Math.min(size,counts(rs,bank,day).today);
  const available = size - cardDone;
  const saved = course.guided?.ids?.[0];
  const resumed = !!(available && saved && byId.has(saved) && ready(rs[saved],day));
  const ids = [];
  if (available) {
    // Never consume a card that is still on screen in a separate manual set.
    const reserved = new Set(course.run?.ids?.slice(course.run.i) || []);
    const add = id => {
      if (ids.length < available && !reserved.has(id) && !ids.includes(id) && ready(rs[id],day)) ids.push(id);
    };
    // A held-out prompt must not be previewed in its warm-up.
    const hidden = blind ? starterIds[target] : [];
    if (resumed) ids.push(saved);
    if (mix) starterIds[target].forEach(add);
    planCourse(rs,{day,size:available+reserved.size+hidden.length+ids.length,onlyDue:true})
      .filter(id=>!hidden.includes(id)).forEach(add);
    if (!blind && target) starterIds[target]?.forEach(add);
    if (ids.length < available) {
      const known = topics.flatMap(t => records[t.id] && t.id !== target ? starterIds[t.id] : []);
      known.concat(starts).filter(id => !hidden.includes(id)).forEach(add);
    }
    if (ids.length < available) {
      // After the introductory phrases, work from short replies toward jobs.
      const order = ['reply','verb','word','frame','phrase','sound','pair','pv','life','work'];
      const seen = new Map(order.map(k=>[k,0]));
      for (const key in rs) {
        const k = byId.get(key)?.kind;
        if (k) seen.set(k,seen.get(k)+1);
      }
      const count = topics.filter(t=>records[t.id]).length;
      const initial = [...order];
      const phase = k => Math.max(0,Math.floor(initial.indexOf(k)/4)-Math.floor(count/6));
      order.sort((a,b)=>phase(a)-phase(b)||seen.get(a)-seen.get(b));
      for (const kind of order) {
        const next = planCourse(rs,{day,kind,size:available+reserved.size+hidden.length})
          .find(id=>!reserved.has(id)&&!hidden.includes(id)&&!ids.includes(id));
        if (next) add(next);
        if (ids.length === available) break;
      }
      if (ids.length < available) planCourse(rs,{day,size:available+reserved.size+hidden.length+ids.length})
        .filter(id=>!hidden.includes(id)).forEach(add);
    }
  }
  const cardTotal = cardDone + ids.length;
  const talkFirst = !!(pending && queue.ids.length && ids.length && !resumed);
  const action = !talkFirst && ids.length ? 'card' : queue.ids.length ? 'talk' : 'done';
  const nextDate = Object.values(records).map(r=>r.due).filter(x=>x>day).sort()[0];
  return {day,days,mix,minutes,weekly,talkTotal,talkDone:Math.min(limit,talkDone),cardTotal,cardDone,ids,
    talkIds:queue.ids,current,blind,action,talkFirst,resumed,pending,spoken,nextDate,
    cardReviews:ids.filter(id=>rs[id]).length, talkReviews:queue.ids.filter(id=>records[id]).length};
}

function row(n, title, sub, amount, complete, active) {
  return '<li'+(complete?' class="checked"':active?' aria-current="step"':'')+'><span class="day-no">'+
    (complete?'✓':n)+'</span><div><b>'+title+'</b><small>'+sub+'</small></div><span class="day-cost">'+
    (complete?'完了':'約'+amount+'分')+'</span></li>';
}

export function dailyHome(state) {
  const p = todayPlan(state);
  const {action,current,cardDone,cardTotal,talkDone,talkTotal,minutes,weekly,blind} = p;
  const d = state.conversation || {}, records = d.records || {};
  const finished = action === 'done', studied = !!(talkDone || cardDone);
  const headline = finished ? (studied?'今日はここまで':'今日は復習待ちです') :
    blind ? 'A new situation' : current?.name || '短い表現を声に出す';
  const order = current ? topics.indexOf(current) : -1;
  const phase = order < 0 || blind ? '会話の練習' : 'テーマ '+pad(order+1)+' / 18';
  const scene = current && !blind && !finished ? settings[current.id][((records[current.id]?.count||0)*2)%3][0] : null;
  const cardTime = Math.ceil(p.ids.length*5/3);
  const cardTitle = '表現を練習　'+cardDone+' / '+cardTotal+'問';
  const talkTitle = '会話で使う　'+talkDone+' / '+talkTotal+'テーマ';
  const practice = cardTotal ? row(p.talkFirst && talkTotal?2:1,cardTitle,
    cardDone===cardTotal?'最初の答えを記録しました':(p.cardReviews?'復習'+p.cardReviews+'問を含む · ':'')+'場面を見て一言返す',cardTime,cardDone===cardTotal,action==='card'):'';
  const talk = talkTotal ? row(!p.talkFirst && cardTotal?2:1,talkTitle,
    talkDone===talkTotal?'応用まで記録しました':(p.talkReviews?'復習'+p.talkReviews+'件 · ':'')+'最初の一言＋応用2往復',
    5*(talkTotal-talkDone),talkDone===talkTotal,action==='talk'):'';
  const resume = p.resumed || p.pending || cardDone || talkDone;
  const label = action==='card' ? (resume?'表現の練習を続ける':'表現の練習を始める') :
    (p.pending?'会話の続きから':talkDone?'次の会話へ':'会話を始める');
  const remaining = cardTime+5*p.talkIds.length;
  const time = '<select id="talk-time" aria-label="1日の目安時間">'+[5,10,15,20].map(n=>
    '<option value="'+n+'" '+(minutes===n?'selected':'')+'>約'+n+'分</option>').join('')+'</select>';
  const week = '<select id="talk-week" aria-label="週の練習日数">'+[1,2,3,4,5,6,7].map(n=>
    '<option value="'+n+'" '+(weekly===n?'selected':'')+'>週'+n+'日</option>').join('')+'</select>';
  const review = Object.values(records).some(r=>r.due<=p.day)?'残った復習は次回に回せます。':
    p.nextDate?'次の会話の復習は'+dateLabel(p.nextDate)+'から。':'';
  const next = finished ? (studied?'次回も「今日」を開くだけ。':'')+review :
    p.mix?'今日は別のテーマを試しましょう。苦手な会話は次回また練習できます。':
    'まずは英語で一言。困ったら「日本語」を開けます。';
  const status = finished ? '直近7日で会話を練習した日　'+p.days+'日' : phase + '　残り約'+remaining+'分';
  const intro = '<section class="day-guide"><div class="day-bar"><b>今日の練習</b><details class="practice-pace"><summary>約'+minutes+'分 · 週'+weekly+'日</summary><div>'+time+week+'</div></details></div>'+
    '<div class="day-title">'+picture(scene,true)+'<div><small>'+status+'</small><h2'+(!finished&&(current||blind)?' lang="en"':'')+'>'+headline+'</h2></div></div>'+
    '<div class="practice-progress"><div><span>表現</span><b>'+cardDone+' / '+cardTotal+'</b><progress max="'+Math.max(1,cardTotal)+'" value="'+cardDone+'" aria-label="表現の進捗"></progress></div><div><span>会話</span><b>'+talkDone+' / '+talkTotal+'</b><progress max="'+Math.max(1,talkTotal)+'" value="'+talkDone+'" aria-label="会話の進捗"></progress></div></div>'+
    (finished?'':'<button type="button" class="primary" data-a="guided">'+label+'　→</button>')+
    '<ol class="day-steps">'+(p.talkFirst?talk+practice:practice+talk)+'</ol>'+
    '<p class="day-note">'+next+'</p></section>';
  const studiedCount = topics.filter(t=>records[t.id]).length;
  const progress = stages.map((name,i)=>{
    const part=topics.slice(i*6,(i+1)*6), here=!blind && !finished && part.includes(current);
    const n=part.filter(t=>records[t.id]).length;
    const items=part.map((t,j)=>'<li><b>'+pad(i*6+j+1)+'</b><span>'+t.title+'</span><small>'+
      (here&&t===current?'今回':records[t.id]?'練習済み':'')+'</small></li>').join('');
    return '<li'+(here?' aria-current="step"':'')+'><details><summary><b>'+pad(i*6+1)+'–'+pad(i*6+6)+'</b><span>'+name+'</span><small>'+n+' / 6</small></summary><ol>'+items+'</ol></details></li>';
  }).join('');
  return intro+'<section class="day-map"><div class="day-bar"><h2>学ぶ順番</h2><small>練習済み '+studiedCount+' / 18</small></div>'+
    '<ol>'+progress+'</ol><p>復習を優先し、新しいテーマは番号順に進みます。休んでも翌日はいつもの量で大丈夫です。</p>'+
    '<button data-a="page" data-v="road">目標・教材・期間を見る　→</button></section>'+
    '<details class="fl-fold day-tips"><summary>練習のコツ・音声の設定</summary>'+
    '<p>まずは週5日、1日10分。忙しい日は上の時間を5分にして会話だけでも十分です。時間は目安です。</p>'+
    '<ol><li>絵と短い英語から状況を想像します。相手の声は Listen、ゆっくり聞くときは Slow です。</li><li>一言返してから See an example を開きます。例を聞いたら、見ずにもう一度。導入表現では条件を変えて試せます。</li><li>評価は最初の返答で。出てこなければ Not yet、手助けが必要なら With help、自分の言葉で返せたら On my own です。</li></ol>'+
    '<p>例と違う言い方でも伝われば大丈夫。録音や文字入力は任意です。日本語は各画面で開けます。表示の変更は「設定」の「日本語ヒント」から。</p>'+
    '<label><input type="checkbox" id="hear-first" '+(d.audioFirst?'checked':'')+'> 音声から始める</label></details>';
}
