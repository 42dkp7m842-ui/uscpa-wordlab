import {presets,nextLine,cleanScene,coachTip} from './conversation.js';
import {hasModel,modelLine,localSpeech,createDictation} from './speaking-tools.js';
import {localDay} from './measurement.js';
import {schedule} from './roadmap.js';
import {topics} from './scenes.js';
import {picture,settings} from './illustrations.js';

export function createLive({backToCourse,state,save,esc,note,navigate,word}){
  const speech=createDictation();
  let room=null,form=null,controller=null,pending=false;
  const data=()=>state.roleplay??={cards:[],history:{}};
  const deck=()=>[...data().cards,...presets];
  const find=id=>deck().find(x=>x.id===id);
  const due=()=>deck().filter(x=>data().history[x.id]?.due<=localDay()).sort((a,b)=>data().history[a.id].due.localeCompare(data().history[b.id].due));
  const button=(action,title,value='',main=false)=>'<button type="button" class="'+(main?'primary':'')+'" data-live="'+action+'" data-value="'+esc(value)+'">'+esc(title)+'</button>';
  const home=()=>button('home','今日に戻る');
  function entry(){
    const n=due().length;
    return '<section class="room-link">'+picture(n?due()[0].shot:12,true)+'<div><h2>自分の場面で話す</h2><small>返答に応じて変わる3往復'+(n?' · 復習 '+n+' 件':'')+'</small></div>'+button('list','開く →')+'</section>';
  }
  function cleanup(){
    speech.stop();controller?.abort();controller=null;pending=false;
    window.speechSynthesis?.cancel();
  }
  function leave(){cleanup();room=null;form=null}
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)speech.stop()});
  function show(){
    cleanup();navigate('live');
  }
  function listing(){
    const d=data(),rows=deck(),now=localDay(),dueNow=due();
    const next=dueNow[0]||rows.find(c=>!d.history[c.id])||[...rows].sort((a,b)=>d.history[a.id].due.localeCompare(d.history[b.id].due))[0];
    return '<section class="live"><div class="talk-top"><h2>自分の場面で話す</h2>'+home()+'</div>'+
      '<p>英語で声に出し、言ったことを入力。相手と3往復したら、同じ場面でもう一度試せます。</p>'+
      '<div class="live-recommend">'+picture(next.shot,true)+'<div><small>'+(dueNow.length?'復習 '+dueNow.length+' 件':'おすすめの場面')+'</small><b>'+esc(next.title)+'</b></div></div>'+
      button('start','この場面で話す →',next.id,true)+button('add','＋ 自分の場面を作る')+
      '<p class="minor">入力した返答は保存しません。通常はキーワードに応じた分岐で、対応環境では端末内AIも選べます。</p></section>'+
      '<section class="live"><h2>場面を選ぶ</h2>'+rows.map(c=>{
        const r=d.history[c.id],own=d.cards.includes(c);
        return '<div class="live-card"><button type="button" data-live="start" data-value="'+esc(c.id)+'">'+picture(c.shot,true)+'<span><b>'+esc(c.title)+'</b><small>'+esc(c.place)+'</small>'+
          (r?'<small>'+(r.due<=now?'復習できます':'次回 '+esc(r.due))+'</small>':'')+'</span></button>'+
          button(own?'edit':'copy',own?'編集':'アレンジ',c.id)+'</div>';
      }).join('')+'</section>';
  }
  function editor(){
    const c=form;
    const field=(name,label,max,placeholder='')=>'<label>'+label+'<textarea name="'+name+'" lang="en" maxlength="'+max+'" rows="'+(max>100?2:1)+'" placeholder="'+esc(placeholder)+'">'+esc(c[name]||'')+'</textarea></label>';
    return '<section class="live"><div class="talk-top"><h2>自分の場面を作る</h2>'+button('list','一覧')+'</div><p class="minor">保存した教材は既存の同期・バックアップ対象です。氏名・顧客情報・社内の数字は架空の内容に置き換えてください。</p>'+
      '<form id="scene-input">'+field('title','場面名',50,'Dinner plans')+field('place','場所と相手',80,'After work · Friend')+
      field('context','何を伝えたい？',280,'You need to study tonight. Suggest another day.')+field('line','相手の一言',200,'Want to grab dinner?')+
      '<details><summary>返答例と追加の質問を設定（任意）</summary><small>追加の質問は、キーワードから次の一言を選べないときに使います。</small>'+field('model','返答例',280)+field('q1','2つ目の問い',200)+field('q2','3つ目の問い',200)+'</details>'+
      '<details><summary>場面の絵を変更</summary><div class="pic-choice">'+Array.from({length:24},(_,i)=>'<label><input type="radio" name="shot" value="'+i+'" '+(i===c.shot?'checked':'')+' aria-label="イラスト '+(i+1)+'">'+picture(i,true)+'</label>').join('')+'</div></details>'+
      button('save',c.id?'変更を保存':'保存して練習 →','',true)+(c.id?button('remove','この教材を削除',c.id):'')+'</form></section>';
  }
  function practice(){
    const {scene,questions,answers,done,aiUsed}=room,n=answers.length;
    const last=questions.at(-1),reviewed=data().history[scene.id];
    const exchange=answers.map((a,i)=>'<div class="live-pair"><span>'+esc(questions[i])+'</span><p>'+esc(a)+'</p></div>').join('');
    const ready='<div class="talk-top"><small>'+esc(scene.place)+'</small>'+button(room.course?'return':'list','Exit')+'</div>';
    if(done){
      const prompt='Act as my conversation partner. My English level is '+state.level+'. Use short spoken American English. Role: '+scene.place+'. Situation: '+scene.context+' Start by saying “'+scene.line+'” and wait. Reply to what I actually say, one turn at a time. After three turns, tell me one thing I did well and one way to sound more natural. Let me retry with one changed detail. Use plain English.';
      return '<section class="live talk" lang="en">'+ready+'<h2>Try it one more time</h2>'+exchange+
        '<div class="talk-meaning"><small>'+(room.advice?'On-device AI · suggestion':'Practice tip')+'</small><p>'+esc(room.advice||coachTip(answers,scene))+'</p></div>'+
        (scene.model?'<details><summary>One way to start</summary><p class="talk-en">'+esc(scene.model)+'</p>'+button('listen','Listen','model')+'</details>':'')+
        '<p>Did you get your point across? Did your tone fit?</p>'+
        (room.course?button('return','Back to practice →','',true):room.rated||reviewed?.day===localDay()||reviewed?.due>localDay()?'<p class="live-grade">Next review · '+esc(reviewed?.due)+'</p>':
          '<div class="talk-grade">'+button('rate','Not yet','0')+button('rate','With help','1')+button('rate','On my own','2',true)+'</div>')+
        button('start','Try again',scene.id)+(room.course?'':button('list','Other scenes'))+
        '<details><summary>Practice with ChatGPT</summary><p>Use fictional details. Copy the prompt and paste it into ChatGPT.</p><textarea id="live-prompt" readonly aria-label="Role play prompt">'+esc(prompt)+'</textarea>'+button('prompt','Copy prompt')+' <a rel="noopener" href="https://chatgpt.com/" target="_blank">Open ChatGPT ↗</a></details></section>';
    }
    return '<section class="live talk" lang="en">'+ready+
      '<progress max="3" value="'+n+'" aria-label="Replies completed"></progress>'+
      (n?'<details><summary>Earlier turns</summary>'+exchange+'</details>':picture(scene.shot))+
      '<h3>'+esc(scene.context)+'</h3><div class="talk-cue"><small>Turn '+(n+1)+' / 3</small><p class="talk-en">'+esc(last)+'</p>'+button('listen','Listen')+'</div>'+
      '<label>Say it, then enter what you said.<textarea lang="en" id="live-words" rows="2" maxlength="360" autocomplete="off" placeholder="Type or use keyboard dictation…"></textarea></label>'+
      (localSpeech()?button('dictate','Use mic'):'')+
      '<div role="status" id="live-status"></div>'+
      button('respond',n===2?'Review conversation':'Reply →','',true)+
      '<div class="live-engine"><small>'+(aiUsed?'On-device AI · may make mistakes':room.course?'Guided conversation':'Keyword-based conversation')+'</small>'+
      '<label hidden id="ai-choice"><input type="checkbox" id="live-ai" '+(room.ai?'checked':'')+'> Use on-device AI</label></div>'+
      '<small lang="ja">キーボードの音声入力は端末の設定に従います。架空の内容で練習してください。</small></section>';
  }
  function render(){return form?editor():room?practice():listing()}
  function mount(){
    const opt=document.querySelector('#ai-choice');
    if(opt)hasModel().then(ok=>{if(ok&&opt.isConnected)opt.hidden=false});
    document.querySelector('#scene-input')?.addEventListener('submit',e=>e.preventDefault());
  }
  function write(next){
    const prev=data();state.roleplay=next;
    if(save())return true;
    state.roleplay=prev;return false;
  }
  async function respond(el){
    if(!room||room.done||pending)return;
    const field=document.querySelector('#live-words'),status=document.querySelector('#live-status');
    speech.stop();window.speechSynthesis?.cancel();
    const words=field.value.trim();
    if(!/[a-z]/i.test(words)){field.focus();status.textContent='Try a few words in English.';return}
    const r=room,answers=[...r.answers,words],last=answers.length===3;
    const turns=answers.map((me,i)=>({partner:r.questions[i],learner:me}));
    r.ai=!!document.querySelector('#live-ai')?.checked;
    let line='';
    if(r.ai){
      const ctrl=controller=new AbortController();pending=true;
      el.disabled=field.disabled=true;status.textContent='Thinking…';
      let timer;
      try{
        line=await Promise.race([modelLine(r.scene,turns,ctrl.signal,last),new Promise(resolve=>{timer=setTimeout(()=>resolve(''),12000)})]);
      }finally{clearTimeout(timer);ctrl.abort()}
      if(!el.isConnected||controller!==ctrl||room!==r)return;
      pending=false;
      if(!line){r.ai=false;note('端末内AIを利用できないため、通常の練習に戻りました。')}
    }
    r.answers=answers;r.aiUsed=!!line;
    if(last){r.done=true;r.advice=line}
    else r.questions.push(line||(r.course?(answers.length===1?r.scene.q1:r.scene.q2):nextLine(r.scene,answers,r.questions)));
    show();
  }
  async function click(el){
    const action=el.dataset.live,v=el.dataset.value,d=data();
    if(!el.isConnected||pending&&!['list','return'].includes(action))return;
    try{
      if(action==='return'&&room?.course){leave();backToCourse();return}
      if(action==='home'){leave();navigate('home');return}
      if(action==='list'){leave();show();return}
      if(action==='start'){
        if(room?.course){fromCourse(room.scene,room.ai);return}
        const scene=find(v);if(!scene)return;
        form=null;room={scene,answers:[],questions:[scene.line],done:false,ai:!!room?.ai};
      }else if(action==='add'||action==='edit'||action==='copy'){
        form=action==='add'?{shot:0}:{...find(v)};
        if(action==='copy')delete form.id;
        room=null;
      }else if(action==='adapt'){
        const t=topics.find(t=>t.id===v);if(!t)return;
        const i=state.conversation?.session?.practice||0,c=t.scenes[i];
        form={title:t.name,context:c.context,place:c.place,line:c.line,model:c.reply,q1:c.next,shot:settings[v][i][0]};room=null;
      }else if(action==='word'){
        const w=word();if(!w?.term)return;
        form={title:w.term.slice(0,50),context:'Explain “'+w.term+'” in everyday English. Give one example.',place:'At work · New teammate',line:'What does “'+w.term+'” mean here?',model:w.example||'',q1:'Could you give me a simple example?',q2:'Why does that matter here?',shot:12};room=null;
      }else if(action==='save'){
        const raw=Object.fromEntries(new FormData(document.querySelector('#scene-input')));
        const clean=cleanScene({...raw,shot:Number(raw.shot)});
        const id=form.id||'own-'+crypto.randomUUID();
        const card={...clean,id};
        if(!write({...d,cards:form.id?d.cards.map(c=>c.id===id?card:c):[card,...d.cards]}))return;
        if(!form.id)room={scene:card,answers:[],questions:[card.line],done:false};
        form=null;
      }else if(action==='remove'){
        if(!form?.id||form.id!==v||!confirm('この自作教材と、この教材だけの復習記録を削除しますか？'))return;
        const history={...d.history};delete history[v];
        if(!write({cards:d.cards.filter(c=>c.id!==v),history}))return;
        form=null;
      }else if(action==='respond')return await respond(el);
      else if(action==='dictate'){
        if(pending)return;
        return await speech.start(el,document.querySelector('#live-words'),document.querySelector('#live-status'),()=>{document.querySelector('#live-status').textContent='Check the words before you reply.'});
      }else if(action==='listen'){
        if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return note('英語音声を再生できません。');
        speech.stop();speechSynthesis.cancel();
        const u=new SpeechSynthesisUtterance(v==='model'?room.scene.model:room.questions.at(-1));
        u.lang='en-US';u.rate=.96;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))note('端末の英語音声を確認してください。')};
        speechSynthesis.speak(u);return;
      }else if(action==='rate'){
        if(!room?.done||room.rated||!['0','1','2'].includes(v))return;
        const {id}=room.scene,day=localDay(),old=d.history[id];
        if(old?.day===day||old?.due>day)return;
        const history={...d.history,[id]:{...schedule(old,+v,+v,day),day}};
        if(!write({...d,history}))return;
        room.rated=true;note('今日の評価を記録しました。再挑戦は何度でもできます。');
      }else if(action==='prompt'){
        const area=document.querySelector('#live-prompt');
        try{await navigator.clipboard.writeText(area.value);note('指示文をコピーしました')}
        catch{area.select();note('選択した指示文をコピーしてください')}return;
      }else return;
      show();
    }catch(error){note(error.message)}
  }
  function fromCourse(scene,ai=false){
    form=null;room={course:true,scene,answers:[],questions:[scene.line],ai};show();
  }
  return {entry,render,click,mount,leave,fromCourse};
}
