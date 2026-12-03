(async()=>{
 const cpa=read('uscpa-wordlab-v1'), english=read('english-lab-2026-11-v1'), fluency=read('fluency-lab-v1');
 $('reason').addEventListener('change',()=>{
 const text=$('sentence').value.toLowerCase();
 $('destination').value=$('reason').value==='単語'?((cpa?.words||[]).some(w=>w.term&&text.includes(w.term.toLowerCase()))?'cpa':'english'):'fluency';
 });
 const byTerm=new Map(),lines=[];
 for(const [name,data,path] of [['USCPA',cpa,'./'],['ENGLISH',english,'./english-lab/']]){
 if(!data){lines.push(name+'　未取得');continue}
 let due=0,weak=0;
 for(const word of [...(data.words||[]),...(data.phrases||[])]){
 const term=word.term?.normalize('NFKC').toLowerCase().trim();if(!term)continue;
 const rec=(data.progress||data.review||{})[word.id],when=rec?.dueAt??rec?.due;
 if(when!=null&&(typeof when==='number'?when<=Date.now():String(when)<=today))due++;
 const rating=rec?.lastRating??rec?.last;
 const isWeak=['again','hard'].includes(rating)||word.flagged&&rating!=='good';if(isWeak)weak++;
 if(!byTerm.has(term))byTerm.set(term,[]);byTerm.get(term).push({name,path,word,isWeak});
 }
 lines.push(name+'　期限到来 '+due+'件 ／ 苦手 '+weak+'件');
 }
 lines.push(fluency?'FLUENCY　期限到来 '+Object.values(fluency.review||{}).filter(r=>Number.isFinite(r.due)&&r.due<=Date.now()).length+'件 ／ 練習記録 '+(fluency.log||[]).length+'件':'FLUENCY　未取得');
 const entries=[...byTerm.entries()],dupes=entries.filter(([,list])=>list.length>1);
 put('workload',lines.concat('同じ見出し語 '+dupes.length+'組（各教材の意味と履歴を保持）').join('\n'));
 for(const [term,group] of entries.filter(([,g])=>g.length>1||g.some(w=>w.isWeak)).slice(0,100)){
 const row=document.createElement('p');row.textContent=term+'　';for(const x of group){const a=document.createElement('a');a.href=x.path+'#term='+encodeURIComponent(x.word.term);a.textContent=x.name+'　';row.append(a)}$('matches').append(row)}
 const {units}=await import('./fluency/material.js');
 const all=units.concat(fluency?.added||[]),weak=Object.values(fluency?.review||{}).filter(r=>r.c?.m==='grammar'&&r.misses>0&&!r.streak);
 put('grammar',fluency?(weak.map(r=>all[r.c.u]?.[1]||'登録文法').join('、')||'苦手記録なし'):'未取得');
})();

{
 const b=document.createElement('button');b.textContent='LIFE OS用の集計JSONを保存';document.body.append(b);
 b.onclick=()=>{const summary={format:'life-os-summary-v1',app:'英語3アプリ',date:today,lines:[$('workload').textContent,$('grammar').textContent.slice(0,240)].flatMap(x=>x.split('\n'))};
 const u=URL.createObjectURL(new Blob([JSON.stringify(summary)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='life-os-summary-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
}
