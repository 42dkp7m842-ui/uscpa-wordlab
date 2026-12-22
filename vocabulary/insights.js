const LearningInsights = (() => {
  const labels = {recognition:'認識',listening:'音声理解',recall:'想起',use:'実務での運用'};
  function skill(mode, direction) {
    if (mode === 'listen' || direction === 'listen') return 'listening';
    if (mode === 'context' || mode === 'cloze' || mode === 'ja-en' || direction === 'ja-en') return 'recall';
    if (mode === 'en-ja' || mode === 'choice' || direction === 'en-ja') return 'recognition';
    return null;
  }
  function report(words, events, source, goal) {
    const ids = new Set(words.map(w=>w.id)), terms = new Set(words.map(w=>w.term.toLowerCase()));
    const latest = {recognition:new Map(),listening:new Map(),recall:new Map(),use:new Map()};
    const start = Date.now()-28*86400000, recent = [], days = new Set(), introduced = new Set();
    for (const e of events) {
      if (!ids.has(e.id)) continue;
      const s = skill(e.mode,e.direction), prior = s && latest[s].get(e.id);
      if (s && (!prior || e.at >= prior.at)) latest[s].set(e.id,e);
      if (e.at >= start) {
        days.add(new Date(e.at).toDateString());
        if(e.new === true) introduced.add(e.id);
        if(e.new === false) recent.push(e);
      }
    }
    try {
      const state = JSON.parse(localStorage.getItem('fluency-lab-v1') || '{}');
      for (const r of Object.values(state.review || {})) {
        const w=r.c?.word;
        if (!w || w.source!==source || !terms.has(w.term.toLowerCase()) || !['speaking','writing'].includes(r.c.m)) continue;
        const k=w.term.toLowerCase(), previous=latest.use.get(k);
        if (!previous || r.at >= previous.at) latest.use.set(k,{at:r.at,rating:r.streak>0?'good':'again'});
      }
    } catch {}
    const count = k=>[...latest[k].values()].filter(e=>e.rating==='good').length;
    const seconds=events.filter(e=>ids.has(e.id)&&e.at>=start).reduce((sum,e)=>sum+(e.seconds||0),0);
    const rate = recent.length ? Math.round(100*recent.filter(e=>e.rating==='good').length/recent.length)+'%' : '未測定';
    const studied=new Set(events.filter(e=>ids.has(e.id)).map(e=>e.id)).size;
    const dueDays = goal>0&&studied>=goal?0:goal>0&&days.size>=7&&introduced.size?Math.ceil((goal-studied)*28/introduced.size):null;
    return '<details class="els-report"><summary>技能別の語彙 · 運用 '+count('use')+'語 ／ 復習定着率 '+rate+'</summary><div>'+
      Object.entries(labels).map(([k,v])=>'<span>'+v+' <b>'+count(k)+'</b> 語</span>').join('')+
      '</div>'+(typeof LabPractice==='undefined'?'':LabPractice.report(events,ids))+'<p>各技能の直近自己判定が「覚えた」の語数。運用は FLUENCY LAB の登録語で発話・作文した記録から集計。定着率は直近28日の復習で「覚えた」と答えた割合（'+recent.length+'回答）。</p><p>直近28日のカード表示時間（今回の更新以降、非表示時間を除き、1区間最大90秒）：'+Math.round(seconds/60)+'分。</p><p>選択範囲の全語に一度取り組むまでの目安：'+(dueDays===null?'判定不能（新出記録と7日以上の活動日が必要）':'約'+dueDays+'日')+'。CEFR・TOEIC換算は語彙履歴のみでは判定不能。</p></details>';
  }
  return {report};
})();

const VocabularyPractice = (() => {
  let current = '', since = 0, elapsed = 0;
  function tick() {
    if (since) elapsed += Math.min(90000, performance.now()-since);
    since = document.hidden ? 0 : performance.now();
  }
  document.addEventListener('visibilitychange', tick);
  function observe(id) {
    if (id !== current) {
      current = id;
      elapsed = 0;
      since = id && !document.hidden ? performance.now() : 0;
    }
  }
  function duration(id) {
    if (!id || id !== current) return 0;
    tick();
    const seconds = Math.round(elapsed/1000);
    observe('');
    return seconds;
  }
  function diagnose(words) {
    const quiz=document.createElement('dialog');
    quiz.className='vocab-quiz';
    const title=document.createElement('h2'), status=document.createElement('p'), term=document.createElement('b');
    const actions=document.createElement('div'), close=document.createElement('button');
    close.textContent='閉じる';close.onclick=()=>quiz.close();
    title.textContent='語彙力チェック';quiz.append(title,status,term,actions,close);
    document.body.append(quiz);quiz.addEventListener('close',()=>quiz.remove(),{once:true});
    const pool=words.filter(w=>w.term&&w.ja), sample=[...pool];
    function shuffle(list) {
      for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
      return list;
    }
    const questions=shuffle(sample).slice(0,8), misses=[];let index=0;
    function step() {
      actions.replaceChildren();term.textContent='';
      if(index===questions.length) {
        status.textContent='見出し語と登録訳の一致　'+(index-misses.length)+' / '+index+'問';
        term.textContent=misses.length?'見直す語：'+misses.join('、'):'すべて正解';
        return;
      }
      const w=questions[index];term.textContent=w.term;status.textContent=(index+1)+' / '+questions.length+'　登録されている訳を選択';
      const choices=[w.ja];
      for(const alternative of shuffle([...pool])){
        if(!choices.includes(alternative.ja))choices.push(alternative.ja);
        if(choices.length===4)break;
      }
      for(const value of shuffle(choices)) {
        const button=document.createElement('button');button.textContent=value;
        button.onclick=()=>{
          if(value!==w.ja)misses.push(w.term);
          status.textContent=value===w.ja?'正解':'登録訳：'+w.ja;
          actions.replaceChildren();
          const next=document.createElement('button');next.textContent=index+1===questions.length?'結果を見る':'次の問題';
          next.onclick=()=>{index++;step()};actions.append(next);next.focus();
        };
        actions.append(button);
      }
    }
    step();quiz.showModal();
  }
  return {observe,duration,diagnose};
})();
