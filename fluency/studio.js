export function tokens(s){return (String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)||[])}

export function compareWords(reference,answer){
 const a=tokens(reference),b=tokens(answer);if(!a.length)throw Error('参照英文が空です');
 const d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));for(let i=0;i<=a.length;i++)d[i][0]=i;for(let j=0;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 let i=a.length,j=b.length,edits=[];while(i||j){if(i&&j&&a[i-1]===b[j-1]&&d[i][j]===d[i-1][j-1]){edits.push({kind:'ok',ref:a[--i],got:b[--j]})}else if(i&&j&&d[i][j]===d[i-1][j-1]+1){edits.push({kind:'replace',ref:a[--i],got:b[--j]})}else if(i&&d[i][j]===d[i-1][j]+1){edits.push({kind:'missing',ref:a[--i],got:''})}else{edits.push({kind:'extra',ref:'',got:b[--j]})}}
 return {score:Math.max(0,Math.round(100*(1-d[a.length][b.length]/a.length))),errors:d[a.length][b.length],count:a.length,edits:edits.reverse()};
}

export function parseAI(raw,attempt){
 let value=String(raw).trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');const x=JSON.parse(value);
 if(x.schema!=='fluency-writing-review-v1'||x.attemptId!==attempt.id||x.original!==attempt.draft)throw Error('この課題・回答と一致する添削JSONを貼り付けてください。');
 const keys=['grammar','vocabulary','naturalness','communication'];if(!x.scores||!keys.every(k=>Number.isInteger(x.scores[k])&&x.scores[k]>=0&&x.scores[k]<=100))throw Error('各評価は0〜100の整数が必要です。');
 for(const k of ['corrected','feedback','nextStep'])if(typeof x[k]!=='string'||!x[k].trim()||x[k].length>4000)throw Error('添削結果の項目が不足しています。');
 return {scores:Object.fromEntries(keys.map(k=>[k,x.scores[k]])),corrected:x.corrected,feedback:x.feedback,nextStep:x.nextStep};
}

export function nextDue(at,score,previous=0){const streak=score>=90?previous+1:0;const days=score<60?1:score<90?2:[3,7,14,30][Math.min(streak-1,3)];return {streak,due:at+days*86400000}}

