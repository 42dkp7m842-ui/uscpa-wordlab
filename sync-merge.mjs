export function mergeLearning(base, local, remote, preference = 'local', scope = '') {
  const missing = Symbol("missing"), conflicts = [], reviewMerges = [];
  const obj = x => x !== missing && x !== null && typeof x === "object" && !Array.isArray(x);
  const own = (x,k) => obj(x) && Object.prototype.hasOwnProperty.call(x,k) ? x[k] : missing;
  const stable = v => v === missing ? "~missing" : Array.isArray(v) ? "["+v.map(stable).join(",")+"]" : obj(v) ? "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+stable(v[k])).join(",")+"}" : JSON.stringify(v);
  const eq = (a,b) => stable(a)===stable(b);
  const idArray = x => Array.isArray(x) && x.every(v=>obj(v)&&typeof v.id==="string") && new Set(x.map(v=>v.id)).size===x.length;
  const mapArray = x => Object.fromEntries(x.map(v=>[v.id,v]));
  // Merge review events as a multiset, retaining independent events and the existing 250-event limit.
  const unionEvents=(l,r)=>{const a=new Map(),c=new Map();for(const x of l){const k=stable(x);if(!a.has(k))a.set(k,[]);a.get(k).push(x)}for(const x of r){const k=stable(x);if(!c.has(k))c.set(k,[]);c.get(k).push(x)}return [...new Set([...a.keys(),...c.keys()])].flatMap(k=>{const x=a.get(k)||[],y=c.get(k)||[];return x.length>=y.length?x:y}).sort((x,y)=>(typeof x==="number"?x:x.at)-(typeof y==="number"?y:y.at)||stable(x).localeCompare(stable(y)))};
  const scheduleKeys=new Set(["reps","interval","due","updated","last","fsrs"]);
  const countKeys=new Set(["againCount","hardCount"]);
  const validLog=x=>Array.isArray(x)&&x.every(e=>obj(e)&&Number.isFinite(e.at)&&["again","hard","good"].includes(e.rating));
  const validSchedule=x=>obj(x)&&Number.isFinite(x.updated)&&Number.isFinite(x.due)&&Number.isFinite(x.interval)&&Number.isFinite(x.reps)&&["again","hard","good"].includes(x.last)&&validLog(x.fsrsLog)&&x.fsrsLog.some(e=>e.at===x.updated&&e.rating===x.last);
  const recurse = (b,l,r,path) => {
    if(eq(l,r))return l;
    if(eq(b,l))return r;
    if(eq(b,r))return l;
    // When a retired card is concurrently edited on another device, keep the edited
    // source long enough for Word Lab's archive-aware reconciliation to fold it in.
    if(scope==="uscpa"&&((path.length===4&&path[0]==="state"&&path[1]==="words"&&path[2]==="byId")||(path.length===3&&path[0]==="state"&&path[1]==="progress"))){
      const id=path.at(-1);
      const archived=(l===missing?local:r===missing?remote:null)?.state?.duplicateArchive;
      const record=archived&&Object.prototype.hasOwnProperty.call(archived,id)?archived[id]:null;
      const survivor=l===missing?r:r===missing?l:missing;
      if(record?.targetId&&obj(survivor)&&record.targetId!==id){
        const sourceState=l===missing?local.state:remote.state;
        if(sourceState.words?.some(w=>w.id===record.targetId))return survivor;
      }
    }
    // Review scheduling fields belong to one review snapshot, never merge them field-by-field.
    if(scope==="uscpa"&&path.length===3&&path[0]==="state"&&path[1]==="progress"&&validSchedule(l)&&validSchedule(r)&&(obj(b)||b===missing)&&l.updated!==r.updated){
      const winner=l.updated>r.updated?l:r;
      const result=Object.create(null);
      for(const k of new Set([...Object.keys(l),...Object.keys(r),...(obj(b)?Object.keys(b):[])])){
        let v;
        if(scheduleKeys.has(k))v=own(winner,k);
        else if(k==="fsrsLog")v=unionEvents(l.fsrsLog,r.fsrsLog).slice(-250);
        else if(k==="missDates"&&[own(l,k),own(r,k),own(b,k)].every(x=>x===missing||Array.isArray(x)&&x.every(Number.isFinite))){
          v=unionEvents(Array.isArray(l[k])?l[k]:[],Array.isArray(r[k])?r[k]:[]).filter(t=>t>=winner.updated-30*86400000);
        }else if(countKeys.has(k)){
          const bv=b===missing?0:(b[k]??0),lv=l[k]??0,rv=r[k]??0;
          if([bv,lv,rv].every(x=>Number.isSafeInteger(x)&&x>=0)&&lv>=bv&&rv>=bv){
            const baselineLog=validLog(b?.fsrsLog)?b.fsrsLog:[];
            const rating=k==="againCount"?"again":"hard";
            const count=x=>x.filter(e=>e.rating===rating).length;
            const mergedLog=unionEvents(l.fsrsLog,r.fsrsLog);
            const common=count(l.fsrsLog)+count(r.fsrsLog)-count(mergedLog);
            const overlap=Math.max(0,common-count(baselineLog));
            v=Math.max(lv,rv,bv+(lv-bv)+(rv-bv)-overlap);
          }else v=recurse(own(b,k),own(l,k),own(r,k),path.concat(k));
        }else v=recurse(own(b,k),own(l,k),own(r,k),path.concat(k));
        if(v!==missing)result[k]=v;
      }
      reviewMerges.push(path.join("."));
      return result;
    }
    // Ambiguous concurrent review states are resolved as whole records, not mixed schedules.
    if(scope==="uscpa"&&path.length===3&&path[0]==="state"&&path[1]==="progress"&&obj(l)&&obj(r)){
      conflicts.push(path.join("."));return preference==="remote"?r:l;
    }
    if(obj(l)&&obj(r)&&(obj(b)||b===missing)){
      const result=Object.create(null);
      for(const k of new Set([...Object.keys(l),...Object.keys(r),...(obj(b)?Object.keys(b):[])])){
        const v=recurse(own(b,k),own(l,k),own(r,k),path.concat(k));
        if(v!==missing)result[k]=v;
      }
      return result;
    }
    // Independent speaking cards use stable IDs. An older backup can predate
    // the entire collection. Keep other arrays (e.g. a session queue) intact.
    if(scope==='fluency'&&path.join('.')==='state.roleplay.cards'&&(b===missing||idArray(b))&&idArray(l)&&idArray(r)){
      const merged=recurse(mapArray(b===missing?[]:b),mapArray(l),mapArray(r),path.concat('byId'));
      return Object.values(merged);
    }
    // Vocabulary arrays also have ID-keyed, order-independent records.
    if(["words","phrases"].includes(path.at(-1))&&idArray(b)&&idArray(l)&&idArray(r)){
      const merged=recurse(mapArray(b),mapArray(l),mapArray(r),path.concat("byId"));
      return Object.values(merged);
    }
    // Keep concurrent history additions only when both extend the same exact base.
    if(["logs","log","fsrsLog","measurements","exams","toeicScores"].includes(path.at(-1))&&Array.isArray(b)&&Array.isArray(l)&&Array.isArray(r)&&l.length>=b.length&&r.length>=b.length&&b.every((v,i)=>eq(v,l[i])&&eq(v,r[i]))){
      const left=l.slice(b.length),right=r.slice(b.length);
      // Legacy logs may lack event IDs. Equal suffix events may be separate reviews.
      // Preserve both copies rather than discard; identical full lists handled above.
      return b.concat(left,right);
    }
    conflicts.push(path.join(".")||"(root)");
    return preference==='remote'?r:l;
  };
  return {value:recurse(base,local,remote,[]),conflicts,reviewMerges};
}

// Study queue and cursor describe a device's current UI, not its learning history.
const sessionKeys = ['uscpa-wordlab-study-session-v2','uscpa-wordlab-study-contexts-v3'];
export function projectForSync(scope, value) {
  if(scope!=='uscpa'||!value?.extras)return value;
  const extras={...value.extras};for(const k of sessionKeys)delete extras[k];
  return {...value,extras};
}
export function withDeviceSession(scope, target, current) {
  if(scope!=='uscpa')return target;
  const value=projectForSync(scope,target),extras={...value.extras};
  for(const k of sessionKeys)if(Object.prototype.hasOwnProperty.call(current.extras,k))extras[k]=current.extras[k];
  return {...value,extras};
}
