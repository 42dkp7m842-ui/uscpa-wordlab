(() => {
 const SUN="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>",MOON="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z\"/></svg>";
function paintThemeButton(button,dark){if(!button)return;button.innerHTML=dark?SUN:MOON;button.setAttribute('aria-label',dark?'ライトモードに切り替える':'ダークモードに切り替える');button.title=button.getAttribute('aria-label')}
 const general=location.pathname.includes('/english-lab/');
 const key=general?DBKEY:STORAGE_KEY;
 const current=()=>general?data:db;
 const link=document.querySelector('#fluency-link');
 if(!link)return;

 const host=link.parentElement,other=host.querySelector('a:not(#fluency-link)');
 if(!other)return;
 const panel=document.createElement('section');
 panel.className='lab-switchboard';panel.setAttribute('aria-label','学習Labの切り替え');
 const label=document.createElement('div');label.className='lab-switch-label';label.textContent='YOUR LEARNING LABS';
 const grid=document.createElement('div');grid.className='lab-switch-grid';
 panel.append(label,grid);host.replaceWith(panel);grid.append(other,link);
 other.className='lab-switch-card '+(general?'lab-cpa':'lab-english');other.removeAttribute('style');
 link.className='lab-switch-card lab-fluency';link.removeAttribute('style');
 function card(el,kicker,title,desc,monogram,summary=false){
  el.replaceChildren();
  const mark=document.createElement('span');mark.className='lab-monogram';mark.setAttribute('aria-hidden','true');mark.textContent=monogram;
  const body=document.createElement('span');body.className='lab-switch-copy';
  const small=document.createElement('span');small.className='lab-kicker';small.textContent=kicker;
  const main=document.createElement('strong');main.textContent=title;
  const sub=document.createElement('span');sub.className='lab-description';sub.textContent=desc;if(summary)sub.id='fluency-summary';
  const arrow=document.createElement('span');arrow.className='lab-chevron';arrow.setAttribute('aria-hidden','true');arrow.textContent='›';
  body.append(small,main,sub);el.append(mark,body,arrow);
 }
 if(general)card(other,'USCPA WORD LAB','USCPA単語帳','FAR・REG・AUD・TCP','U');
 else card(other,'ENGLISH LAB','英語・TOEIC単語帳','一般英語・ビジネス語彙','E');
 card(link,'FLUENCY LAB','英語力トレーニング','今日の実力チェック · 8問','F/L',true);
 const css=document.createElement('style');css.id='lab-switch-style';
 css.textContent=`
.lab-switchboard{box-sizing:border-box;width:100%;max-width:940px;margin:14px auto 18px;padding:0 16px;font-family:system-ui,-apple-system,BlinkMacSystemFont,sans-serif}.shell>.lab-switchboard{padding:0;margin:4px 0 18px}.lab-switch-label{font-size:10px;letter-spacing:.15em;font-weight:750;color:#526681;margin:0 0 8px 2px}.shell>.lab-switchboard .lab-switch-label{color:#B6C4D3}.lab-switch-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.lab-switch-card{display:flex!important;align-items:center;gap:10px;padding:13px 14px!important;box-sizing:border-box;min-height:78px;color:#F5F7FA!important;text-decoration:none!important;border:1px solid #738BA4;border-radius:13px;min-width:0;line-height:1.35!important;text-align:left}.lab-english{background:#244B4F;border-color:#709B96}.lab-cpa{background:#304764;border-color:#8196AF}.lab-fluency{background:#20364C;border-color:#738BA4}.lab-monogram{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:9px;border:1px solid #ffffff55;font-size:12px;font-weight:800;letter-spacing:.02em}.lab-switch-copy{display:grid;gap:3px;flex:1;min-width:0;overflow-wrap:anywhere}.lab-kicker{font-size:10px;letter-spacing:.12em;font-weight:750;color:#BDE5DE}.lab-fluency .lab-kicker{color:#E0C39A}.lab-cpa .lab-kicker{color:#D6E4F5}.lab-switch-copy strong{font-size:15px;color:#F5F7FA;letter-spacing:0}.lab-description{font-size:11px;color:#DCE6F0;font-weight:400}.lab-chevron{font-size:22px;flex:none;color:#F5F7FA}.lab-switch-card:focus-visible,.el-theme-picker button:focus-visible{outline:3px solid #78A8DB;outline-offset:3px}.el-theme-picker{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 15px;padding:10px 12px;border:1px solid #41546B;border-radius:13px;background:#121F31}.el-theme-picker>span{font-size:12px;font-weight:700;color:#B6C4D3}.el-theme-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;padding:3px;background:#091321;border-radius:9px}.el-theme-options button{color:#B6C4D3;border:1px solid transparent;border-radius:7px;min-height:44px;background:transparent;font-size:12px;font-weight:700;padding:6px 10px}.el-theme-options button[aria-pressed=true]{background:#A3E1D9;color:#10222C}.el-theme-picker[hidden]{display:none!important}
@media(max-width:520px){.lab-switch-grid{grid-template-columns:1fr;gap:8px}.lab-switch-card{min-height:68px;padding:10px 13px!important}.lab-monogram{width:32px;height:32px}.lab-switchboard{padding:0 13px}.el-theme-options button{padding:6px 8px}}
`;
 document.head.append(css);
 if(general){
  // Keep the preference in the existing English Lab backup data; no other keys are rewritten.
  const themeCSS=document.createElement('style');themeCSS.id='english-light-theme';
  themeCSS.textContent=`
html[data-el-theme=light]{color-scheme:light;background:#F1F4F7;color:#202D3B;--accent:#285780;--muted:#4A5B6B}
html[data-el-theme=light] body{background:#F1F4F7;color:#202D3B}
html[data-el-theme=light] .logo{background:#D7E9E5;color:#204D4C}
html[data-el-theme=light] .top small,html[data-el-theme=light] .streak,html[data-el-theme=light] .eyebrow,html[data-el-theme=light] .shell>.lab-switchboard .lab-switch-label{color:#37586A}
html[data-el-theme=light] .card,html[data-el-theme=light] .metric,html[data-el-theme=light] .el-card,html[data-el-theme=light] .dict-card,html[data-el-theme=light] .dict-extra,html[data-el-theme=light] .el-reference{background:#FFFFFF;color:#202D3B;border-color:#CBD5E0;box-shadow:none}
html[data-el-theme=light] .hero{background:#E8EFF5;border-color:#B8C9D9}
html[data-el-theme=light] .hero p,html[data-el-theme=light] .big small,html[data-el-theme=light] .muted,html[data-el-theme=light] .metric small,html[data-el-theme=light] .word small,html[data-el-theme=light] .el-label,html[data-el-theme=light] .el-note,html[data-el-theme=light] .el-list-status,html[data-el-theme=light] .el-core-source,html[data-el-theme=light] .el-status,html[data-el-theme=light] .dict-mini,html[data-el-theme=light] label{color:#4A5B6B}
html[data-el-theme=light] .bar{background:#D6E0EA}
html[data-el-theme=light] .bar>i{background:#285780}
html[data-el-theme=light] .btn{background:#285780;color:#FFFFFF}
html[data-el-theme=light] .btn.secondary,html[data-el-theme=light] .btn.outline{background:#E8EFF5;color:#234E73;border-color:#8194A8}
html[data-el-theme=light] .chip,html[data-el-theme=light] .tag,html[data-el-theme=light] .pill,html[data-el-theme=light] .dict-tags span,html[data-el-theme=light] .el-pos{background:#E3EFEA;color:#245B50;border-color:#A1BDB3}
html[data-el-theme=light] .word,html[data-el-theme=light] .dict-list-row,html[data-el-theme=light] .dict-sense,html[data-el-theme=light] .dict-senses p,html[data-el-theme=light] .el-sense-row,html[data-el-theme=light] .el-answer,html[data-el-theme=light] hr{border-color:#CBD5E0}
html[data-el-theme=light] .field{background:#FFFFFF;color:#202D3B;border-color:#738498}
html[data-el-theme=light] .field:focus{outline-color:#285780}
html[data-el-theme=light] .cardface{background:#FFFFFF;border-color:#9DB3C6;color:#202D3B}
html[data-el-theme=light] .answer,html[data-el-theme=light] .el-meaning,html[data-el-theme=light] .el-core-text,html[data-el-theme=light] .dict-card>summary,html[data-el-theme=light] .dict-extra>summary,html[data-el-theme=light] .dict-sense b,html[data-el-theme=light] .el-study-settings summary,html[data-el-theme=light] .el-reference>summary{color:#234E73}
html[data-el-theme=light] .dict-detail h3,html[data-el-theme=light] .el-usage b{color:#202D3B}
html[data-el-theme=light] .dict-example,html[data-el-theme=light] .el-example,html[data-el-theme=light] .el-usage{background:#F1F4F7;color:#202D3B;border-color:#CBD5E0}
html[data-el-theme=light] .dict-example small,html[data-el-theme=light] .el-example p,html[data-el-theme=light] .el-usage small,html[data-el-theme=light] .el-other,html[data-el-theme=light] .el-other .el-core-text{color:#4A5B6B}
html[data-el-theme=light] .choice{background:#FFFFFF;color:#202D3B;border-color:#738498}
html[data-el-theme=light] .choice.correct,html[data-el-theme=light] .el-grades button[data-grade=good]{background:#E3F2E8;color:#246348;border-color:#438467}
html[data-el-theme=light] .choice.wrong,html[data-el-theme=light] .el-grades button[data-grade=again]{background:#FBECEE;color:#963846;border-color:#B96773}
html[data-el-theme=light] .el-grades button[data-grade=hard]{background:#FFF3DF;color:#80501C;border-color:#AD8047}
html[data-el-theme=light] .el-grades button{background:#E8EFF5;color:#202D3B;border-color:#738498}
html[data-el-theme=light] .notice{background:#E6F2EF;color:#245B50;border-color:#438467}
html[data-el-theme=light] .danger{color:#963846}
html[data-el-theme=light] .nav{background:#FFFFFFF5;border-color:#CBD5E0}
html[data-el-theme=light] .nav button{color:#4A5B6B}
html[data-el-theme=light] .nav button.active{color:#285780;font-weight:750}
html[data-el-theme=light] .el-sticky{background:#F1F4F7F5}
html[data-el-theme=light] a:not(.lab-switch-card){color:#285780}
html[data-el-theme=light] .toast{background:#20364C;color:#FFFFFF}
html[data-el-theme=light] .el-theme-picker{background:#FFFFFF;border-color:#CBD5E0}
html[data-el-theme=light] .el-theme-picker>span{color:#4A5B6B}
html[data-el-theme=light] .el-theme-options{background:#E8EFF5}
html[data-el-theme=light] .el-theme-options button{color:#4A5B6B}
html[data-el-theme=light] .el-theme-options button[aria-pressed=true]{background:#285780;color:#FFFFFF}
`;
  document.head.append(themeCSS);
  const chooser=document.createElement('div');chooser.className='el-theme-picker el-theme-single';chooser.setAttribute('aria-label','表示テーマ');
  const toggle=document.createElement('button');toggle.type='button';toggle.className='el-theme-toggle';
  const media=matchMedia('(prefers-color-scheme: dark)');
  const selected=()=>['system','light','dark'].includes(data.displayTheme)?data.displayTheme:'system';
  const resolved=()=>selected()==='system'?(media.matches?'dark':'light'):selected();
  function apply(){
   const mode=resolved(),dark=mode==='dark';
   document.documentElement.dataset.elTheme=mode;
   document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#091321':'#F1F4F7');
   paintThemeButton(toggle,dark);
   chooser.hidden=page!=='home';
  }
  toggle.addEventListener('click',()=>{data.displayTheme=resolved()==='dark'?'light':'dark';save();apply()});
  chooser.append(toggle);
  const top=document.querySelector('.shell .top');if(top)top.append(chooser);
  themeCSS.textContent+=`
.el-theme-picker.el-theme-single{padding:0;margin:0;border:0;background:transparent;flex:none}
.el-theme-toggle{display:grid;place-items:center;width:44px;height:44px;padding:10px;border:1px solid #41546B;border-radius:12px;background:#121F31;color:#F0F5FB;cursor:pointer}
.el-theme-toggle svg{width:21px;height:21px}
html[data-el-theme=light] .el-theme-picker.el-theme-single{background:transparent;border:0}
html[data-el-theme=light] .el-theme-toggle{background:#FFFFFF;border-color:#8194A8;color:#285780}
@media(max-width:360px){.top{gap:7px}.top strong{font-size:13px;letter-spacing:1px}.top small{font-size:10px}.el-theme-toggle{width:44px;height:44px}}
`;
  // All renders update the visibility; no study session is reset on theme change.
  const previousRender=render;render=function(...args){const result=previousRender.apply(this,args);apply();return result};
  if(media.addEventListener)media.addEventListener('change',apply);else media.addListener?.(apply);
  window.addEventListener('pageshow',apply);apply();
 }

 if(!general){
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
  try{const f=JSON.parse(localStorage.getItem('fluency-lab-v1')||'{}'),r=(f.measurements||[]).slice().sort((a,b)=>b.at-a.at)[0];const line=link.querySelector('#fluency-summary');if(r&&r.results?.length){const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');const p=Math.round(100*r.results.reduce((s,x)=>s+x.score,0)/r.results.length);line.textContent=(r.day===today?'今日の測定完了':'最新の測定 '+r.day)+' · '+r.level+' · '+p+'%（'+r.results.length+'問）'}else line.textContent='実力チェック未測定 · 8問から始める'}catch{}
 }
 refreshFluency();window.addEventListener('pageshow',refreshFluency);window.addEventListener('storage',e=>{if(e.key==='fluency-lab-v1')refreshFluency()});
 link.addEventListener('click',()=>{try{
   const d=general?VocabularyCatalog.compact(current()):current();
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
