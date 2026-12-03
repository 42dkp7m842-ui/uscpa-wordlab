(() => {
 const target=document.currentScript.dataset.target,key='language-review-hub-v1';
 const path=target==='cpa'?'./':'../',panel=document.createElement('details');
 panel.style.cssText='max-width:54rem;margin:12px auto;padding:12px 18px;overflow-wrap:anywhere';
 const title=document.createElement('summary'),body=document.createElement('div');
 panel.append(title,body);document.querySelector('header')?.after(panel);
 function draw(){
 let rows;try{rows=JSON.parse(localStorage.getItem(key)||'[]')}catch{return}
 const pending=rows.filter(x=>x.target===target&&!x.reviewed);
 title.textContent='復習ハブ　'+pending.length+'件';body.replaceChildren();
 for(const row of pending){const p=document.createElement('p'),b=document.createElement('button');p.textContent=row.sentence+' ／ '+row.note+' ';b.textContent='復習完了';b.onclick=()=>{
 const fresh=JSON.parse(localStorage.getItem(key)||'[]');const match=fresh.find(x=>x.id===row.id);if(match){match.reviewed=Date.now();localStorage.setItem(key,JSON.stringify(fresh));draw()}};p.append(b);body.append(p)}
 const a=document.createElement('a');a.href=path+'language-review.html';a.textContent='共通の復習ハブを開く';body.append(a);
 }
 window.addEventListener('pageshow',draw);window.addEventListener('storage',draw);draw();
})();
