// Story-only entry point. The only interactions are those within the paper scenes.
import {makeTheatre} from './cinematic.js?v=suara-bersih-1';
import {campaign} from './campaign.js?v=suara-bersih-1';
import {createStorySound} from './story-sound.js?v=suara-bersih-1';

const $=id=>document.getElementById(id);
const menu=$('chapter-menu'), note=$('chapter-note'), intro=$('sound-intro');
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
const key='melaka-teater-v1', completed=new Set(), imgs={}, cues=[];
const sound=createStorySound(cues,msg=>{if($('audio-status').textContent!==msg)$('audio-status').textContent=msg});
let current=0;

try{
 const saved=JSON.parse(localStorage.getItem(key)||'[]');
 if(Array.isArray(saved))saved.filter(i=>Number.isInteger(i)&&i>=0&&i<campaign.length).forEach(i=>completed.add(i));
}catch{}

const theatre=makeTheatre(imgs,quiet,{
 sound,
 chapter(i){current=i;sound.prepare(i)},
 overlay:()=>menu.open||note.open||intro.open,
 seen(i){
  completed.add(i);
  try{localStorage.setItem(key,JSON.stringify([...completed]))}catch{}
  updateProgress();
 },
 chapters(i){
  sound.silence();
  $('chapter-list').replaceChildren(...campaign.map((act,j)=>{
   const button=document.createElement('button');
   button.type='button';
   const left=document.createElement('span'), name=document.createElement('b'), era=document.createElement('small'), mark=document.createElement('span');
   name.textContent=(j+1)+'. '+act.title;era.textContent=act.era+' · '+act.tag;
   left.append(name,era);
   mark.className='mark';mark.textContent=completed.has(j)?'Selesai ✓':j===i?'Sekarang':'Main →';
   button.append(left,mark);
   if(j===i)button.setAttribute('aria-current','step');
   button.onclick=()=>{menu.close();theatre.begin(j)};
   return button;
  }));
  updateProgress();menu.showModal();menu.scrollTop=0;
 },
 note(i){
  sound.silence();
  $('noteTitle').textContent=campaign[i].title;
  $('noteBody').textContent=campaign[i].note;
  note.showModal();note.scrollTop=0;
 }
});

function updateProgress(){
 $('progress').textContent=completed.size+' / '+campaign.length;
 $('chapters').setAttribute('aria-label','Pilih babak · '+completed.size+' daripada '+campaign.length+' selesai');
 $('chaptersProgress').textContent=completed.size===campaign.length?'Semua babak selesai. Pilih satu untuk main semula.':completed.size+' daripada '+campaign.length+' babak selesai';
}
$('close-menu').onclick=()=>menu.close();
$('close-note').onclick=()=>note.close();
function toggleSound(on){
 const result=sound.toggle(on,current), button=$('sound');
 button.setAttribute('aria-pressed',String(result));
 button.title=result?'Matikan suara':'Hidupkan suara';
}
function startWithSound(on){toggleSound(on);intro.close();$('cinema').focus({preventScroll:true})}
$('play-voice').onclick=()=>startWithSound(true);
$('play-silent').onclick=()=>startWithSound(false);
$('sound').onclick=()=>toggleSound($('sound').getAttribute('aria-pressed')!=='true');
intro.oncancel=e=>{e.preventDefault();startWithSound(false)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.silence();else sound.refocus()});
window.addEventListener('pagehide',sound.silence);
window.addEventListener('pageshow',sound.refocus);

function preload(name){
 return new Promise(resolve=>{
  const el=new Image();imgs[name]=el;el.onload=el.onerror=resolve;
  el.src='./assets/'+name+'.webp';
 })
}
function draw(t){theatre.frameTick(t);requestAnimationFrame(draw)}
async function launch(){
 const manifest=Promise.race([
  import('./audio-cues.js?v=suara-bersih-1').then(m=>m.cues).catch(()=>[]),
  new Promise(resolve=>setTimeout(()=>resolve([]),1800))
 ]).then(value=>{if(Array.isArray(value))cues.push(...value)});
 await Promise.all([manifest,...['alya','tebing-cardstock','parameswara','merchant','orang-laut'].map(preload)]);
 const next=campaign.findIndex((_,i)=>!completed.has(i));
 updateProgress();
 theatre.begin(Math.max(next,0));
 $('loading').hidden=true;
 intro.showModal();
 requestAnimationFrame(draw);
}
launch().catch(err=>{
 console.error('Melaka:',err);
 $('loadStatus').textContent='Cerita tidak dapat dibuka. Muat semula halaman untuk cuba lagi.';
});
