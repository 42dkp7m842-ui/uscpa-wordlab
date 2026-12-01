(() => {
 const general=location.pathname.includes('/english-lab/');
 const key=general?DBKEY:STORAGE_KEY;
 const current=()=>general?data:db;
 const link=document.querySelector('#fluency-link');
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
