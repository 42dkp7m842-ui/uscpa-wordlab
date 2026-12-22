// Audio remains in memory. Measuring the start of an answer does not require
// a transcript. A level detector cannot distinguish all noises from speech.
const Audio=()=>window.AudioContext||window.webkitAudioContext;
const synth=()=>window.speechSynthesis;
export const canTime=()=>!!(Audio()&&navigator.mediaDevices?.getUserMedia&&synth()&&window.SpeechSynthesisUtterance);
const median=a=>{
  if(!a.length)return null;
  const v=[...a].sort((x,y)=>x-y),i=v.length>>1;
  return v.length%2?v[i]:(v[i]+v[i-1])/2;
};
const seconds=n=>(n/1000).toFixed(1);
export function latencyStats(log,key='delayMs'){
  const grade=key==='delayMs'?'first':'second';
  const measured=log.filter(x=>x[grade]===2&&Number.isFinite(x[key])&&x[key]>=120&&x[key]<=12000);
  const items=measured.map(x=>x[key]);
  return {n:items.length,recent:median(items.slice(-5)),prior:items.length>=10?median(items.slice(-10,-5)):null};
}
export function latencyPanel(log){
  const rows=[['delayMs','最初の一言'],['secondMs','別の場面での一言'],['followMs','追加の質問への返答']].map(([key,label])=>{
    const {n,recent,prior}=latencyStats(log,key);
    return n?'<div class="voice-row"><span>'+label+'</span><strong>'+seconds(recent)+' 秒</strong>'+
      '<small>直近'+Math.min(5,n)+'件の中央値'+(prior==null?'':' ／ その前の5件 '+seconds(prior)+'秒')+'</small></div>':'';
  }).join('');
  return '<div class="voice-summary"><b>話し始めるまで</b>'+
    (rows||'<p>「Listen &amp; time」で計測し、ヒントなしで自力評価した記録がここに表示されます。</p>')+
    '<small>相手の音声が終わってから、マイクで声らしい音を検出するまでの目安。周囲の音や端末にも左右されます。到達判定には含みません。</small></div>';
}
const rms=values=>{let sum=0;for(const v of values)sum+=v*v;return Math.sqrt(sum/values.length)};
export function detector(noise){
  const gate=Math.max(.012,noise*3.4);
  let start=0,last=0;
  return (ms,level)=>{
    if(ms<120||ms>12000||level<gate){start=0;return null}
    if(!start||ms-last>90)start=ms;
    last=ms;return ms-start>=80?Math.round(start):null;
  };
}
// Calibrate the room first. Only the speech end event starts the clock.
export function createTimer(){
  let active=null;
  function cancel(){
    if(!active)return;
    const a=active;active=null;
    clearTimeout(a.timeout);cancelAnimationFrame(a.frame);
    a.input?.getTracks().forEach(t=>t.stop());
    a.ctx?.close().catch(()=>{});
    if(a.talking)synth()?.cancel();
    a.button.textContent='Listen & time';
    a.status.textContent='';
  }
  async function begin(button,line,onResult){
    if(active){cancel();return}
    const status=button.closest('.timing').querySelector('[role=status]');
    const a=active={button,status},valid=()=>active===a&&button.isConnected&&!document.hidden;
    button.textContent='Cancel';status.textContent='Allow the mic. Stay quiet for a moment.';
    const end=(msg,ms)=>{
      if(a!==active)return;
      cancel();status.textContent=msg;
      if(ms!=null)onResult(ms);
    };
    const fail=()=>end('No time saved. You can still practice without a timer.');
    a.timeout=setTimeout(fail,20000);
    try{
      document.querySelectorAll('.talk audio').forEach(x=>x.pause());
      synth().cancel();
      const ctx=a.ctx=new (Audio())();
      await ctx.resume();if(!valid())return fail();
      const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
      if(!valid()){input.getTracks().forEach(t=>t.stop());return fail()}
      a.input=input;
      const monitor=ctx.createAnalyser();monitor.fftSize=1024;
      const source=a.source=ctx.createMediaStreamSource(input);source.connect(monitor);
      const samples=new Float32Array(monitor.fftSize),noise=[],began=performance.now();
      const level=()=>{monitor.getFloatTimeDomainData(samples);return rms(samples)};
      function sample(){
        if(!valid())return fail();
        noise.push(level());
        if(performance.now()-began<430){a.frame=requestAnimationFrame(sample);return}
        const room=median(noise);
        if(room>.06)return end('Too much background sound. Try a quieter place.');
        const detect=detector(room);
        const u=new SpeechSynthesisUtterance(line);u.lang='en-US';u.rate=1;
        a.talking=true;status.textContent='Listen…';
        clearTimeout(a.timeout);a.timeout=setTimeout(fail,22000);
        u.onerror=fail;
        u.onend=()=>{
          if(!valid()||ctx.state!=='running')return fail();
          a.talking=false;const start=performance.now();
          status.textContent='Your turn. Speak now.';
          clearTimeout(a.timeout);a.timeout=setTimeout(()=>end('No clear start detected. Try again.'),12100);
          const read=()=>{
            if(!valid())return fail();
            const ms=detect(performance.now()-start,level());
            if(ms!==null)return end('Voice detected · '+seconds(ms)+' s. Keep going.',ms);
            a.frame=requestAnimationFrame(read);
          };
          a.frame=requestAnimationFrame(read);
        };
        synth().speak(u);
      }
      sample();
    }catch{fail()}
  }
  return {begin,cancel,busy:()=>active!==null};
}

