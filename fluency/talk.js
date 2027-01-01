import {showEasy,showJapanese,cueHelp} from './situational-english.js';
import {todayPlan} from './daily.js?v=29';
import {sceneJa} from './scene-ja.js';
import {settings,picture,emphasis} from './illustrations.js';
import {canTime,createTimer,latencyPanel,inspectClip,chart} from './speech.js';
import {checkText,localSpeech,createDictation} from './speaking-tools.js';
import {topics} from './scenes.js';
import {localDay} from './measurement.js';

const byId=new Map(topics.map(t=>[t.id,t]));
const steps=['What would you say?','Listen and repeat','Try a new scene','One more turn','Listen to both replies'];
const grades=['Not yet','With help','On my own'];
import {plan,schedule,roadmap,isTrial,dailyTopics} from './roadmap.js?v=28';
import {variations} from './variation.js';
export {plan,schedule};
const button=(key,label,primary=false)=>'<button type="button" data-talk="'+key+'" class="'+(primary?'primary':'')+'">'+label+'</button>';
const say=(key,label='Listen')=>button('hear-'+key,'<span aria-hidden="true" class="listen-icon"></span>'+label);
export function createTalk({nextLesson,state,save,esc,note,navigate}){
  const en=t=>'<p class="talk-en" lang="en">'+esc(t)+'</p>';
  const timer=createTimer(),dictation=createDictation();
  const data=()=>state.conversation??={records:{},log:[],minutes:10,session:null};
  const active=()=>data().session;
  const due=()=>plan(data().records,dailyTopics(data().minutes||10));
  function entry(){
    const d=data(),s=active(),p=due(),t=byId.get(s?.ids[s.i]||p.ids[0]);
    if(!t)return '<section class="talk-start"><h2>今日の英会話は完了</h2><p>次の復習は '+esc(Object.values(d.records).map(r=>r.due).sort()[0])+'</p>'+button('extra','追加練習（記録外）')+'</section>';
    const n=s?s.ids.length:p.ids.length;
    const blind=s?s.blind&&s.step===0:isTrial(d.records[t.id]);
    const status=s?.step===5?'結果を確認':s?'途中から · '+(Number(s.i)+1)+' / '+n+' テーマ':n+' テーマ · 復習 '+Math.min(p.due,n)+' / 新規 '+Math.max(0,n-p.due);
    const sceneIndex=s?.step===5?s.practice:((d.records[t.id]?.count||0)*2+(s?.step>=2?1:0))%3;
    const moment=blind||(s?.blind&&s.step===1)?null:settings[t.id][sceneIndex]?.[0];
    return '<section class="talk-start"><div class="talk-top"><b>会話の追加練習</b>'+
      (s?'':'<select id="talk-time" aria-label="1日の目安時間">'+[5,10,15,20].map(x=>'<option value="'+x+'" '+(x===d.minutes?'selected':'')+'>約 '+x+' 分</option>').join('')+'</select>')+
      '</div><div class="talk-preview">'+picture(moment,true)+'<div><h2>'+(blind?'A new situation':t.name)+'</h2><p>'+status+'</p></div></div>'+
      button('begin',s?.step===5?'結果を見る':s?'英会話を再開':'会話を始める　→',true)+
      '<small class="talk-budget">1日10分以上の設定では表現練習の5分を除いた会話分です。</small><div class="talk-prefs"><label><input type="checkbox" id="hear-first" '+(d.audioFirst?'checked':'')+'> 音声から始める</label><span>復習待ち '+p.due+' 件</span></div></section>';
  }
  function stats(days){
    const logs=data().log.filter(x=>x.at>=Date.now()-days*86400000);
    const later=logs.filter(x=>x.review),trials=logs.filter(x=>x.blind);
    const fraction=(arr,k)=>arr.length?arr.filter(x=>x[k]===2).length+' / '+arr.length:'—';
    return '<section class="talk-stats"><h2>英会話の振り返り</h2><p class="sub">全レベル共通 · 直近'+days+'日 · 自己評価</p><div class="talk-pair"><div>復習の最初に自力で返せた<strong>'+fraction(later,'first')+'</strong></div><div>応用の2往復を自力で話せた<strong>'+fraction(logs,'second')+'</strong></div></div><p>初見の一言に自力で返せた　'+fraction(trials,'first')+'</p>'+latencyPanel(logs)+'<button data-a="page" data-v="road">会話の到達目安を見る →</button>'+
      (logs.length?'<details><summary>最近の記録</summary>'+logs.slice(-15).reverse().map(x=>'<p>'+localDay(x.at)+'　'+(byId.get(x.id)?.title||'会話')+(x.blind?' · 初見':'')+'<br><small>最初　'+grades[x.first]+' ／ 応用　'+grades[x.second]+'</small></p>').join('')+'</details>':'')+'</section>';
  }
  function round(){
    const s=active(),id=s.ids[s.i],t=byId.get(id),r=data().records[id];
    const i=((r?.count||0)*2)%3;
    const index=(i+1)%3,v=variations[id],blind=!!s.blind;
    const [next,finish]=v.turns[index];
    const b=s.branch===1?{...t.scenes[index],next,finish}:t.scenes[index];
    return {s,id,t,r,index,v,blind,a:blind?v.trial:t.scenes[i],b};
  }
  function gradeRow(hint){
    return '<section class="talk-assessment"><h3>How did your response go?</h3><p>Choose the level of help you needed.</p><div class="talk-grade" role="group" aria-label="Self assessment">'+grades.map((g,i)=>hint&&i===2?'':button('grade-'+i,g,i===2)).join('')+'</div>'+
      (hint?'<small>You used a hint or saw the example first.</small>':'')+'</section>';
  }
  function translation(parts,allowOpen=true){
    const paragraphs=parts.filter(Boolean).map(x=>'<p>'+esc(x)+'</p>').join('');
    return '<details lang="ja" class="lang-help"'+(allowOpen&&showJapanese(state.help)?' open':'')+'><summary>日本語</summary>'+paragraphs+'</details>';
  }
  function context(c,shot,easy){
    if(!c.strip)return '<small>'+esc(c.place)+'</small><h3>'+esc(c.context)+'</h3>';
    return '<div class="scene-intro">'+picture(shot,true)+'<div><small>'+esc(c.place)+'</small>'+
      '<h3>'+esc(easy?c.easy:c.context)+'</h3></div></div>';
  }
  function clues(c,easy,show){
    const pictures=c.strip.split('|').map(x=>{
      const [icon,...label]=x.split(' ');
      return '<div><span aria-hidden="true">'+esc(icon)+'</span>'+esc(label.join(' '))+'</div>';
    }).join('<i aria-hidden="true">→</i>');
    const phrase='<p>'+esc(easy)+'</p>';
    return (show?'<div class="easy-context">'+phrase+'</div>':'')+
      '<details class="scene-more"><summary>'+(show?'Picture clues & audio':'Easy English')+'</summary>'+
      '<div class="talk-strip">'+pictures+'</div>'+(show?'':'<p>'+esc(c.easy)+'</p>'+phrase)+say('easy','Hear the scene')+
      ' '+say('clarify','Hear the tip')+'</details>';
  }
  function tone(t){
    const v=variations[t.id];
    return '<details class="talk-tone"><summary>Casual or more formal?</summary><b>Casual</b>'+en(v.casual)+say('casual')+
      '<p><b>More formal</b></p>'+en(v.polite)+say('polite')+'<p>'+esc(v.tip)+'</p></details>';
  }
  function explain(t,c,easy){
    const phrase=c.phrase?'<strong>'+esc(c.phrase)+'</strong><p>'+esc(c.meaning)+'</p>'+say('meaning','Hear the meaning'):'';
    const info=phrase+'<p>'+esc(t.guide)+'</p>';
    return '<div class="talk-meaning">'+(easy?info:'<details><summary>Easy English</summary>'+info+'</details>')+'</div>';
  }
  function example(line,reply,key,recorded,focus,jaParts){
    const clip=clips.get(recorded);
    const model='<p class="talk-en">'+emphasis(reply,focus,esc)+'</p>';
    return '<div class="talk-sample"><small>'+esc(line)+'</small>'+
      '<div class="model-line">'+model+(focus?'<div class="stress-tip">Try saying the underlined part a little louder.</div>':'')+
      say(key)+' '+say(key+'-slow','Slow')+translation(jaParts)+'</div>'+
      (clip?'<div class="talk-playback">Your voice<audio controls src="'+esc(clip.url)+'"></audio><div data-profile="'+recorded+'"></div></div>':'')+
      '<details class="echo"><summary>Compare your words</summary><p>Repeat the line, then enter what you said.</p>'+
      '<textarea maxlength="320" lang="en" rows="2" autocomplete="off" aria-label="Your words" placeholder="Your words"></textarea>'+
      (localSpeech()?button('echoMic-'+key,'Use mic')+' ':'')+button('echo-'+key,'Compare')+
      '<p role="status"></p><small>Words only. Speech recognition can make mistakes.</small></details></div>';
  }
  function modelHelp(b,j){
    return en(b.reply)+say('reply')+translation([j.reply]);
  }
  function mount(){
    for(const el of document.querySelectorAll('[data-profile]')){
      const item=clips.get(Number(el.dataset.profile));
      item?.profile.then(data=>{if(el.isConnected)el.innerHTML=chart(data)});
    }
  }
  function timing(s){
    if(s.hint||!canTime())return '';
    const ms=s.times?.[s.step];
    return '<div class="timing">'+(ms?
      '<span>Voice detected · '+(ms/1000).toFixed(1)+' s</span>'+button('untimed','Discard'):
      button('timed','Time my reply')+'<span role="status">Optional · uses your mic</span>')+'</div>';
  }
  function coach(t,c){
    const prompt='Be my conversation partner. My level is '+state.level+'. Use simple, conversational American English. Goal: '+t.name+'. Sample situation: '+c.place+' / '+c.context+' Change the people or the situation. Give me a very short scene in easy English, then speak first. Never show my reply in advance. Wait after each turn and respond to what I actually say. After three exchanges, tell me in easy English whether the meaning and tone fit. Give me one natural alternative if needed. Explain it in simpler English, then let me try again. Use Japanese only if I ask.';
    return '<details><summary>Practice with ChatGPT</summary><p>Copy this prompt. Use fictional details.</p><textarea id="talk-coach" readonly aria-label="Practice prompt">'+esc(prompt)+'</textarea><div class="row">'+button('copy','Copy prompt')+'<a href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ↗</a></div></details>';
  }
  function render(){
    if(!active())return entry();
    const {s,t,a,b,r,blind,index}=round(),p=s.step,c=p<2?a:b;
    const sceneIndex=p<2?(blind?3:(index+2)%3):index;
    const [shot,focus]=settings[t.id][sceneIndex]||[];
    const easy=showEasy(state.help,r);
    const j=sceneJa(t.id,sceneIndex,p>=2?s.branch:0);
    const stage=p===3?'next':'line',reply=p===3?'finish':'reply';
    const info=s.guided?todayPlan(state):null;
    const position=info&&info.talkDone<info.talkTotal?(info.talkDone+1)+' / '+info.talkTotal:(Number(s.i)+1)+' / '+s.ids.length;
    let body='';
    if(p===0||p===2||p===3){
      const first=data().audioFirst;
      const line=first?'<details class="transcript"><summary>Show words</summary>'+en(c[stage])+'</details>':en(c[stage]);
      const model=()=>'<p class="talk-hint">'+esc(c[reply].split(' ').slice(0,2).join(' '))+' …</p>';
      body=(p===3?'<small>'+esc(c.place)+'</small>':context(c,shot,easy&&!first))+
        '<div class="talk-cue">'+line+say(stage)+' '+say(stage+'-slow','Slow')+'</div>'+
        (p===3||p===0&&blind?'':clues(c,cueHelp[t.id][sceneIndex],easy&&!first))+
        (blind&&p===0?'':translation([p!==3&&c.goal,j[stage],p===3?'相手の一言に、短く返してみましょう。':'この場面なら自分は何と言うか、声に出します。'],!first))+
        '<p class="turn-task">'+(p===3?'Keep it going. Say one short line.':'Say your reply out loud.')+'</p>'+
        '<div class="hint-row">'+(s.hintAt===p?model():button('hint','First words'))+
        (p===2&&s.modelAt!==p?button('model','Show a reply'):'')+'</div>'+
        (s.modelAt===p?'<div class="model-help">'+modelHelp(c,j)+'</div>':'')+
        button('advance',p===2?'Next turn　→':'See an example　→',true)+
        '<details class="turn-tools" '+(s.times?.[p]?'open':'')+'><summary>Record or time yourself</summary>'+timing(s)+
        '<div class="turn-actions">'+(recorderControls()||'<small>Recording is unavailable on this device.</small>')+'</div></details>';
    }else if(p===1){
      body=example(a.line,a.reply,'reply',0,focus,[j.line,j.reply,j.point,t.tip])+
        button('cover','Hide & try again')+explain(t,a,easy)+
        '<h3>How was your first try?</h3><small>Your own words are fine.</small>'+gradeRow(s.hint);
    }else{
      body=example(b.line,b.reply,'reply',2,focus,[j.line,j.reply,j.point,t.tip])+
        example(b.next,b.finish,'finish',3,null,[j.next,j.finish])+
        button('cover','Hide & try again')+
        '<h3>Rate the harder turn</h3><small>Think about what you said before you saw the example.</small>'+
        '<label>Harder turn　<select id="retry-turn"><option value="2" '+(s.hintAt===2?'selected':'')+'>First</option><option value="3" '+(s.hintAt===2?'':'selected')+'>Second</option></select></label>'+gradeRow(s.hint)+explain(t,b,easy)+tone(t)+coach(t,b);
    }
    return '<section class="talk guided-talk" lang="en"><div class="talk-top"><small>Conversation '+position+'　·　'+
      (s.extra?'Extra':blind&&p===0?'New scene':r?'Review':'New')+'</small>'+button('leave','Pause')+
      '</div><progress max="5" value="'+(p+1)+'" aria-label="Your progress"></progress><h2>'+steps[p]+'</h2>'+body+'</section>';
  }
  function result(){
    const s=active(),done=s.i===s.ids.length-1;
    const {t,id}=round(),last=data().records[id],p=s.guided?todayPlan(state):null;
    const changed=s.day&&s.day!==localDay();
    const next=changed?'今日に戻る':p?.action==='talk'?'次の会話へ':p?.action==='card'?'表現の練習へ':done?'今日に戻る':'次のテーマへ';
    const heading=changed?'日付が変わりました':p?.action==='done'?'今日はここまで':done?'会話の練習が完了':'1テーマ完了';
    return '<section class="talk" lang="ja"><small>会話の振り返り</small><h2>'+heading+'</h2><p lang="en">'+t.name+'</p><div class="talk-sample">最初の返答　'+grades[s.first]+'<br>応用の2往復　'+grades[s.second]+'<br>次回の復習　'+esc(last?.due)+'</div>'+
    (Math.min(s.first,s.second)<2?'<p>出てこなかった表現は、次の復習でもう一度試しましょう。</p>':'')+
    [0,2,3].map((step,i)=>s.times?.[step]?'<p>'+['最初','応用','続き'][i]+' · '+(s.times[step]/1000).toFixed(1)+' 秒</p>':'').join('')+
    button('finish',next,true)+
    '<details class="extra-talk"><summary>もう少し練習する（任意）</summary><button class="own-version" data-live="adapt" data-value="'+t.id+'">自分の場面に変える →</button>'+
    '<details><summary>もう一度言う（記録外）</summary>'+(s.before?'<small>'+esc(s.before)+'</small>':'')+en(s.retryLine)+say('retry')+'<details><summary>例を見る</summary>'+en(s.retryAnswer)+'</details></details>'+coach(t,t.scenes[s.practice])+'</details></section>';
  }
  let stream,rec,clip,timeout,generation=0;
  const clips=new Map();
  function clearMedia(keep=false){
    timer.cancel();dictation.stop();
    if(keep!==true){
      for(const item of clips.values())URL.revokeObjectURL(item.url);
      clips.clear();
    }
    generation++; clearTimeout(timeout);
    window.speechSynthesis?.cancel();
    if(rec?.state==='recording')rec.stop();
    stream?.getTracks().forEach(x=>x.stop()); stream=rec=null;
    if(clip)URL.revokeObjectURL(clip.url);clip=null;
  }
  window.addEventListener('pagehide',clearMedia);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){timer.cancel();dictation.stop();if(rec?.state==='recording')rec.stop()}
  });
  function recorderControls(){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return '';
    return '<div class="talk-mic">'+button('mic','Record')+'<small>Up to 30 seconds. Deleted after rating.</small><audio controls hidden></audio></div>';
  }
  async function mic(el){
    if(rec?.state==='recording'){rec.stop();return}
    clearMedia(true);
    const token=generation,player=el.parentNode.querySelector('audio');
    player.hidden=true;player.pause();el.disabled=true;
    try{
      const input=await navigator.mediaDevices.getUserMedia({audio:true});
      if(token!==generation||!el.isConnected||document.hidden){input.getTracks().forEach(t=>t.stop());return}
      stream=input; const chunks=[],m=rec=new MediaRecorder(input);
      m.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      m.onstop=()=>{
        input.getTracks().forEach(t=>t.stop());
        if(token!==generation||!el.isConnected)return;
        clearTimeout(timeout);el.textContent='Record again';
        if(!chunks.length)return note('録音が空です。もう一度お試しください。');
        const blob=new Blob(chunks,{type:m.mimeType||chunks[0].type});
        clip={url:URL.createObjectURL(blob),profile:inspectClip(blob).catch(()=>null)};
        player.src=clip.url;player.hidden=false;
      };
      m.start(); el.textContent='● Stop';
      timeout=setTimeout(()=>{if(m.state==='recording')m.stop()},30000);
    }catch{clearMedia(true);note('録音を使えません。マイクの許可を確認するか、そのまま発話してください。')}
    finally{el.disabled=false}
  }
  function play(text,slow){
    timer.cancel();dictation.stop();
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return note('この端末では音声を再生できません。');
    if(rec?.state==='recording')return note('録音を止めてから聞いてください。');
    document.querySelectorAll('.talk audio').forEach(x=>x.pause());
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=slow ? .73 : 1;
    u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))note('端末の英語音声を確認してください。')};
    speechSynthesis.speak(u);
  }
  function move(dest='talk'){save();navigate(dest)}
  function guide(id){
    const d=data(),s=active();
    if(!byId.has(id))return navigate('home');
    if(s&&!s.extra&&s.step<5&&s.ids[s.i]===id){
      // Keep a response in progress, including hints used before upgrading.
      s.guided=true;
    }else{
      // A separate ungraded rehearsal must not use up today's conversation.
      const paused=s?.extra&&s.step<5?s:s?.paused;
      d.session={ids:[id],i:0,step:0,guided:true,blind:isTrial(d.records[id]),...(paused?{paused}:{})};
    }
    d.session.day=localDay();
    return move();
  }
  async function click(el){
    if(!el.isConnected)return;
    const action=el.dataset.talk,d=data(),s=active();
    if(action==='begin'||action==='extra'){
      const ids=action==='extra'?[...topics].sort((a,b)=>d.records[a.id].due.localeCompare(d.records[b.id].due)).slice(0,1).map(t=>t.id):due().ids;
      if(!s&&!ids.length)return navigate('home');
      if(!s)d.session={ids,i:0,step:0,extra:action==='extra',blind:action!=='extra'&&isTrial(d.records[ids[0]])};
      return move();
    }
    if(!s)return navigate('home');
    const {a,b,id,r,v,index,blind}=round();
    if(action==='leave')return move('home');
    if(action==='mic')return mic(el);
    if(action==='timed'){
      if(rec?.state==='recording')return note('録音を停止してから計測してください。');
      const step=s.step,c=step===0?a:b;
      if(s.hint||s.times?.[step])return;
      return timer.begin(el,c[step===3?'next':'line'],ms=>{
        if(s!==active()||s.step!==step||s.hint)return;
        (s.times??={})[step]=ms;save();
        const host=el.closest('.timing');
        if(host?.isConnected)host.outerHTML=timing(s);
      });
    }
    if(action==='untimed'){
      if(s.times)delete s.times[s.step];
      save();el.closest('.timing').outerHTML=timing(s);return;
    }
    if(action.startsWith('echo')){
      const c=s.step===1?a:b,model=c[action.split('-')[1]];
      const host=el.closest('.echo'),field=host.querySelector('textarea'),output=host.querySelector('[role=status]');
      const compare=value=>{output.textContent=checkText(model,value)};
      if(action.startsWith('echoMic')){
        document.querySelectorAll('.talk audio').forEach(x=>x.pause());
        return dictation.start(el,field,output,compare);
      }
      dictation.stop();compare(field.value);return;
    }
    if(action==='copy'){
      const area=document.querySelector('#talk-coach');
      try{await navigator.clipboard.writeText(area.value);note('指示文をコピーしました')}
      catch{area.select();note('選択した指示文をコピーしてください')}return;
    }
    if(action==='cover'){
      const hide=!document.querySelector('.model-line').hidden;
      document.querySelectorAll('.model-line,.echo,.talk-meaning,.talk-tone').forEach(x=>{
        if(x.matches('details'))x.open=false;
        x.hidden=hide;
      });
      el.textContent=hide?'Show replies':'Hide & try again';
      dictation.stop();return;
    }
    if(action.startsWith('hear-')){
      const [,key,slow]=action.split('-');
      const c=s.step<2?a:b;
      const scene=s.step<2?(index+2)%3:index;
      return play(key==='clarify'?cueHelp[id][scene]:key==='retry'?s.retryLine:key==='meaning'?c.phrase+'. '+c.meaning:['casual','polite'].includes(key)?v[key]:c[key],slow);
    }
    if(action==='hint'||action==='model'){
      timer.cancel();document.querySelector('.timing')?.remove();
      if(s.times)delete s.times[s.step];
      s.hint=true;s.hintAt=s.step;
      if(action==='model'){
        s.modelAt=s.step;save();
        const panel=document.createElement('div');
        panel.className='model-help';
        panel.innerHTML=modelHelp(b,sceneJa(id,index));
        el.closest('.hint-row').after(panel);el.disabled=true;return;
      }
      save();
      const answer=(s.step===0?a:b)[s.step===3?'finish':'reply'];
      el.textContent=answer.split(' ').slice(0,2).join(' ')+' …';el.disabled=true;return;
    }
    if(action==='advance'){
      if(rec?.state==='recording'){rec.stop();return note('録音を停止しました。再生できる状態になったら次に進んでください。')}
      if(rec&&!clip&&document.querySelector('.talk-mic button')?.textContent==='● Stop')return note('録音を準備しています。');
      if(clip){clips.set(s.step,clip);clip=null}
      clearMedia(true);
      if(s.step===2){
        const prev=r?.branches?.[index];
        s.branch=prev==null?Number(Math.random()<.5):1-prev;
      }
      s.step++;
    }
    if(action.startsWith('grade-')){
      const value=Number(action.at(-1));
      if(s.hint&&value===2)return;
      clearMedia();
      if(s.step===1){s.first=value;s.step=2;s.hint=false}
      else if(s.step===4){
        s.second=value;
        if(!s.extra){
          d.records[id]={...r,...schedule(r,s.first,value),blindDone:blind||!!r?.blindDone,
            branches:{...r?.branches,[index]:s.branch||0}};
          d.log.push({id,at:Date.now(),review:!!r,first:s.first,second:value,blind,
            ...(s.times?.[0]?{delayMs:s.times[0]}:{}),
            ...(s.times?.[2]?{secondMs:s.times[2]}:{}),
            ...(s.times?.[3]?{followMs:s.times[3]}:{})});
        }
        s.practice=index;
        const follow=document.querySelector('#retry-turn')?.value!=='2';
        const retry=s.first<value?a:b;
        const secondTurn=retry===b&&follow;
        s.retryLine=secondTurn?b.next:retry.line;
        s.retryAnswer=secondTurn?b.finish:retry.reply;
        s.before=secondTurn?b.line:retry.context;
        s.step=5;
      }
    }
    if(action==='finish'){
      if(s.guided){d.session=s.paused||null;save();return s.day&&s.day!==localDay()?navigate('home'):nextLesson()}
      if(Number(s.i)+1===s.ids.length){d.session=null;return move('home')}
      const i=Number(s.i)+1;d.session={ids:s.ids,i,step:0,blind:isTrial(d.records[s.ids[i]])};
    }
    move();
  }
  function setWeek(n){if(Number.isInteger(n)&&n>=1&&n<=7){data().weekly=n;save()}}
  function setTime(n){if([5,10,15,20].includes(n)){data().minutes=n;save()}}
  return {entry,guide,stats,click,setTime,setWeek,mount,setAudio:on=>{data().audioFirst=on;save()},road:(full,course)=>roadmap(data(),full,course),clearMedia,records:()=>data().log,render:()=>active()?.step===5?result():render()};
}
