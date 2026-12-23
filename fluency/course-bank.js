import {expressions} from './expressions.js';
import {replies} from './replies.js';
import {verbs} from './verbs.js';
import {frames} from './frames.js';
import {phrasal} from './phrasal.js';
import {pairs} from './pairs.js';
import {sounds} from './sound.js';
import {situations} from './situations.js';
import {spoken721} from './spoken721.js';
import {extraLines,contexts} from './word-lines.js';

export const sections=[
 ['word','会話頻出語','Complete a line, then use the word in your life.'],
 ['verb','基本動詞の使い分け','Use the same verb in different situations.'],
 ['phrase','日常の定番表現','Say it naturally. More than one answer can work.'],
 ['reply','とっさの返答','Listen to the other person. Give a short reply.'],
 ['frame','会話の基本構文','Build a sentence. Then change one detail.'],
 ['pv','句動詞','Say the whole line with a natural verb and particle.'],
 ['pair','単語の組み合わせ','Say the words together, then use them in a new line.'],
 ['sound','音のつながり・弱形・脱落','Listen first. Say the line in one breath.'],
 ['life','日常の会話','Respond to a friend or someone you meet.'],
 ['work','監査・会計・ビジネス','Answer a client or colleague clearly and politely.']
].map(([key,name,description])=>({key,name,description}));

const rows=text=>text.split('\n').map(line=>line.split('|'));
export const normalize=s=>String(s).replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
const words=s=>normalize(s).match(/[a-z]+(?:[-'][a-z]+)*/g)||[];
// IDs depend on content, not sort order. Changes to examples do not re-key word cards.
function idFor(k,s){
 let h=2166136261;
 for(const c of normalize(s))h=Math.imul(h^c.charCodeAt(0),16777619);
 return k+'-'+(h>>>0).toString(36);
}
export const bank=[],byId=new Map();
const examples=new Map(spoken721.map(w=>[normalize(w),[]]));
const addExample=(model,context='')=>{
 for(const w of new Set(words(model))){
  const options=examples.get(w);
  if(options&&!options.some(x=>x.model===model))options.push({model,context});
 }
};
function add(kind,label,context,model,extra={}){
 const id=idFor(kind,label),row={id,kind,label,context,model,...extra};
 if(byId.has(id))throw Error('Repeated course key: '+kind+' '+label);
 byId.set(id,row);bank.push(row);
 return row;
}
for(const line of extraLines.split('\n'))addExample(line);
for(const [verb,...meanings] of rows(verbs)){
 const variants=meanings.map(s=>{const [context,model]=s.split('~');addExample(model,context);return {context,model}});
 add('verb',verb,variants[0].context,variants[0].model,{variants,focus:verb});
}
for(const [kind,data] of [['phrase',expressions],['reply',replies]]){
 for(const [goal,...answers] of rows(data)){
  for(const model of answers){
   const context=kind==='reply'?'Your turn':goal;
   add(kind,model,context,model,{group:goal,cue:kind==='reply'?goal:'',alternatives:answers});
   addExample(model,kind==='reply'?'They say “'+goal+'”':goal);
  }
 }
}
for(const [context,frame,end] of rows(frames)){
 const model=frame+' '+end;
 add('frame',frame,context,model,{focus:frame,group:context});
 addExample(model,context);
}
for(const [kind,data] of [['pv',phrasal],['sound',sounds]]){
 for(const [context,...fields] of rows(data)){
  const tip=kind==='sound'?fields.shift():'';
  for(const text of fields){
   const focus=text.match(/\[(.+?)\]/)[1],model=text.replace(/[\[\]]/g,'');
   add(kind,kind==='sound'?model:focus,context,model,{focus,tip,group:context});
   addExample(model);
  }
 }
}
for(const [context,frame,...list] of rows(pairs)){
 for(const focus of list){
  const model=frame.replace('~',focus);
  add('pair',focus,context,model,{focus,group:context,alternatives:list.map(s=>frame.replace('~',s))});
  addExample(model,context);
 }
}
// Each setting has five communicative goals with its own opening and follow-ups.
let cluster=-1,area='',tasks=[];
for(const [start,...fields] of rows(situations)){
 if(start.startsWith('@')){area=start.slice(1);cluster++;tasks=[];continue}
 if(start.startsWith('>')){tasks.push([start.slice(1),...fields]);continue}
 const kind=cluster<6?'life':'work',shot=Number(fields.shift());
 fields.forEach((detail,i)=>{
  const [goal,cue,frame,q1,q2]=tasks[i];
  const context=goal+'.',model=frame.replace('~',detail),label=start+' · '+goal;
  add(kind,label,context,model,{group:start,area,detail,shot,cue,q1,q2});
  addExample(model,context);
 });
}
// Give rarer words first choice of their sentence. A review can then
// vary the context without changing the learner's saved card ID.
const assigned=new Set(),firstLines=new Map();
for(const [word,list] of [...examples].sort((a,b)=>a[1].length-b[1].length)){
 const pick=list.find(x=>x.model.length>=12&&x.model.length<=75&&!assigned.has(x.model))||list.find(x=>!assigned.has(x.model));
 if(pick){firstLines.set(word,pick);assigned.add(pick.model)}
}
for(const word of spoken721){
 const variants=examples.get(normalize(word));
 const options=variants.filter(x=>x.model.length>=12&&x.model.length<=75);
 const preferred=firstLines.get(normalize(word));
 const choices=[...new Set([preferred,...(options.length?options:variants)].filter(Boolean))].slice(0,5);
 if(choices[0]&&!choices[0].context&&contexts[word])choices[0]={...choices[0],context:contexts[word]};
 const first=choices[0]||{};
 add('word',word,first.context||'',first.model||'',{focus:word,variants:choices});
}
export function viewCard(row,count=0){
 if(!row.variants?.length)return row;
 return {...row,...row.variants[count%row.variants.length]};
}
export const decks=Object.fromEntries(sections.map(s=>[s.key,bank.filter(c=>c.kind===s.key)]));
export const searchKey=row=>normalize([row.label,row.cue||'',row.model,row.context,row.group||'',row.area||'',...(row.variants||[]).map(e=>e.model)].join(' '));
