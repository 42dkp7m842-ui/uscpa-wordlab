(() => {
 const general=location.pathname.includes('/english-lab/');
 const key=general?DBKEY:STORAGE_KEY;
 const current=()=>general?data:db;
 const link=document.querySelector('#fluency-link');
 if(!link)return;
 const host=link.parentElement,panel=document.createElement('div');
 panel.style.cssText='padding:10px 12px;margin:8px auto 12px;max-width:940px;box-sizing:border-box;width:100%';
 host.insertAdjacentElement('afterend',panel);panel.append(link);
 link.style.cssText='display:flex;gap:12px;align-items:center;justify-content:space-between;min-height:70px;box-sizing:border-box;padding:12px 15px;border-radius:15px;background:#183d34;color:#f5faf7;text-decoration:none;font:600 14px/1.4 -apple-system,BlinkMacSystemFont,sans-serif;border:1px solid #477464;box-shadow:0 3px 10px #0001';
 link.innerHTML='<span style="min-width:0"><span style="display:block;font-size:10px;letter-spacing:.15em;color:#b9d7c9">FLUENCY LAB</span><span style="display:block;font-size:16px;margin:2px 0">英語力トレーニング</span><span id="fluency-summary" style="display:block;color:#d6e8df;font-size:12px;font-weight:400">今日の実力チェック · 8問</span></span><span style="flex:none;font-size:20px" aria-hidden="true">›</span>';
 function refreshFluency(){
  try{const f=JSON.parse(localStorage.getItem('fluency-lab-v1')||'{}'),r=(f.measurements||[]).slice().sort((a,b)=>b.at-a.at)[0];const line=link.querySelector('#fluency-summary');if(r&&r.results?.length){const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');const p=Math.round(100*r.results.reduce((s,x)=>s+x.score,0)/r.results.length);line.textContent=(r.day===today?'今日の測定完了':'最新の測定 '+r.day)+' · '+r.level+' · '+p+'%（'+r.results.length+'問）'}else line.textContent='実力チェック未測定 · 8問から始める'}catch{}
 }
 refreshFluency();window.addEventListener('pageshow',refreshFluency);window.addEventListener('storage',e=>{if(e.key==='fluency-lab-v1')refreshFluency()});
 link.addEventListener('click',()=>{try{
   const d=current();
   sessionStorage.setItem('fluency-seed-'+key,JSON.stringify([...d.words,...(d.phrases||[])].map(({term,ja,example,translation})=>({term,ja,example,translation}))));
 }catch{}});
 // Always perform the insertion in the destination's own initialized database.
 const transfer=JSON.parse(sessionStorage.getItem('fluency-transfer')||'null');
 if(transfer?.key===key&&location.hash==='#fluency-add'){
  sessionStorage.removeItem('fluency-transfer');history.replaceState(null,'',location.pathname+location.search);
  const norm=s=>String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
  const d=current(),exists=[...d.words,...(d.phrases||[])].some(w=>norm(w.term)===norm(transfer.term));
  let msg='この単語は登録済みです';
  if(!exists){
   const base={id:'custom-'+crypto.randomUUID(),term:transfer.term,ja:transfer.ja};
   d.words.push(general?{...base,stage:1,kind:'words',checked:true}:{...base,section:'追加した単語',category:'追加',subjects:[transfer.subject||'FAR'],note:'',example:'',translation:'',flagged:false});
   const result=save();
   if(general?result:hasStorage){msg='単語帳に追加しました';render()}else{d.words.pop();msg='保存できませんでした'}
  }
  link.insertAdjacentText('beforebegin',msg+'　');
 }
 if('serviceWorker' in navigator)navigator.serviceWorker.register(new URL('sw.js',document.currentScript.src)).catch(()=>{});
 window.addEventListener('pageshow',e=>{if(e.persisted&&localStorage.getItem(key)!==saved)location.reload()});
 let saved=localStorage.getItem(key);
 window.addEventListener('pagehide',()=>{saved=localStorage.getItem(key)});
})();
