import {bank,byId,decks,normalize} from './course-bank.js';
import {schedule} from './roadmap.js';
import {localDay} from './measurement.js';
export const ready=(rec,day=localDay())=>!rec||rec.day!==day&&rec.due<=day;
export const retained=(row,rec)=>!!rec&&rec.streak>=(row.kind==='verb'?row.variants.length:2);
export function counts(records,rows=bank,day=localDay()){
 let seen=0,due=0,done=0,today=0;
 for(const row of rows){
  const rec=records[row.id];if(!rec)continue;
  seen++;if(ready(rec,day))due++;if(retained(row,rec))done++;if(rec.day===day)today++;
 }
 return {seen,due,done,today,n:rows.length};
}
export function updated(old,grade,day=localDay()){
 if(![0,1,2].includes(grade)||!ready(old,day))return old;
 return {...schedule(old,grade,grade,day),day};
}
// Only explicit matching terms enter this signal. Never modify a Word Lab card.
export function priorities(words,review){
 const weights=new Map();
 for(const w of words){
  if(!w.studied)continue;
  const key=normalize(w.term);
  weights.set(key,w.last==='again'?5:w.last==='hard'||w.flagged?4:2);
 }
 for(const r of Object.values(review||{})){
  const {word,m}=r.c||{};
  if(!word?.term||!['speaking','writing'].includes(m))continue;
  const k=normalize(word.term);
  if(!r.streak)weights.set(k,6);
  else if(!weights.has(k))weights.set(k,1);
 }
 return weights;
}
const links=new Map();
function cues(row){
 if(links.has(row.id))return links.get(row.id);
 const keys=new Set([row.label,row.focus,row.detail].filter(Boolean).map(normalize));
 if(['work','life','pair','pv'].includes(row.kind)){
  // Invoice, accounts receivable, cash flow etc. can be part of a longer turn.
  for(const str of [row.group,row.detail,row.focus].filter(Boolean)){
   const bits=normalize(str).match(/[a-z]+(?:'[a-z]+)*/g)||[];
   for(let i=0;i<bits.length;i++){
    if(bits[i].length>3)keys.add(bits[i]);
    for(let n=2;n<=4&&i+n<=bits.length;n++)keys.add(bits.slice(i,i+n).join(' '));
   }
  }
 }
 links.set(row.id,[...keys]);return links.get(row.id);
}
export function linkScore(row,weights){
 if(!weights?.size)return 0;
 return Math.max(0,...cues(row).map(t=>weights.get(t)||0));
}
// Cycle new skills across sessions. Interleave groups so close paraphrases
// and five different turns at the same place do not appear back-to-back.
const order=['verb','reply','phrase','life','word','frame','pv','pair','sound','work'];
const ordered=Object.fromEntries(order.map(kind=>{
 const groups=new Map();
 for(const row of decks[kind]){
  const g=row.group||row.id;
  if(!groups.has(g))groups.set(g,[]);
  groups.get(g).push(row);
 }
 if(kind==='life'||kind==='work'){
  // Vary both the setting and the speech act across the first session.
  // Keep all five turns for each setting reachable over successive sets.
  const areas=new Map();
  for(const group of groups.values()){
   const k=group[0].area;
   if(!areas.has(k))areas.set(k,[]);
   areas.get(k).push(group);
  }
  const mixed=[];
  for(let i=0;mixed.length<groups.size;i++){
   for(const area of areas.values())if(area[i])mixed.push(area[i]);
  }
  return [kind,Array.from({length:5},(_,pass)=>mixed.map((g,i)=>g[(i+pass)%g.length])).flat()];
 }
 const result=[];
 for(let i=0;result.length<decks[kind].length;i++)for(const group of groups.values())if(group[i])result.push(group[i]);
 return [kind,result];
}));
const common='get take make give need want go think know see say tell do have be come work like can will should help look keep leave put call ask find feel mean use start check pay try day time today'.split(' ');
const baseOrder=new Map(common.map((w,i)=>[w,i]));
ordered.word.sort((a,b)=>(baseOrder.get(a.label)??100)-(baseOrder.get(b.label)??100));
export function planCourse(records,{kind='all',size=5,weights=new Map(),day=localDay(),onlyDue=false}={}){
 const pool=kind==='all'?bank:decks[kind]||[];
 const due=pool.filter(c=>records[c.id]&&ready(records[c.id],day))
  .sort((a,b)=>records[a.id].due.localeCompare(records[b.id].due)||records[a.id].score-records[b.id].score);
 if(onlyDue||due.length>=size)return due.slice(0,size).map(x=>x.id);
 const picked=due.slice(),used=new Set(picked.map(x=>normalize(x.label))),models=new Set(picked.map(x=>x.model));
 const groups=new Set(picked.map(x=>x.group).filter(Boolean));
 const score=c=>linkScore(c,weights);
 const add=c=>{picked.push(c);used.add(normalize(c.label));models.add(c.model);if(c.group)groups.add(c.group)};
 const eligible=c=>!records[c.id]&&!used.has(normalize(c.label))&&!models.has(c.model);
 const candidates=kind==='all'?order.flatMap(k=>ordered[k]):ordered[kind]||[];
 if(weights.size){
  const linked=candidates.filter(c=>eligible(c)&&score(c)>0).sort((a,b)=>score(b)-score(a));
  for(const c of linked){
   if(picked.length>=size||picked.length-due.length>=Math.ceil(size/4))break;
   if(eligible(c)&&!groups.has(c.group))add(c);
  }
 }
 const attempts=new Map(order.map(k=>[k,0]));
 for(const id of [...Object.keys(records),...picked.map(r=>r.id)]){
  const k=byId.get(id)?.kind;if(k)attempts.set(k,attempts.get(k)+1);
 }
 const kinds=kind==='all'?[...order].sort((a,b)=>attempts.get(a)-attempts.get(b)):[kind];
 const positions=new Map();
 let skipped=0;
 for(let i=0;picked.length<size&&skipped<kinds.length;i++){
  const k=kinds[i%kinds.length],list=ordered[k]||[];
  let n=positions.get(k)||0;
  while(n<list.length&&(!eligible(list[n])||groups.has(list[n].group)))n++;
  positions.set(k,n+1);
  if(n<list.length){add(list[n]);skipped=0}else skipped++;
 }
 if(picked.length<size)for(const c of candidates){
  if(picked.length>=size)break;
  if(eligible(c))add(c);
 }
 return picked.map(x=>x.id);
}
