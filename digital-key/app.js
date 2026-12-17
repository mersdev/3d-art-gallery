import {story} from './story.js?v=paper-key-1';
import {buildStage} from './garage.js?v=paper-key-3';
import {createStorySound} from './sound.js?v=paper-key-1';

const $=id=>document.getElementById(id);
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const world=$('paper-world'),stage=buildStage(world,quiet),sheet=$('chapter-menu'),note=$('inspection'),intro=$('sound-intro');
const done=new Set(),cues=[],key='paper-key-progress-v1',notice=$('notice');
const sound=createStorySound(cues,s=>{if(notice.textContent!==s)notice.textContent=s});
const figure=['FLEET GARAGE','BOOKING DESK','DRIVER WALLET','PICKUP BAY','RETURN BAY'];
const gestures=['Tap the fleet server','Tap the rental pass','Tap the driver wallet','Tap the lock','Tap the driver wallet'];
const count=story.length;
let ch=0,phase='before',elapsed=0,time=0,paused=false,last=-1,unlockAt=0,model;

try{
 const saved=JSON.parse(localStorage.getItem(key)||'[]');
 if(Array.isArray(saved))saved.filter(i=>Number.isInteger(i)&&i>=0&&i<count).forEach(i=>done.add(i));
}catch{}

// These are disposable in-memory story states, not Digital Key credentials or real access commands.
// Opening a chapter starts from a clean fictional checkpoint, so replay and chapter jumps are safe.
function checkpoint(i){
 return {owner:i>0,grant:i>1?{from:9,to:17,unlock:true,start:true}:null,friend:i>2,clock:i===4?16:10.25,
   unlocked:false,started:false,revoked:false,retry:false,result:i===4?'Parked at return bay':'No access check yet'};
}
function check(kind){
 const r=model.grant;
 if(!r||!model.friend||model.revoked||model.clock<r.from||model.clock>=r.to||!r[kind]){
  model.result=(kind==='start'?'Start':'Unlock')+' denied';
  return false
 }
 if(kind==='start'&&!model.unlocked){model.result='Unlock the demo car first';return false}
 if(kind==='start'){model.started=true;model.result='Drive authorized'}
 else{model.unlocked=true;model.result='Entry authorized'}
 return true
}
function refreshProgress(){
 $('progress').textContent=done.size+' / '+count;
 $('chapters').setAttribute('aria-label','Chapters, '+done.size+' of '+count+' completed');
 $('menu-progress').textContent=done.size===count?'All chapters completed. Pick any chapter to replay it.':done.size+' of '+count+' chapters completed.';
}
function copy(line){if($('caption').textContent!==line)$('caption').textContent=line}
function showPrompt(){
 const c=story[ch], action=phase==='action', after=phase==='after',complete=phase==='done';
 $('shell').dataset.phase=phase;
 $('pause').hidden=action||complete;$('pause').textContent=paused?'Resume':'Pause';
 $('skip').hidden=action||complete;$('skip').textContent=after?'Skip to chapter end':'Skip to action';
 $('perform').hidden=!action;$('perform').textContent=ch===3&&model.unlocked?'Start simulation':c.action;
 $('prompt').hidden=!action;$('prompt').textContent=ch===3&&model.unlocked?'Tap the check to start':gestures[ch];
 $('inspect').hidden=!complete;
 $('retry').hidden=ch!==4||!after&&!complete;
 $('next').hidden=!complete;$('next').textContent=ch===count-1?'Finish · Chapters':'Next chapter →';
}
function updateBadge(){
 const m=model;
 const s=ch===0?(m.owner?'Owner Key on server':'No Owner Key'):
  ch===1?(m.grant?'Invitation sent':'Unlock + Start • 09:00–17:00'):
  ch===2?(m.friend?'Friend Key active':'Invitation pending'):
  ch===3?(m.started?'Drive authorized':m.unlocked?'Entry authorized':'Car locked'):
  m.retry?'Access denied':m.revoked?'Shared key terminated':'Car returned';
 $('figure-state').textContent=s;
}
function paint(){
 const f=phase==='done'?1:phase==='after'?Math.min(1,elapsed/1.1):0;
 const state={...model,unlockMotion:quiet?1:Math.min(1,Math.max(0,(time-unlockAt)/.5))};
 stage.paint(ch,state,phase,quiet&&phase!=='before'?1:f,time)
}
function begin(i,focus=true){
 sound.reset();
 ch=i;model=checkpoint(i);phase='before';elapsed=time=0;last=-1;paused=false;unlockAt=0;
 $('retry').textContent='Retry access';$('retry').removeAttribute('aria-label');
 sound.prepare(i);const c=story[i];
 $('eyebrow').textContent=String(i+1).padStart(2,'0')+' / '+String(count).padStart(2,'0')+'  ·  '+c.era.toUpperCase()+'  /  '+c.tag.toUpperCase();
 $('chapter-title').textContent=c.title;$('figure').textContent=figure[i];
 $('beats').replaceChildren(...story.map((_,n)=>{const l=document.createElement('i');if(n<=i)l.className='on';return l}));
 copy(c.before[0]);showPrompt();updateBadge();paint();
 if(focus)$('replay').focus({preventScroll:true});
}
function setPhase(p){
 phase=p;elapsed=0;last=-1;showPrompt();updateBadge();paint();
 if(p==='action')$('perform').focus({preventScroll:true});
 if(p==='done')$('next').focus({preventScroll:true});
}
function perform(){
 if(phase!=='action')return;
 if(ch===0)model.owner=true;
 if(ch===1){model.grant={from:9,to:17,unlock:true,start:true};model.result='Rental invitation sent'}
 if(ch===2){model.friend=true;model.result='Friend Key added'}
 if(ch===3){
  if(!model.unlocked){
   if(!check('unlock')){copy(model.result+'.');updateBadge();return}
   unlockAt=time;
   copy('Entry authorized. Now check if the key can start the car.');showPrompt();updateBadge();paint();return
  }
  if(!check('start')){copy(model.result+'.');updateBadge();return}
 }
 if(ch===4){model.revoked=true;model.result='Shared key terminated'}
 sound.reset();copy(story[ch].after[0]);setPhase('after');$('skip').focus({preventScroll:true});
}
function retry(){
 if(ch!==4||!model.revoked)return;
 check('unlock');model.retry=true;updateBadge();paint();
 $('retry').textContent='Retry again';$('retry').setAttribute('aria-label','Retry: access denied. Run the check again');
}
function skip(){
 if(phase==='action'){perform();return}
 if(phase==='done'){next();return}
 sound.reset();paused=false;
 if(phase==='before'){copy(story[ch].before[1]);setPhase('action');return}
 finish()
}
function finish(){
 if(!done.has(ch)){done.add(ch);try{localStorage.setItem(key,JSON.stringify([...done]))}catch{}refreshProgress()}
 copy(story[ch].after[1]);setPhase('done')
}
function next(){if(ch<count-1)begin(ch+1);else openChapters()}
function openChapters(){
 sound.silence();
 $('chapter-list').replaceChildren(...story.map((c,i)=>{
  const b=document.createElement('button'),name=document.createElement('span'),hint=document.createElement('small');
  b.type='button';name.textContent=(i+1)+'. '+c.title;
  hint.textContent=done.has(i)?'Completed ✓':i===ch?'Current':'Play →';
  if(i===ch)b.setAttribute('aria-current','step');
  b.append(name,hint);b.onclick=()=>{sheet.close();begin(i)};return b
 }));
 refreshProgress();sheet.showModal()
}
function inspect(){
 sound.silence();
 const rows=[
  ['Owner Key',model.owner?'Fleet server':'Not assigned'],
  ['Rental window',model.grant?'09:00–17:00 (demo)':'Not set'],
  ['Driver’s Friend Key',model.revoked?'Terminated':model.friend?'Active':model.grant?'Invited':'Not shared'],
  ['Demo vehicle',model.started?'Start allowed':model.unlocked?'Unlocked':'Parked / locked'],
  ['Last event',model.result]
 ];
 $('status-grid').replaceChildren(...rows.flatMap(([k,v])=>{const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=k;b.textContent=v;return [a,b]}));
 $('chapter-note').textContent=story[ch].note;note.showModal()
}
function chooseSound(on){
 const state=sound.toggle(on,ch);
 $('audio').setAttribute('aria-pressed',String(state));
 $('audio').title=state?'Turn sound off':'Turn sound on'
}
function startWith(on){chooseSound(on);intro.close();$('replay').focus({preventScroll:true})}
for(const x of document.querySelectorAll('[data-close]'))x.onclick=()=>x.closest('dialog').close();
$('play-voice').onclick=()=>startWith(true);$('play-silent').onclick=()=>startWith(false);intro.oncancel=e=>{e.preventDefault();startWith(false)};
$('audio').onclick=()=>chooseSound($('audio').getAttribute('aria-pressed')!=='true');
$('chapters').onclick=openChapters;$('inspect').onclick=inspect;
$('replay').onclick=()=>begin(ch);$('pause').onclick=()=>{paused=!paused;if(paused)sound.silence();last=-1;showPrompt()};
$('skip').onclick=skip;$('perform').onclick=perform;$('retry').onclick=retry;$('next').onclick=next;
world.addEventListener('click',e=>{if(phase==='action'&&stage.testTap(e))perform()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.silence();else sound.refocus();last=-1});
window.addEventListener('pagehide',sound.silence);
window.addEventListener('pageshow',sound.refocus);

