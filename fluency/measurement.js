export function localDay(at=Date.now()){const d=new Date(at);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}

export function dayNumber(day){return Math.floor(Date.parse(day+'T00:00:00Z')/86400000)}

export function targetNorm(s){return String(s??'').normalize('NFKC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/,/g,'').trim().replace(/\s+/g,' ')}

export function targetMatches(s,accepted){return accepted.some(a=>targetNorm(s)===targetNorm(a))}

export function measurementCards(level,day){
 const n=dayNumber(day),i=['A1','A2','B1','B2'].indexOf(level),a=5+n%13,b=a+3,person=['Mia','Sam','Alex','Robin','Kim'][n%5],days=['Monday','Tuesday','Wednesday','Thursday','Friday'],d=days[n%5],e=days[(n+2)%5];
 const q=(m,task)=>({m,u:0,exam:true,task});
 const choice=(m,text,prompt,answers)=>q(m,{[m==='listening'?'audio':'text']:text,prompt,choices:answers,answer:answers[0]+'\n'+text});
 const r=(...x)=>choice('reading',...x),l=(...x)=>choice('listening',...x);
 const w=(ja,words,answers)=>q('writing',{prompt:'指定語句を使い、日本語に対応する英文を入力。指定文の再現を測ります。',text:ja+'\n指定語句：'+words,accepted:answers,answer:answers.join('\n')});
 const g=(text,answers)=>q('grammar',{text,prompt:'空欄に入る最も適切な語句は？',choices:answers,answer:answers[0]});
 const bank=[
 [
 r(`${person} works in the finance office. Today, ${person} is at the bank. The office opens at nine.`,'Where is '+person+' today?',['At the bank','In the finance office','At home','At the store']),
 r(`The office ordered ${a} boxes. The supplier delivered ${b}. The extra boxes will be returned.`,'How many boxes were ordered?',[String(a),String(b),'3',String(a+1)]),
 l(`The team meeting is on ${d}. The training session is on ${e}.`,'When is the training session?',[e,d,days[(n+1)%5],'Saturday']),
 l(`Please bring the invoice to my desk. Leave the receipt at reception.`,'What should you bring to the desk?',['The invoice','The receipt','A report','A contract']),
 g('She ___ the invoices every morning.',['checks','check','checking','checked yesterday']),
 g('The files ___ on the desk now.',['are','is','be','am']),
 w('私は毎日メールを確認します。','I / check / emails / every day',['I check emails every day.']),
 w('ファイルを送ってもらえますか。','Can / you / send / the file',['Can you send the file?'])
 ],
 [
 r(`${person} usually takes the bus, but the buses are not running today. A colleague offered a ride. ${person} accepted.`,'How will '+person+' travel today?',['By car with a colleague','By bus','On foot','By train']),
 r(`The delivery costs ${a} dollars by road and ${b} dollars by rail. Rail takes one day; road takes three days. The client needs it tomorrow.`,'Which option meets the deadline?',['Rail','Road','Both options','Neither option']),
 l(`Our appointment was scheduled for ${d}, but the client is unavailable. We have moved it to ${e}.`,'When is the appointment now?',[e,d,days[(n+1)%5],'Sunday']),
 l(`I need ${a} copies of the report and ${b} copies of the agenda. Please print the agenda first.`,'What should be printed first?',['The agenda','The report','The invoice','The schedule']),
 g('We ___ the client tomorrow. The visit is already planned.',['are going to visit','visited','have visited','visits']),
 g('This option is ___ than the other one.',['cheaper','cheapest','more cheap','cheap']),
 w('私は日付を確認するために電話しました。','I / called / to / confirm / the date',['I called to confirm the date.']),
 w('彼らは今、数値を確認しています。','They / are / checking / the figures / now',['They are checking the figures now.','They are now checking the figures.'])
 ],
 [
 r(`${person} submitted the draft on ${d}. The manager approved the figures but asked for a shorter conclusion. The final report cannot be sent until the revision is approved.`,'What must happen before sending the report?',['Approval of the revised conclusion','A new calculation','Submission of the original draft','Approval of the figures again']),
 r(`Orders above $${a}00 require a manager’s approval. Orders at or below the limit can be processed directly. A customer places an order for exactly $${a}00.`,'What should happen to this order?',['It can be processed directly','It must be rejected','It requires manager approval','It must be split']),
 l(`The supplier has confirmed shipment for ${d}. However, the tracking number will not be available until ${e}. Please wait before contacting the carrier.`,'What is not yet available?',['The tracking number','The shipment date','The supplier name','The purchase order']),
 l(`We have received the invoice, but the amount differs from the purchase order. Do not make the payment until the discrepancy is resolved.`,'Why should payment be delayed?',['The amounts do not match','The invoice is missing','The payment has already been made','The order was canceled']),
 g('The invoice ___ yesterday is still unpaid.',['that arrived','which arrive','arriving it','that it arrived']),
 g('All payments must ___ before release.',['be approved','approve','be approving','approved']),
 w('私はまだ契約書を受け取っていません。','I / have / not / received / the contract / yet',['I have not received the contract yet.',"I haven't received the contract yet.",'I have not yet received the contract.']),
 w('すべての注文は発送前に確認されます。','All orders / are / reviewed / before shipment',['All orders are reviewed before shipment.'])
 ],
 [
 r(`The company recorded revenue when an invoice was issued, although delivery had not occurred. Under its stated policy, revenue is recognized only when control passes to the customer. The audit team requested a correction.`,'Why was a correction requested?',['Revenue was recorded before the policy condition was met','The invoice was never issued','The customer had already paid','Delivery was completed before invoicing']),
 r(`The proposal would reduce processing time by ${a}% but increase the risk of duplicate payments. Management will approve it only if a preventive control can be demonstrated. The team has not yet tested such a control.`,'What is preventing approval?',['Lack of evidence that the control works','A reduction in processing time','A demonstrated decline in risk','A completed implementation']),
 l(`Although the revised forecast assumes stronger sales, the finance director is concerned that collections may be delayed. She asked us to model the effect on cash rather than revise the revenue estimate.`,'What should the team model?',['The impact on cash','A lower revenue estimate','The sales price','The audit fee']),
 l(`The signed agreement missed the ${d} deadline. We received it on ${e}, after the deadline, so the review will be deferred.`,'Why is the review being deferred?',['The agreement missed the required deadline','The agreement was rejected','The review was completed','The client withdrew the request']),
 g('Had we received the documents earlier, we ___ the review by now.',['could have completed','could complete yesterday','will have complete','had completing']),
 g('The report recommends that the company ___ its controls.',['strengthen','strengthens yesterday','strengthened last year','strengthening']),
 w('もしもっと早く知っていたら、担当者に連絡していたでしょう。','If / I / had known / earlier / I / would have contacted / the person in charge',['If I had known earlier, I would have contacted the person in charge.','I would have contacted the person in charge if I had known earlier.']),
 w('その差異は支払処理前に解消されるべきです。','The discrepancy / should / be resolved / before / the payment is processed',['The discrepancy should be resolved before the payment is processed.','Before the payment is processed, the discrepancy should be resolved.'])
 ]
 ];
 const selected=bank[Math.max(0,i)];
 return n%2?selected.flatMap((c,k)=>k%2===0?[selected[k+1],c]:[]):selected;
}

export function skillStats(records,level,now=Date.now()){
 const end=dayNumber(localDay(now)),list=(records||[]).filter(r=>r.level===level&&dayNumber(r.day)<=end&&dayNumber(r.day)>end-28&&Array.isArray(r.results));
 return ['reading','listening','writing','grammar'].map(m=>{const a=list.flatMap(r=>r.results.filter(x=>x.m===m&&typeof x.score==='number'));return {m,n:a.length,percent:a.length?Math.round(a.reduce((v,x)=>v+x.score,0)*100/a.length):null}});
}

export function latestMeasurement(records,level){return (records||[]).filter(r=>!level||r.level===level).slice().sort((a,b)=>b.at-a.at)[0]}

export function proficiency(stats,level){
 const names={A1:['基礎入門','基礎形成','基礎安定'],A2:['日常入門','日常形成','日常安定'],B1:['実務入門','実務形成','実務安定'],B2:['応用入門','応用形成','応用安定']};
 const n=Math.min(...stats.map(x=>x.n)),min=Math.min(...stats.map(x=>x.percent??0));
 if(stats.length!==4||n<6)return {code:level+' · 測定中',name:'測定データ収集中',n,next:'同じ難易度で3日以上の測定が必要です。'};
 const step=min>=80?3:min>=60?2:1;
 return {code:level+'.'+step,name:(names[level]||names.A1)[step-1],n,min,next:step===3?(level==='B2'?'外部試験・初見教材で応用力を確認しましょう。':'次の難易度に挑戦できます。'):('全技能で'+(step===1?60:80)+'%以上を目指しましょう。')};
}

export function validToeicPart(v){return Number.isInteger(v)&&v>=5&&v<=495&&v%5===0}

export function validToeicTotal(v){return Number.isInteger(v)&&v>=10&&v<=990&&v%5===0}

export function toeicCefr(l,r){
 if(!validToeicPart(l)||!validToeicPart(r))return null;
 for(const [name,a,b] of [['C1',490,455],['B2',400,385],['B1',275,275],['A2',110,115],['A1',60,60]])if(l>=a&&r>=b)return name;
 return 'A1最低点未満';
}

export function makeScoreEntry(total,l,r,source,day){
 const hasL=l!=='',hasR=r!=='';
 if(hasL!==hasR)throw Error('ListeningとReadingは両方入力してください。');
 if(!['official','mock','self'].includes(source)||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day)))throw Error('日付・記録区分を確認してください。');
 if(hasL){const a=Number(l),b=Number(r);if(!validToeicPart(a)||!validToeicPart(b))throw Error('L/Rは各5〜495点、5点刻みです。');if(total!==''&&Number(total)!==a+b)throw Error('合計とL/Rの合計が一致しません。');return {total:a+b,l:a,r:b,source,day}}
 const a=Number(total);if(!validToeicTotal(a))throw Error('合計は10〜990点、5点刻みです。');return {total:a,l:null,r:null,source,day};
}

export function latestToeic(list){return (list||[]).slice().sort((a,b)=>b.day.localeCompare(a.day)||(b.at||0)-(a.at||0))[0]}