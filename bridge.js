(() => {
 const SUN="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>",MOON="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z\"/></svg>";
function paintThemeButton(button,dark){if(!button)return;button.innerHTML=dark?SUN:MOON;button.setAttribute('aria-label',dark?'ライトモードに切り替える':'ダークモードに切り替える');button.title=button.getAttribute('aria-label')}
 if(location.pathname.includes('/english-lab/'))return;
 const key=STORAGE_KEY;
 {
  const themeCSS=document.createElement('style');themeCSS.id='cpa-dark-theme';themeCSS.textContent="\nhtml[data-cpa-theme=dark]{color-scheme:dark;--ink:#EEF2F7;--muted:#B6C4D3;--blue:#A7C9EE;--blue-dark:#87ACD8;--teal:#A5DBBB;--bg:#131B25;--surface:#1D2937;--border:#405167;--soft:#26384B;--warning:#F3C58B;--red:#F0A7AC;--shadow:none}\nhtml[data-cpa-theme=dark] body{background:var(--bg);color:var(--ink)}\nhtml[data-cpa-theme=dark] :is(.tabs,.stat,.field,.face,.word-row,.ai-step,.ai-preview-row,.ai-import-actions,.subject-pill,.subject-progress,.audio-speed select,.compact-zone .flipcard .back,.study-example,.study-word-details){background:var(--surface);border-color:var(--border);color:var(--ink);box-shadow:none}\nhtml[data-cpa-theme=dark] :is(.face.back,.ai-hero,.learned-home,.resume-study-bar,.explainer,.note-block,.diff-field,.vocab-example,.study-counts span,.study-pos,.fsrs-pending,.fsrs-risk,.detail .ex,.chip,.tag,.btn.secondary,.btn.outline,.audio-btn){background:var(--soft);border-color:var(--border);color:var(--ink)}\nhtml[data-cpa-theme=dark] :is(.tab,.field-label,.learnbar,.face .overline,.face .hint,.face .note,.face .example,.face .example em,.mini,.empty,.word-row .word-ja,.detail,.detail .ex small,.countline,.barrow span,.foot,.ai-step,.ai-row-fields label,.ai-summary,.subject-pill em,.subject-checks label,.subject-progress small,.audio-speed,.audio-hint,.learned-home-value small,.learned-home p,.resume-study-bar small,.vocab-label,.vocab-example-ja,.compact-study summary small,.study-example details,.study-example details p){color:var(--muted)}\nhtml[data-cpa-theme=dark] :is(.face .answer,.compact-zone .flipcard .face .answer,.compact-zone .flipcard .term,.learned-home-value,.learned-home-label,.subject-progress b,.ai-step b,.ai-tools a,.audio-btn,.subject-label,.resume-study-bar strong,.resume-study-term,.study-example mark,.chip.selected,.btn.outline){color:var(--blue)}\nhtml[data-cpa-theme=dark] :is(.empty h3,.word-row .word-en,.subject-pill b,.vocab-detail-row,.vocab-example,.vocab-example-en,.study-counts b,.compact-study summary,.study-position b,.study-secondary,.study-example p,.study-word-details summary){color:var(--ink)}\nhtml[data-cpa-theme=dark] :is(.tab.active,.chip.selected,.subject-label,.study-example mark){background:#304761;color:#C5DDF7;border-color:#8293A6}\nhtml[data-cpa-theme=dark] :is(.meter,.barrow .track,.subject-progress .track){background:#405167}\nhtml[data-cpa-theme=dark] :is(.meter>div,.barrow .fill,.subject-progress .fill){background:#A7C9EE}\nhtml[data-cpa-theme=dark] :is(.btn.primary,.resume-study-bar button){background:#A7C9EE;color:#172A40}\nhtml[data-cpa-theme=dark] .btn.primary:active{background:#87ACD8;color:#172A40}\nhtml[data-cpa-theme=dark] #subjectbar .subject-pill{background:#1D2937;border-color:#405167;color:#EEF2F7;box-shadow:none}\nhtml[data-cpa-theme=dark] #subjectbar .subject-pill > b{color:#EEF2F7;-webkit-text-fill-color:currentColor}\nhtml[data-cpa-theme=dark] #subjectbar .subject-pill > :is(span,em){color:#B6C4D3;-webkit-text-fill-color:currentColor}\nhtml[data-cpa-theme=dark] #subjectbar .subject-pill[aria-pressed=true]{background:#A7C9EE;border-color:#D3E6FA;color:#172A40;box-shadow:inset 0 0 0 1px #D3E6FA}\nhtml[data-cpa-theme=dark] #subjectbar .subject-pill[aria-pressed=true] > :is(b,span,em){color:#172A40;-webkit-text-fill-color:currentColor}\nhtml[data-cpa-theme=dark] :is(.rating .good,.btn.success,.alert,.ai-count.eligible,.audio-btn.example-audio){background:#223D32;color:#A5DBBB;border-color:#638D77}\nhtml[data-cpa-theme=dark] :is(.rating .hard,.tag.weak,.ai-count.dupe){background:#3C3025;color:#F3C58B;border-color:#A28765}\nhtml[data-cpa-theme=dark] :is(.rating .again,.btn.danger,.alert.error){background:#442B35;color:#FFD1D4;border-color:#A87880}\nhtml[data-cpa-theme=dark] .ai-count{background:var(--soft);color:var(--ink)}\nhtml[data-cpa-theme=dark] .ai-count.eligible{background:#223D32;color:#A5DBBB}\nhtml[data-cpa-theme=dark] .ai-count.dupe{background:#3C3025;color:#F3C58B}\nhtml[data-cpa-theme=dark] .mini.star{color:#F3C58B}\nhtml[data-cpa-theme=dark] :is(.detail,.vocab-detail-row,.progress-entry){border-color:var(--border)}\nhtml[data-cpa-theme=dark] .mobile-bottom{background:#1D2937F5;border-color:var(--border)}\nhtml[data-cpa-theme=dark] .lab-switch-label{color:var(--muted)}\nhtml[data-cpa-theme=dark] .field::placeholder{color:#A3B2C3}\nhtml[data-cpa-theme=dark] .field:focus{outline-color:#A7C9EE;border-color:#A7C9EE}\nhtml[data-cpa-theme=dark] .flipcard .face{box-shadow:none}\nhtml[data-cpa-theme=dark] .ai-hero [style*=\"color:\"],html[data-cpa-theme=dark] .layout [style*=\"color:#8190a3\"],html[data-cpa-theme=dark] .layout [style*=\"color:#7d8aa0\"],html[data-cpa-theme=dark] .layout [style*=\"color:#657996\"],html[data-cpa-theme=dark] .layout [style*=\"color:#526681\"],html[data-cpa-theme=dark] .layout [style*=\"color:#91a1b6\"]{color:var(--muted)!important}\nhtml[data-cpa-theme=dark] .layout [style*=\"border-top:1px solid #e3eaf4\"]{border-color:var(--border)!important}\n.cpa-theme-toggle{display:grid;place-items:center;width:44px;height:44px;flex:none;padding:10px;border:1px solid #8196AF;border-radius:12px;background:#1D304E;color:#F5F7FA;cursor:pointer}\n.cpa-theme-toggle svg{width:21px;height:21px}\n.brandrow .brand{flex:1;min-width:0}\n@media(max-width:370px){.brandrow{gap:5px;flex-wrap:wrap}.brandrow .brand{font-size:11px}.brandrow .pill{font-size:9px;padding:4px 6px}}\n";document.head.append(themeCSS);
  const toggle=document.createElement('button');toggle.type='button';toggle.className='cpa-theme-toggle';
  const themeKey='uscpa-wordlab-display-theme-v1';
  function decodeTheme(raw){if(raw==='light'||raw==='dark')return raw;try{const v=JSON.parse(raw);return v==='light'||v==='dark'?v:null}catch{return null}}
  let pref='light';try{pref=decodeTheme(localStorage.getItem(themeKey))||pref}catch{}
  function applyCpa(){document.documentElement.dataset.cpaTheme=pref;paintThemeButton(toggle,pref==='dark');document.querySelector('meta[name="theme-color"]')?.setAttribute('content',pref==='dark'?'#131B25':'#102246')}
  toggle.addEventListener('click',()=>{pref=pref==='dark'?'light':'dark';try{localStorage.setItem(themeKey,JSON.stringify(pref))}catch{}applyCpa()});
  document.querySelector('.headin .brandrow')?.append(toggle);
  window.addEventListener('storage',e=>{if(e.key===themeKey&&decodeTheme(e.newValue)){pref=decodeTheme(e.newValue);applyCpa()}});
  window.addEventListener('pageshow',()=>{try{const v=decodeTheme(localStorage.getItem(themeKey));if(v)pref=v}catch{}applyCpa()});applyCpa();
 }
 function refreshFluency(){
  const summary=document.querySelector('#fluency-summary');
  if(!summary)return;
  try{
   const f=JSON.parse(localStorage.getItem('fluency-lab-v1')||'{}');
   const d=new Date(),day=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
   const due=Object.values(f.conversation?.records||{}).filter(r=>r.due<=day).length;
   summary.textContent=f.conversation?.session?'今日の英会話を再開':due?'英会話の復習 '+due+' 件':'会話・文法・読解の練習';
  }catch{}
 }
 refreshFluency();window.addEventListener('pageshow',refreshFluency);window.addEventListener('storage',e=>{if(e.key==='fluency-lab-v1')refreshFluency()});
 // Open the existing card when a term is already in the integrated catalogue.
 let transfer;
 try{transfer=JSON.parse(sessionStorage.getItem('fluency-transfer')||'null')}catch{}
 if(transfer?.key===key&&location.hash==='#fluency-add'&&SUBJECTS.includes(transfer.subject)&&typeof transfer.term==='string'&&typeof transfer.ja==='string'){
  sessionStorage.removeItem('fluency-transfer');history.replaceState(null,'',location.pathname+location.search);
  const term=transfer.term.trim(),ja=transfer.ja.trim();
  if(term&&ja&&term.length<=160&&ja.length<=300){
   const existing=db.words.find(w=>wordlabDuplicateKey(w.term)===wordlabDuplicateKey(term));
   if(!existing){
    const row={id:'custom-'+crypto.randomUUID(),term,ja,section:'追加した単語',category:'追加',subjects:[transfer.subject],note:'',example:'',translation:'',flagged:false};
    if(transfer.subject==='TOEIC'&&TOEIC_LEVELS.includes(transfer.level))row.sources=[toeicSource(transfer.level)];
    db.words.push(row);save();
    if(!hasStorage){db.words.pop();toast('保存できませんでした',true)}
   }
   if(existing||hasStorage){
    switchStudyContext('ALL','priority');tab='library';search=term;filter='all';render(false);
    toast(existing?'登録済みのカードを表示しました':'単語帳に追加しました');
   }
  }
 }
 if('serviceWorker' in navigator)navigator.serviceWorker.register(new URL('sw.js',document.currentScript.src)).catch(()=>{});
 window.addEventListener('pageshow',e=>{if(e.persisted&&localStorage.getItem(key)!==saved)location.reload()});
 let saved=localStorage.getItem(key);
 window.addEventListener('pagehide',()=>{saved=localStorage.getItem(key)});
})();