// Estimate relative pitch in voiced windows, never a correctness score.
// The first strong autocorrelation peak avoids most octave errors.
function pitch(frame,rate){
  const low=Math.ceil(rate/410),high=Math.floor(rate/78);
  let peak=0,lag=0;
  for(let k=low;k<=high;k++){
    let sum=0,a=0,b=0;
    for(let i=0;i<frame.length-k;i++){
      const x=frame[i],y=frame[i+k];sum+=x*y;a+=x*x;b+=y*y;
    }
    const score=sum/Math.sqrt(a*b||1);
    if(score>peak){peak=score;lag=k}
    else if(peak>.7&&score<peak-.025)break;
  }
  return peak>.62?rate/lag:0;
}
export function profile(samples,sampleRate){
  const skip=Math.max(1,Math.floor(sampleRate/8000)),rate=sampleRate/skip;
  const width=Math.round(rate*.04),frames=[];
  const frame=new Float32Array(width);
  for(let i=0;i+width*skip<=samples.length;i+=width*skip){
    for(let j=0;j<width;j++)frame[j]=samples[i+j*skip];
    const power=rms(frame);frames.push(power>.007?pitch(frame,rate):0);
  }
  const voiced=frames.filter(x=>x>0);
  if(voiced.length<6)return null;
  const first=frames.findIndex(Boolean),last=frames.findLastIndex(Boolean);
  const track=frames.slice(first,last+1),center=median(voiced);
  let pauses=0,silence=0;
  for(const v of track){if(v)silence=0;else if(++silence===10)pauses++}
  const relative=track.map((v,i)=>{
    if(!v)return null;
    const smoothed=median(track.slice(Math.max(0,i-1),i+2).filter(Boolean));
    return Math.max(-9,Math.min(9,12*Math.log2(smoothed/center)));
  });
  const end=relative.slice(-12).filter(x=>x!==null);
  const change=median(end.slice(-3))-median(end.slice(0,3));
  return {relative,pauses,ending:end.length<6?'':change>1.5?'rising':change< -1.5?'falling':'fairly level'};
}
export function chart(data){
  if(!data)return '<small>Not enough clear speech for a pitch trace.</small>';
  let gap=true;
  const path=data.relative.map((p,i)=>{
    if(p===null){gap=true;return ''}
    const point=(gap?'M':'L')+(i*300/(data.relative.length-1)).toFixed(1)+' '+(34-p*3.4).toFixed(1);
    gap=false;return point;
  }).join(' ');
  return '<div class="pitch"><b>Your pitch</b><svg viewBox="0 0 300 68" aria-hidden="true"><path d="M0 34H300" stroke="currentColor" opacity=".18"/><path d="'+path+'" fill="none" stroke-width="2.5" stroke="currentColor" stroke-linecap="round"/></svg><small>'+
    (data.ending?'Ending · '+data.ending+'<br>':'')+'Gaps of 0.4 s or more · '+data.pauses+'<br>Rough pitch estimate. Different answers can sound natural.</small></div>';
}
export async function inspectClip(blob){
  if(!Audio())return null;
  const ctx=new (Audio())();
  try{
    const buffer=await ctx.decodeAudioData(await blob.arrayBuffer());
    return profile(buffer.getChannelData(0),buffer.sampleRate);
  }finally{await ctx.close().catch(()=>{})}
}
