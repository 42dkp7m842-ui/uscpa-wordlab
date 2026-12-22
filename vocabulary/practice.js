/* Vocabulary practice in the unified word lab. FSRS still decides when a word is due.
   Only the prompt changes, and the actual prompt is logged. */
const LabPractice = (() => {
  const names={'en-ja':'意味を思い出す', 'ja-en':'英語を思い出す', context:'例文から思い出す', listen:'音声から思い出す'};
  function choose(progress, last, cloze, canListen){
    const rating=progress?.last||progress?.lastRating;
    if(!progress||!rating||rating==='again')return 'en-ja';
    if(last==='cloze')last='context';
    const production=cloze?'context':'ja-en';
    if(rating==='hard'){
      if(last==='listen'&&canListen)return 'listen';
      if(last==='context'||last==='ja-en')return production;
      return 'en-ja';
    }
    if(last==='listen')return 'en-ja';
    if(last==='context'||last==='ja-en')return canListen?'listen':'en-ja';
    return production;
  }
  function auto(p, last, hasContext){
    return choose(p,last,hasContext,!!(window.speechSynthesis&&window.SpeechSynthesisUtterance));
  }
  function cap(minutes){return Math.max(1,Math.floor((Number(minutes)||20)*60/25))}
  // Count one first review of the day per ID only when a previous dated
  // answer is available at least 24 h earlier. Do not count same-day retries.
  function delayed(events,ids,now=Date.now()){
    const day=86400000,last=new Map(),seen=new Set(),byMode={};
    let n=0,ok=0;
    const sorted=events.filter(e=>ids.has(e.id)&&Number.isFinite(e.at)&&e.at<=now).sort((a,b)=>a.at-b.at);
    for(const e of sorted){
      const prior=last.get(e.id);last.set(e.id,e.at);
      if(!prior||e.at-prior<day||now-e.at>28*day||e.new===true||!['again','hard','good'].includes(e.rating))continue;
      const key=e.id+'|'+new Date(e.at).toDateString();
      if(seen.has(key))continue;
      seen.add(key);
      const kind=e.mode==='cloze'?'context':e.direction||e.mode;
      const mode=Object.hasOwn(names,kind)?kind:'other';
      const row=byMode[mode]??={n:0,ok:0};
      n++;row.n++;if(e.rating==='good'){ok++;row.ok++}
    }
    return {n,ok,byMode};
  }
  function report(events,ids){
    const {n,ok,byMode}=delayed(events,ids);
    const format=({ok,n})=>n?ok+' / '+n+'（'+Math.round(100*ok/n)+'%）':'記録待ち';
    return '<div class="lab-delayed"><b>24時間以上あけた復習　'+format({n,ok})+'</b>'+
      Object.entries(byMode).map(([mode,row])=>'<div>'+(names[mode]||'その他')+'　'+format(row)+'</div>').join('')+
      '<p>直近28日間、前回の記録から24時間以上たった回答のうち「覚えた」と判定した回数。直後のやり直しは除きます。</p></div>';
  }
  function transfer(w,source,note){
    if(!w?.term)return;
    const clean=x=>typeof x==='string'?x.slice(0,3000):'';
    const word={term:clean(w.term),ja:clean(w.ja),example:clean(w.example),translation:clean(w.translation),source};
    try{
      sessionStorage.setItem('fluency-use-once',JSON.stringify(word));
      location.assign('./fluency/#use-word');
    }catch{note('この端末で単語を渡せません。ブラウザの保存設定を確認してください。')}
  }
  return {auto,cap,choose,delayed,report,transfer,names};
})();