const kinds={dictation:'Dictation · 書き取り',shadow:'Shadowing · 音読',active:'Active Writing · ヒントなし英作文',email:'Business Email · 実務メール'};
const axes={grammar:'文法',vocabulary:'語彙',naturalness:'自然さ',communication:'伝達力'};
const mailTasks=[
 ['A1','資料の送付依頼','同僚にメールで資料の送付を依頼してください。資料は請求書、期限は金曜日。挨拶・依頼・期限を含める。','Hi Alex,\nCould you send me the invoice by Friday?\nThank you.'],
 ['A1','受領の連絡','取引先に、ファイルを受領したことと、明日確認することを伝えてください。','Hi Sam,\nThank you for the file. I will review it tomorrow.\nBest regards,'],
 ['A2','会議日程の変更','取引先に火曜日の会議を木曜日へ変更したいことを伝え、都合を確認してください。','Dear Alex,\nCould we move our meeting from Tuesday to Thursday? Please let me know if that works for you.\nBest regards,'],
 ['A2','リマインド','先週依頼した資料が未着です。丁寧に状況を確認し、金曜日までの送付を依頼してください。','Dear Sam,\nI am following up on the documents requested last week. Could you send them by Friday?\nThank you.'],
 ['B1','監査資料の提出依頼','監査担当者として、売掛金の明細と期末残高の照合資料を依頼。期限・不明点の連絡先を含めてください。','Dear Finance Team,\nCould you provide the accounts receivable detail and the year-end reconciliation by Friday? Please let me know if you have any questions.\nBest regards,'],
 ['B1','差異の確認','請求書と発注書の金額に差異があります。事実を説明し、差異の原因と訂正版の送付を依頼してください。','Dear Alex,\nWe noticed a discrepancy between the invoice and purchase order. Could you confirm the reason and send a revised invoice if needed?\nBest regards,'],
 ['B2','監査進捗の報告','上司に、レビューの進捗・未入手資料による遅延リスク・対応策を簡潔に報告してください。','Dear Manager,\nThe initial review is complete. However, outstanding documents may delay completion. I will follow up with the client today and update you tomorrow.\nBest regards,'],
 ['B2','会計処理の確認','売上認識の時期に関する疑問を、断定を避けて説明し、契約条件・納品証拠の確認を依頼してください。','Dear Finance Team,\nWe would like to clarify the timing of revenue recognition. Could you provide the relevant contract terms and evidence of delivery so that we can assess the transaction?\nBest regards,']
];
export function createStudio({state,all,esc,save,draw,note,open}){
 const store=()=>{if(!state.studio||typeof state.studio!=='object')state.studio={};const s=state.studio;if(!Array.isArray(s.records))s.records=[];if(!s.review||typeof s.review!=='object')s.review={};if(![.7,.85,1,1.15].includes(s.rate))s.rate=.85;return s};
 const e=esc, b=(action,label,value='',primary=false,disabled=false)=>'<button data-studio="'+action+'" data-value="'+e(value)+'" '+(disabled?'disabled ':'')+'class="'+(primary?'primary':'')+'">'+e(label)+'</button>';
 const wrap=html=>'<section class="studio-panel">'+html+'</section>';
 const title=(tag,name,sub='')=>'<div class="section-index">'+e(tag)+'</div><h2>'+e(name)+'</h2>'+(sub?'<p class="sub">'+e(sub)+'</p>':'');
 const catalog=kind=>kind==='email'?mailTasks.map((u,i)=>({key:'email:'+i,kind,level:u[0],name:u[1],prompt:u[2],reference:u[3]})):all().map((u,i)=>({key:kind+':'+i,kind,level:u[0],name:kind==='active'?u[1]:'英文練習 '+(i+1),prompt:kind==='active'?u[4]:'',reference:u[3],translation:u[4]}));
 const tasks=kind=>catalog(kind).filter(x=>x.level===state.level);
 const lookup=key=>catalog(key.split(':')[0]).find(t=>t.key===key);
 const current=()=>store().current;
 const due=()=>Object.entries(store().review).filter(([k,v])=>v.due<=Date.now()&&lookup(k)).sort((a,b)=>a[1].due-b[1].due);
 const rateSelect=()=>'<label>練習音声速度<select id="studioRate">'+[.7,.85,1,1.15].map(v=>'<option value="'+v+'" '+(v===store().rate?'selected':'')+'>'+v+'倍'+(v===1?' · 標準':'')+'</option>').join('')+'</select></label>';
 function persist(){save();draw()}
 function choose(kind,key){
  const s=store(),pool=tasks(kind);const task=key?lookup(key):pool.slice().sort((a,b)=>{const ra=s.review[a.key],rb=s.review[b.key];return (ra?.due>Date.now()?1:0)-(rb?.due>Date.now()?1:0)||(ra?.at||0)-(rb?.at||0)})[0];
  if(!task)return note('この難易度の教材はありません。');
  if(s.current&&!s.current.finished&&!confirm('進行中のStudio課題を切り替えますか？ 未提出の回答は破棄されます。'))return;
  s.current={id:globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(36).slice(2),task:{...task},draft:'',heard:0,shadowStep:0,shadowListens:[0,0,0],finished:false,created:Date.now()};save();open();
 }
 function record(a,extra){
  const s=store(),r={id:a.id,key:a.task.key,kind:a.task.kind,level:a.task.level,at:Date.now(),draft:a.draft,prompt:a.task.prompt,reference:a.task.reference,...extra};
  if(s.records.some(x=>x.id===a.id))return;
  s.records.push(r);
  const q=s.review[a.task.key]||{},schedule=extra.score==null?{streak:0,due:r.at+86400000}:nextDue(r.at,extra.score,q.streak||0);s.review[a.task.key]={...schedule,at:r.at};a.finished=true;a.result=r;
 }
 let utterance=null;
 function play(a){
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return note('この端末では英語読み上げが利用できません。');
  if(utterance){window.speechSynthesis.cancel();utterance=null}
  const u=new SpeechSynthesisUtterance(a.task.reference);utterance=u;u.lang='en-US';u.rate=store().rate;
  const step=a.shadowStep;u.onend=()=>{if(utterance!==u)return;utterance=null;if(current()!==a)return;a.heard++;if(a.task.kind==='shadow')a.shadowListens[step]=(a.shadowListens[step]||0)+1;save();if(document.body.dataset.page==='studio')draw()};
  u.onerror=ev=>{if(utterance===u)utterance=null;if(!['interrupted','canceled'].includes(ev.error))note('英語音声を再生できません。端末の音声設定をご確認ください。')};
  window.speechSynthesis.speak(u);
 }
 function prompt(a){return 'あなたは英語指導者です。次の英文を課題の意図に照らして評価してください。文法・語彙・自然さ・伝達力を0〜100点の整数で採点し、誤りを日本語で説明、自然な修正文と次の練習を示してください。機密情報は入力しません。以下のJSON形式のみで返し、attemptIdとoriginalを一切変更しない。\n課題：'+a.task.prompt+'\n回答：'+a.draft+'\n'+JSON.stringify({schema:'fluency-writing-review-v1',attemptId:a.id,original:a.draft,scores:{grammar:0,vocabulary:0,naturalness:0,communication:0},corrected:'修正文',feedback:'根拠・誤りの説明',nextStep:'次の練習'})}
 function feedback(r){if(!r)return '';
  if(r.kind==='dictation')return '<div class="studio-result"><small>単語一致精度 · 語順を考慮</small><strong>'+r.score+'%</strong><p>'+r.errors+' 編集誤り / 基準 '+r.count+' 語</p><div class="worddiff">'+r.edits.map(x=>'<span class="diff-'+x.kind+'">'+e(x.kind==='ok'?x.ref:x.kind==='missing'?'不足：'+x.ref:x.kind==='extra'?'余分：'+x.got:x.got+' → '+x.ref)+'</span>').join('')+'</div></div>';
  if(r.ai)return '<div class="studio-result"><p><b>AI参考評価（外部添削）</b></p>'+Object.entries(axes).map(([k,n])=>'<div class="studio-axis"><span>'+n+'</span><strong>'+r.ai.scores[k]+'%</strong><progress max="100" value="'+r.ai.scores[k]+'"></progress></div>').join('')+'<h3>修正文</h3><p class="studio-text">'+e(r.ai.corrected)+'</p><h3>添削の理由</h3><p class="studio-text">'+e(r.ai.feedback)+'</p><h3>次の練習</h3><p>'+e(r.ai.nextStep)+'</p></div>';
  return '<p class="done">✓ 練習記録を保存しました（能力スコア対象外）</p>';
 }
 function resultView(a){const r=a.result,t=a.task;return feedback(r)+(t.kind==='dictation'?'<h3>正しい英文</h3><p class="english">'+e(t.reference)+'</p><p>'+e(t.translation||'')+'</p>'+b('play','もう一度聞く'):t.kind==='active'||t.kind==='email'?'<h3>自分の回答</h3><p class="studio-text">'+e(a.draft)+'</p><h3>参考例</h3><p class="studio-text">'+e(t.reference)+'</p>':'')+'<p class="minor">復習予定：'+new Date(store().review[t.key]?.due||Date.now()).toLocaleDateString('ja-JP')+'</p><div class="row">'+b('next','次の課題',t.kind,true)+b('retry','もう一度',t.key)+b('exit','Studioメニュー')+'</div>'}
 function writing(a){const t=a.task;return '<p class="studio-prompt">'+e(t.prompt)+'</p><label>英文を入力<textarea id="studioDraft" maxlength="2400" autocapitalize="off" autocorrect="off" spellcheck="false" '+(a.pending?'readonly':'')+' placeholder="Write in English…">'+e(a.draft)+'</textarea></label>'+(!a.pending?b('aiPrepare','添削用JSONプロンプトを作る','',true):b('aiEdit','回答を修正する'))+(a.pending?'<details open class="box"><summary>ChatGPTで添削する（無料連携）</summary><p>以下をコピーしてChatGPTへ送信し、返されたJSONを貼り付けてください。実在の顧客情報は入力しないでください。</p><textarea id="studioPrompt" readonly>'+e(prompt(a))+'</textarea><div class="row">'+b('copy','プロンプトをコピー')+'<a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPTを開く ↗</a></div><label>添削JSON<textarea id="studioImport" placeholder="JSONを貼り付け"></textarea></label>'+b('aiImport','添削結果を取り込む','',true)+'</details>':'')+b('practiceOnly','添削せず練習記録のみ保存')}
 function dictation(a){return rateSelect()+b('play',a.heard?'もう一度聞く':'音声を聞く','',true)+'<p class="minor">再生完了 '+a.heard+' 回 · スクリプトは回答後に表示</p><label>聞いた英文<textarea id="studioDraft" maxlength="1200" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type what you hear…">'+e(a.draft)+'</textarea></label>'+b('dictCheck','書き取りを採点','',true,!a.heard)+b('dictEmpty','聞き取れなかった（0点）','',false,!a.heard)}
 function shadow(a){const step=a.shadowStep, labels=['音声だけを聞く','スクリプトを見ながら追いかける','スクリプトなしで追いかける'];return '<div class="shadowsteps">'+labels.map((x,i)=>'<div class="'+(i===step?'current':'')+'"><small>0'+(i+1)+'</small><span>'+e(x)+'</span></div>').join('')+'</div>'+rateSelect()+(step===1?'<p class="english">'+e(a.task.reference)+'</p><p>'+e(a.task.translation||'')+'</p>':'')+b('play','音声を再生','',true)+'<p class="minor">この段階の再生完了 '+(a.shadowListens[step]||0)+' 回</p>'+b('shadowNext',step===2?'練習を完了':'次のステップへ','',false,!(a.shadowListens[step]>0))+'<p class="minor">音声と一緒に発話してください。音声録音・発音評価は行いません。</p>'}
 function menu(){const s=store(),pending=s.current&&!s.current.finished;return wrap(title('SKILL STUDIO','聞き取る。使えるようにする。','難易度 '+state.level+' · 練習結果は分析に反映')+(pending?b('resume','途中の課題を再開','',true):'')+'<div class="studio-grid">'+Object.entries(kinds).map(([k,n])=>'<button class="studio-tile" data-studio="start" data-value="'+k+'"><small>'+({dictation:'01 · LISTEN',shadow:'02 · SPEAK',active:'03 · WRITE',email:'04 · BUSINESS'})[k]+'</small><strong>'+e(n)+'</strong><span>'+({dictation:'音声 → 入力 → 単語別採点',shadow:'聞く → 見ながら発話 → 音声だけ',active:'日本語から自力で英文作成・AI添削',email:'依頼・報告・監査の実務英語'})[k]+'</span></button>').join('')+'</div>')+wrap(title('REVIEW QUEUE','Studioの復習',due().length+' 件が復習期限')+(due().length?due().slice(0,10).map(([key])=>'<div class="studio-review"><span>'+e(kinds[lookup(key).kind])+' · '+e(lookup(key).level)+'</span>'+b('retry','復習',key)+'</div>').join(''):'<p>復習期限の課題はありません。</p>'))}
 let showing=false;
 function render(){const a=current();if(!showing||!a)return menu();return wrap(title('FOCUS STUDIO',kinds[a.task.kind],a.task.level+' · '+(a.task.kind==='email'?a.task.name:a.task.kind==='active'?'指定語句なし':'英語音声トレーニング'))+(a.finished?resultView(a):a.task.kind==='dictation'?dictation(a):a.task.kind==='shadow'?shadow(a):writing(a))+'<div class="row">'+b('exit','メニューへ戻る（保存）')+'</div>')}
 function handleInput(ev){const a=current();if(!a||a.finished)return false;if(ev.target.id==='studioDraft'&&!a.pending){a.draft=ev.target.value;a.pending=false;save();return true}return false}
 function handleChange(ev){if(ev.target.id!=='studioRate')return false;const v=Number(ev.target.value);if([.7,.85,1,1.15].includes(v)){store().rate=v;save()}return true}
 async function handleClick(ev){const el=ev.target.closest('[data-studio]');if(!el)return false;const action=el.dataset.studio,v=el.dataset.value,a=current();
 try{
 switch(action){
 case 'start':case 'next':showing=true;choose(v);break;
 case 'retry':showing=true;choose(v.split(':')[0],v);break;
 case 'resume':showing=true;draw();break;
 case 'exit':showing=false;draw();break;
 case 'play':if(a)play(a);break;
 case 'dictCheck':if(!a||a.finished||!a.heard)return true;if(!tokens(a.draft).length)return note('聞き取れた英文を入力してください。');record(a,compareWords(a.task.reference,a.draft));persist();break;
 case 'dictEmpty':if(!a||a.finished||!a.heard)return true;if(confirm('回答なしとして0点を記録しますか？')){a.draft='';record(a,compareWords(a.task.reference,''));persist()}break;
 case 'shadowNext':if(!a||a.finished||!(a.shadowListens[a.shadowStep]>0))return true;if(a.shadowStep<2)a.shadowStep++;else record(a,{completed:true});persist();break;
 case 'aiPrepare':if(!a||a.finished)return true;if(!tokens(a.draft).length)return note('先に英文を書いてください。');a.pending=true;persist();break;
 case 'aiEdit':if(a&&!a.finished){a.pending=false;persist()}break;
 case 'copy':{const p=document.querySelector('#studioPrompt');if(!p)return true;try{await navigator.clipboard.writeText(p.value);note('コピーしました')}catch{p.select();note('選択した文章をコピーしてください')}break}
 case 'aiImport':if(!a||a.finished||!a.pending)return note('回答に対応するプロンプトを作成してください。');{const ai=parseAI(document.querySelector('#studioImport').value,a);record(a,{ai,score:null});persist()}break;
 case 'practiceOnly':if(!a||a.finished||!tokens(a.draft).length)return note('先に英文を書いてください。');record(a,{completed:true});persist();break;
 }
 }catch(err){note(err.message)}return true}
 function stats(level,period){const rs=store().records.filter(r=>r.level===level&&r.at>=Date.now()-period*86400000),ds=rs.filter(x=>x.kind==='dictation'),ai=rs.filter(x=>x.ai),sh=rs.filter(x=>x.kind==='shadow');
 const avg=(arr,f)=>arr.length?Math.round(arr.reduce((s,x)=>s+f(x),0)/arr.length):null;
 return wrap(title('STUDIO ANALYTICS','実践技能の分析','同じ難易度 · 直近'+period+'日 · 総合ランクとは別集計')+'<div class="studio-metrics"><div><small>書き取り平均</small><strong>'+(ds.length?avg(ds,x=>x.score)+'%':'—')+'</strong><small>'+ds.length+' 件</small></div><div><small>シャドーイング</small><strong>'+sh.length+'</strong><small>完了回数（発音評価なし）</small></div><div><small>ヒントなし英作文</small><strong>'+rs.filter(x=>x.kind==='active').length+'</strong><small>練習回数</small></div><div><small>実務メール</small><strong>'+rs.filter(x=>x.kind==='email').length+'</strong><small>練習回数</small></div></div><h3>AI英作文評価（参考）</h3>'+Object.entries(axes).map(([k,n])=>{const v=avg(ai,x=>x.ai.scores[k]);return '<div class="studio-axis"><span>'+n+'</span><strong>'+(v==null?'—':v+'%')+'</strong><progress max="100" value="'+(v??0)+'"></progress></div>'}).join('')+'<p class="minor">外部AIによる評価 '+ai.length+' 件。採点のばらつきがあるためTOEIC・学習ランクには加算しません。</p><details><summary>直近のStudio記録</summary>'+rs.slice().reverse().slice(0,12).map(r=>'<details><summary>'+e(new Date(r.at).toLocaleDateString('ja-JP'))+' · '+e(kinds[r.kind])+' · '+(r.score==null?(r.ai?'AI添削済':'完了'):r.score+'%')+'</summary>'+(r.draft?'<h3>回答</h3><p class="studio-text">'+e(r.draft)+'</p>':'')+feedback(r)+(r.reference?'<h3>参考英文</h3><p class="studio-text">'+e(r.reference)+'</p>':'')+'</details>').join('')+'</details>')}
 function entry(){return '<button data-a="page" data-v="studio" class="studio-entry"><span><small>LISTEN &amp; WRITE</small><strong>Skill Studio</strong><span>書き取り・シャドーイング・実践英作文</span></span><b aria-hidden="true">›</b></button>'}
 return {render,handleClick,handleInput,handleChange,stats,entry,records:()=>store().records,dueCount:()=>due().length};
}
