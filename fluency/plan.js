import {modes,scenarios} from './material.js';
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[‐‑–—]/g,'-').trim().replace(/\s+/g,' ');
export function linkedWords(saved,bank,core,dictionary,sentences){
  const store=saved&&Array.isArray(saved.words)?saved:{words:core};
  const active=bank.active(bank.hydrate(store)),seen=new Set(),rows=[];
  for(const w of active){
    const k=norm(w.term);
    if(!k||!w.ja||seen.has(k)||Object.hasOwn(store.duplicateArchive||{},w.id))continue;
    seen.add(k);
    const entry=dictionary.get(k),pair=sentences.get(k)||[];
    const [other,translation]=w.examples?.[0]?.split?.('\n')||[];
    const r=store.progress?.[w.id];
    rows.push({term:w.term,ja:w.ja,source:'USCPA',id:w.id,
      subject:w.subjects?.join?.(' / ')||w.subject||'FAR',
      studied:!!r,last:r?.last||'',at:r?.updated||0,flagged:!!w.flagged,
      example:w.example||other||entry?.example||pair[0]||'',
      translation:w.example?w.translation||'':other?translation||'':entry?.example?entry.translation||'':pair[1]||''});
  }
  return rows.sort((a,b)=>Number(b.studied)-Number(a.studied)||b.at-a.at);
}
export function cardWord(w){
  const {id,term,ja,subject,example,translation}=w;
  return {term,ja,source:'USCPA',example:example||'',translation:translation||'',...(id?{id}:{}),...(subject?{subject}:{})};
}
export function skillOf(m){
  return ({builder:'writing',immersion:'reading',pattern:'speaking',business:'speaking'})[m]||m;
}
// Respect each review date. Reserve time for a different skill and one opportunity
// to use a studied word. Do not re-ask a reading passage as a listening question.
export function buildSession({state,words,units,key,now=Date.now()}){
  const count=Math.max(3,Math.round(state.minutes/2)),cards=[],used=new Set(),texts=new Set(),terms=new Set();
  const indexes=units.flatMap((u,i)=>u[0]===state.level?[i]:[]);
  const lookup=new Map(words.map(w=>[norm(w.term),w])),practiced=new Set();
  const history=Object.values(state.review).filter(x=>x?.c&&modes[x.c.m]);
  const textKey=c=>c.word?'word/'+norm(c.word.term):c.m==='business'?'call/'+c.scene:
    (['listening','reading','immersion'].includes(c.m)?'passage/':'form/')+c.u;
  const add=c=>{
    if(!c||used.has(key(c))||texts.has(textKey(c))||cards.length>=count)return false;
    if(c.word)terms.add(norm(c.word.term));
    used.add(key(c));texts.add(textKey(c));cards.push(c);return true;
  };
  for(const h of history)if(h.c.word&&['speaking','writing'].includes(h.c.m))practiced.add(norm(h.c.word.term));
  const due=history.filter(h=>h.due<=now&&units[h.c.u]?.[0]===state.level)
    .sort((a,b)=>a.due-b.due||b.misses-a.misses);
  for(const h of due){
    if(cards.length>=Math.ceil(count/2))break;
    const c={...h.c};
    if(c.word){
      const updated=lookup.get(norm(c.word.term));if(!updated)continue;
      c.word=cardWord(updated);
    }
    add(c);
  }
  const recent=state.log.slice(-40);
  const selected=words.filter(w=>w.studied&&!practiced.has(norm(w.term))&&!terms.has(norm(w.term)));
  const rank=w=>w.last==='again'?0:w.last==='hard'?1:w.flagged?2:3;
  selected.sort((a,b)=>rank(a)-rank(b)||b.at-a.at);
  if(selected.length&&indexes.length&&terms.size===0){
    const m=state.log.filter(x=>x.wordPractice).length%2?'writing':'speaking';
    add({m,u:indexes[0],word:cardWord(selected[0])});
  }
  const records=state.measurements.filter(e=>e.level===state.level).slice(-3).flatMap(e=>e.results);
  const weakness=m=>{
    const group=records.filter(x=>x.m===skillOf(m));
    return group.length?1-group.reduce((n,x)=>n+x.score,0)/group.length:0;
  };
  const pool=[];
  for(const m of Object.keys(modes)){
    for(const u of indexes){
      const c={m,u,...(m==='writing'?{controlled:true}:{}),...(m==='business'?{scene:(state.log.filter(x=>x.m==='business').length+indexes.indexOf(u))%scenarios.length}:{})};
      if(state.review[key(c)])continue;
      const set=recent.filter(x=>x.m===m);
      const load=set.length?set.reduce((n,x)=>n+x.score,0)/set.length:0.5;
      pool.push({c,cost:load+.04*set.length-weakness(m)});
    }
  }
  // Avoid early repeats just to fill the requested number of minutes.
  while(cards.length<count&&pool.length){
    const cost=({c,cost})=>cost+cards.filter(x=>x.m===c.m).length*3+cards.filter(x=>modes[x.m][2]===modes[c.m][2]).length;
    pool.sort((a,b)=>cost(a)-cost(b));
    add(pool.shift().c);
  }
  for(const h of due){
    if(cards.length===count)break;
    if(!h.c.word)add({...h.c});
    else {const w=lookup.get(norm(h.c.word.term));if(w)add({...h.c,word:cardWord(w)})}
  }
  return cards;
}
