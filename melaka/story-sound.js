// One dry narration source per beat. AudioContext is the clock while that source is playing.
const fallback={before:{mark:3.15,total:6.7},after:{mark:3.2,total:6.45}};
const version='?v=suara-bersih-1';
const safe=(fn)=>{try{fn()}catch{}};

export function createStorySound(cues,notice){
 let ctx=null,voiceBus=null,musicBus=null,enabled=false,music=null,musicOffset=0;
 let voice=null,resume=null,musicData=null;
 const loads=new Map(), W=window.AudioContext||window.webkitAudioContext;
 const now=()=>performance.now();
 function timing(index,beat){
  const pair=cues?.[index], first=beat==='after'?2:0, a=pair?.[first],b=pair?.[first+1];
  if(![a,b].every(x=>Array.isArray(x)&&Number.isFinite(x[0])&&Number.isFinite(x[1])&&x[0]>=0&&x[1]>x[0])||b[0]<a[1]-.04)return fallback[beat];
  const next=first===0&&Number.isFinite(pair[2]?.[0])?pair[2][0]:Infinity;
  if(Number.isFinite(next)&&next<b[1]-.05)return fallback[beat];
  const end=Math.max(b[1],Math.min(b[1]+.065,next-.025));
  return {from:a[0],end,mark:b[0]-a[0],total:Math.max(fallback[beat].total,end-a[0]+.32)};
 }
 function load(path){
  const item={buffer:null,failed:false,start:now()};
  fetch(path+version).then(r=>{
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
 function stopVoice(savePosition=false){
  if(!voice)return;
  if(savePosition)resume={key:voice.key,at:voice.offset+Math.max(0,ctx.currentTime-voice.start)};
  // Always disconnect synchronously before allowing another source, even if this one
  // has just ended or its queued audio callback hasn't fired.
  if(voice.source){
   safe(()=>voice.source.stop());voice.source.disconnect();voice.gain.disconnect()
  }
  voice=null;
 }
 function stopMusic(){
  if(!music)return;
  musicOffset=(music.offset+Math.max(0,ctx.currentTime-music.start))%music.source.buffer.duration;
  safe(()=>music.source.stop());music.source.disconnect();music=null;
 }
 function silence(){stopVoice(true);stopMusic()}
 function reset(){stopVoice();stopMusic();resume=null;notice('')}
 function toggle(on,i){
  enabled=on;notice('');
  if(!on){silence();return false}
  if(!W){notice('Pelayar ini tidak menyokong audio. Cerita boleh diteruskan dengan sari kata.');return enabled=false}
  try{
   if(!ctx){
    ctx=new W();
    musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(ctx.destination);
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
 function advance(i,beat,elapsed,dt){
  if(!ctx||!enabled)return elapsed+dt;
  // Backing plays only when readers are making a choice or have finished the scene.
  // No music, reverb, duplicate <audio> element, or post-processing under the words.
  stopMusic();prepare(i);
  const item=loads.get(i),t=timing(i,beat),buffer=item?.buffer;
  if(!buffer||t.from===undefined){
   if((item?.failed||!item)&&ctx.state==='running')notice('Narasi babak ini tidak tersedia. Ikuti cerita melalui sari kata.');
   return elapsed===0&&item&&!item.failed&&now()-item.start<1800?elapsed:elapsed+dt
  }
  if(ctx.state!=='running')return voice?elapsed:elapsed+dt;
  notice('');
  const key=i+':'+beat;
  if(voice?.key===key)return Math.max(elapsed,voice.offset+Math.max(0,ctx.currentTime-voice.start));
  stopVoice();
  const offset=resume?.key===key?Math.max(elapsed,resume.at):elapsed;
  resume=null;
  const start=ctx.currentTime, sourceOffset=t.from+offset;
  const duration=Math.min(t.end,buffer.duration)-sourceOffset;
  voice={key,offset,start,source:null,gain:null};
  // Keep the clock after the source naturally ends; never restart it on slow frames.
  if(duration>.035){
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffer;gain.gain.value=0;source.connect(gain);gain.connect(voiceBus);
   gain.gain.linearRampToValueAtTime(1,start+.012);
   gain.gain.setValueAtTime(1,start+Math.max(.013,duration-.016));
   gain.gain.linearRampToValueAtTime(0,start+duration);
   voice.source=source;voice.gain=gain;
   source.start(start,sourceOffset,duration)
  }
  return offset
 }
 function interlude(){
  stopVoice();resume=null;
  if(!enabled||ctx?.state!=='running'||!musicData?.buffer||music)return;
  const source=ctx.createBufferSource(), start=ctx.currentTime;
  source.buffer=musicData.buffer;source.loop=true;
  musicBus.gain.cancelScheduledValues(start);
  musicBus.gain.setValueAtTime(0,start);
  musicBus.gain.linearRampToValueAtTime(.19,start+.14);
  source.connect(musicBus);music={source,offset:musicOffset,start};
  source.start(start,musicOffset)
 }
 function refocus(){if(enabled&&ctx?.state!=='running')ctx?.resume().catch(()=>{});}
 return {toggle,timing,prepare,advance,interlude,silence,reset,refocus};
}