function update(ms){
 requestAnimationFrame(update);
 if(last>=0&&ms-last<30)return;
 const dt=last<0?0:Math.max(0,Math.min(.15,(ms-last)/1000));last=ms;
 if(paused||sheet.open||note.open||intro.open||document.hidden){sound.silence();return}
 time+=dt;const c=story[ch];
 if(phase==='before'||phase==='after'){
  const t=sound.timing(ch,phase);
  elapsed=sound.advance(ch,phase,elapsed,dt);
  if(elapsed>=t.mark)copy(c[phase][1]);
  if(elapsed>=t.total){
   if(phase==='before')setPhase('action');else finish()
  }
 }
 if(phase==='action'||phase==='done')sound.interlude();
 paint()
}
function load(){
 // Source and audio are static repository assets. Missing audio leaves the full caption experience.
 const promise=import('./audio-cues.js?v=paper-key-1').then(m=>m.cues).catch(()=>[]);
 return Promise.race([promise,new Promise(resolve=>setTimeout(()=>resolve([]),1600))])
}
async function start(){
 const file=await load();if(Array.isArray(file))cues.push(...file);
 refreshProgress();
 const next=story.findIndex((_,i)=>!done.has(i));
 begin(Math.max(next,0),false);intro.showModal();requestAnimationFrame(update)
}
start().catch(e=>{notice.textContent='The scene did not load. Please reload to try again.';console.error('Paper Garage:',e)});
