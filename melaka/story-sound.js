// One narration buffer per chapter preserves alignment and keeps sound in its own lane.
const fallback={before:{mark:3.85,total:7.85},after:{mark:4.13,total:8.5}};
const safe=(fn)=>{try{fn()}catch{}};
export function createStorySound(cues,notice){
 let ctx=null,voiceBus=null,musicBus=null,enabled=false,music=null,musicOffset=0,voice=null,musicData=null,ducked=false;
 const loads=new Map(), W=window.AudioContext||window.webkitAudioContext;
 const now=()=>performance.now();
 function timing(index,beat){
  const pair=cues?.[index], first=beat==='after'?2:0, a=pair?.[first],b=pair?.[first+1];
  if(![a,b].every(x=>Array.isArray(x)&&Number.isFinite(x[0])&&Number.isFinite(x[1])&&x[1]>x[0])||b[0]<a[1]-.04)return fallback[beat];
  const limit=first===0&&pair[2]?.[0]>b[1]?pair[2][0]:Infinity;
  return {from:a[0],end:Math.min(b[1]+.05,limit-.025),
          mark:b[0]-a[0],total:Math.max(fallback[beat].total,b[1]-a[0]+.55)};
 }
 function load(path){
  const item={buffer:null,failed:false,start:now()};
  fetch(path).then(r=>{
   if(!r.ok)throw Error('Sound unavailable');
   return r.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data)).then(buffer=>{item.buffer=buffer},()=>{item.failed=true});
  return item;
 }
 function prepare(i){
  if(!ctx||!enabled)return;
  if(!musicData)musicData=load('./assets/audio/music.mp3');
  if(!loads.has(i)&&timing(i,'before').from!==undefined){
   loads.set(i,load('./assets/audio/narration-'+String(i+1).padStart(2,'0')+'.mp3'));
  }
 }
 function stopVoice(){
  if(!voice)return;
  safe(()=>voice.source.stop());
  voice.source.disconnect();voice.gain.disconnect();voice=null;
 }
 function stopMusic(){
  if(!music||!ctx)return;
  musicOffset=(music.offset+ctx.currentTime-music.start)%music.source.buffer.duration;
  safe(()=>music.source.stop());music.source.disconnect();music=null;
 }
 function silence(){stopVoice();stopMusic()}
 function toggle(on,i){
  enabled=on;notice('');
  if(!on){silence();return false}
  if(!W){notice('Pelayar ini tidak menyokong audio. Cerita boleh diteruskan dengan sari kata.');return enabled=false}
  try{
   if(!ctx){
    ctx=new W();
    musicBus=ctx.createGain();musicBus.gain.value=.26;musicBus.connect(ctx.destination);
    voiceBus=ctx.createGain();voiceBus.gain.value=.95;voiceBus.connect(ctx.destination)
   }
   ctx.resume().catch(()=>{if(enabled)notice('Audio tidak dapat dimainkan. Cerita boleh diteruskan dengan sari kata.')});
   prepare(i);
   return true
  }catch{
   notice('Audio tidak dapat dimainkan. Cerita boleh diteruskan dengan sari kata.');
   return enabled=false
  }
 }
 function holding(i){
  const item=loads.get(i);
  return enabled&&item&&!item.failed&&!item.buffer&&now()-item.start<2200;
 }
 function sync(i,beat,elapsed,blocked=false){
  if(!enabled||!ctx||blocked){
   silence();return
  }
  prepare(i);
  if(ctx.state!=='running')return;
  const item=loads.get(i),t=beat&&timing(i,beat),buffer=item?.buffer;
  if(item?.failed||(!item&&beat)){
   notice('Narasi babak ini tidak tersedia. Ikuti cerita melalui sari kata.')
  }else if(item?.buffer)notice('');
  if(musicData?.buffer&&!music){
   const source=ctx.createBufferSource();source.buffer=musicData.buffer;source.loop=true;
   source.connect(musicBus);music={source,offset:musicOffset,start:ctx.currentTime};
   source.start(0,musicOffset)
  }
  const offset=(t?.from??0)+elapsed,end=buffer&&Math.min(t?.end??0,buffer.duration);
  const speaking=Boolean(t&&buffer&&end-offset>.035);
  const fade=ctx.currentTime;
  if(music&&speaking!==ducked){
   ducked=speaking;musicBus.gain.setTargetAtTime(speaking ? .18 : .26,fade,.18)
  }
  if(!speaking){stopVoice();return}
  if(voice&&voice.index===i&&voice.beat===beat&&Math.abs(voice.start+offset-voice.offset-fade)<.31)return;
  stopVoice();
  const source=ctx.createBufferSource(),gain=ctx.createGain(), dur=end-offset;
  source.buffer=buffer;gain.gain.value=0;source.connect(gain);gain.connect(voiceBus);
  gain.gain.linearRampToValueAtTime(1,fade+.018);
  gain.gain.setValueAtTime(1,fade+Math.max(.02,dur-.025));
  gain.gain.linearRampToValueAtTime(0,fade+Math.max(.022,dur));
  voice={source,gain,index:i,beat,offset,start:fade};
  source.start(fade,offset,dur);
 }
 function refocus(){if(enabled&&ctx?.state==='suspended')ctx.resume().catch(()=>{});}
 return {toggle,timing,prepare,holding,sync,silence,refocus};
}
