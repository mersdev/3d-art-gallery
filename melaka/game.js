import {WalkField,Spring} from './paper-motion.mjs';
import {makeTheatre} from './cinematic.js?v=teater-2';
import {campaign} from './campaign.js';
import {primePapers,createPaperWorld} from './paper-world.js';
const $=id=>document.getElementById(id),el=$('world'),g=el.getContext('2d',{alpha:false}),info=window.MELAKA_STORIES;
const artNames=['sungai','pelabuhan','pasar','istana','utusan','sunyi','pelayaran','warisan'],imgs={},keys=new Set(),joy={x:0,z:0};
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const spacing=640, left=-420,right=spacing*7+430,far=-460;
const spine=x=>10*Math.sin(x/185)+8*Math.sin(x/427),shore=x=>90+26*Math.sin(x/181)+18*Math.sin(x/63);
const locations=[
 ['Rumah bertiang','Buka pintu','Lantai terangkat memberi ruang di bawah rumah. Petempatan sungai dan pengangkutan air penting dalam cerita pengasasan Melaka.','house'],
 ['Gudang dagang','Buka gudang','Gudang menyimpan barang sebelum ia dijual atau dibawa menaiki kapal lain.','red'],
 ['Gerai timbang','Buka bidai','Kain, seramik dan rempah bertukar tangan. Timbangan membantu pembeli dan penjual bersetuju tentang sukatan.','market'],
 ['Balai istana','Buka balai','Tadbir urus Melaka merangkumi peranan sultan dan pembesar serta undang-undang di darat dan di laut.','hall'],
 ['Balai utusan','Selak pintu','Utusan menghubungkan kerajaan. Melaka mempunyai hubungan diplomatik dengan China pada zaman Ming.','hall'],
 ['Gudang sunyi','Selak pintu','Pada 1511 pusat pemerintahan kesultanan di kota Melaka berakhir, namun kisah kesultanan Melayu tidak terhenti.','red'],
 ['Pondok nakhoda','Buka pintu','Kesultanan Johor Riau muncul kemudian dengan pusat pemerintahannya sendiri.','house'],
 ['Rumah warisan','Buka arkib','Bangunan di Melaka berasal daripada zaman yang berlainan. Senarai UNESCO Melaka dan George Town bermula pada 2008.','gate']
];
const boatNotes=['Perahu menghubungkan muara dengan petempatan di tebing. Orang Laut mengenali selat dan pesisir.','Angin monsun bermusim membantu menentukan bila kapal dagang boleh berlepas.','Kapal membawa barangan seperti seramik dan kain ke pelabuhan Melaka.','Aturan pelayaran dan tanggungjawab di atas kapal dihuraikan dalam Undang-Undang Laut Melaka.','Perjalanan laut juga membawa utusan dan berita dari kerajaan lain.','Penguasaan Portugis ke atas kota pada 1511 tidak memutuskan kesinambungan kesultanan Melayu.','Bentan dan Kampar muncul dalam kisah perpindahan Sultan Mahmud Shah.','Sungai masih membantu kita membaca bentuk dan perkembangan bandar Melaka.'];
const crateNotes=['Peta petempatan ialah lakaran belajar. Rupa kota Melaka sekitar 1400 tidak dapat dipastikan daripada cerita sahaja.','Barang disimpan sementara apabila kapal menunggu bekalan atau musim pelayaran yang sesuai.','Barang dagangan bukan semuanya berasal dari Melaka. Pelabuhan menghubungkan pasar jauh.','Hukum Kanun Melaka dan Undang-Undang Laut Melaka ialah dua naskhah berbeza.','Surat ini lambang hubungan diplomatik, bukan salinan surat asal.','Catatan 1511 menandai perubahan kuasa di kota Melaka.','Kota Kara di Pekan Tua menjadi pusat awal Kesultanan Johor Riau.','Poskad ini mengingatkan kita bahawa warisan bandar datang daripada banyak zaman.'];
const palmNotes=['Pokok kertas ini mengingatkan kita pada kisah pelanduk dan pokok melaka dalam tradisi. Pohon ini tidak dimaksudkan sebagai gambaran botani pokok melaka.','Perhatikan angin pada daun. Angin bermusim turut menjadi petunjuk bagi pelaut.','Berteduh dan bayangkan pelbagai bahasa yang boleh kamu dengar di pasar.','Bukan semua bangunan dalam bab ini tinggal hingga hari ini. Balai kertas ialah tafsiran seni.','Tebing ialah ruang pertemuan; berita dan kepercayaan juga bergerak bersama manusia.','Perhatikan perjalanan kamu. Kota dan kerajaan yang berpindah bukan perkara yang sama.','Cari arah air: sungai turut menghubungkan pusat kerajaan di tempat lain.','Warisan turut melibatkan cara manusia menjaga ruang yang dikongsi.'];
const world={sites:[],stops:[],props:[],shore,spine};
function and(o){o.open=0;o.target=0;o.spring=new Spring({value:0,hz:2.6,zeta:.86});world.props.push(o);return o}
for(let i=0;i<8;i++){
 const x=i*spacing,z=-122+spine(x),[title,action,fact,style]=locations[i], dock={dx:i===0?148:160,end:shore(x+(i===0?148:160))+73};
 world.sites.push({x,z,dock});
 world.stops.push(and({id:'jejak-'+i,type:'story',i,x:x+24,z:spine(x)+7,ax:x+24,az:spine(x)+30,title:info[i].short,action:'Buka kisah',tagY:113,hw:22,h:96}));
 and({id:'rumah-'+i,type:'building',i,x:x-17,z,w:style==='hall'?173:style==='market'?147:126,dep:style==='hall'?111:91,style,ax:x-17,az:z+83,title,action,fact,tagY:style==='hall'?183:141,hw:90,h:161});
 and({id:'balai-'+i,type:'building',i,x:x+285,z:z-96,w:106,dep:80,style:i%2?'house':'market',ax:x+285,az:z-34,title:i%2?'Rumah kecil':'Gerai kecil',action:i%2?'Buka pintu':'Buka bidai',fact:i%2?fact:crateNotes[i],tagY:123,hw:65,h:133});
 and({id:'perahu-'+i,type:'boat',i,x:x+dock.dx+47,z:dock.end-13,w:124,ax:x+dock.dx,az:dock.end-17,title:i%2?'Kapal dagang':'Perahu di jeti',action:'Naikkan layar',off:'Turunkan layar',fact:boatNotes[i],tagY:113,hw:67,h:94});
 and({id:'peti-'+i,type:'crate',i,x:x-145,z:spine(x)+54,ax:x-144,az:spine(x)+22,title:'Peti dagang',action:'Buka peti',fact:crateNotes[i],tagY:68,hw:26,h:56});
 for(const [j,ox,oz,sz] of [[0,-205,-58,1.1],[1,140,-185,1.03],[2,222,-325,1.31],[3,-148,-312,1.17],[4,327,51,.9]]){
  const X=x+ox,Z=oz+spine(x);
  and({id:'pokok-'+i+'-'+j,type:'palm',i,x:X,z:Z,scale:sz,ax:X,az:Z+(j===4?-25:25),title:'Pokok tebing',action:'Selak daun',fact:palmNotes[i],tagY:sz*98+15,hw:64*sz,h:sz*109});
 }
}
const walk=new WalkField({step:4,radius:9});
walk.block((x,z)=>x<left||x>right||z<far||z>shore(x));
for(const {x,dock} of world.sites){const cx=x+dock.dx;walk.add({heightAt:(x,z)=>Math.abs(x-cx)<35&&z>=shore(cx)-17&&z<dock.end?1:null})}
for(const o of world.props){
 if(o.type==='building'){
  const l=o.x-o.w/2,r=o.x+o.w/2,k=o.z-o.dep/2,f=o.z+o.dep/2;
  walk.block((x,z)=>x>l&&x<r&&z>k&&z<f);
 }
 if(o.type==='palm')walk.solid(o.x,o.z,8);
 if(o.type==='crate')walk.block((x,z)=>Math.abs(x-o.x)<23&&Math.abs(z-o.z)<10)
}
const hero={x:-112,y:0,z:10},camera={x:hero.x,z:hero.z};
let W,H,D,s,base,small,last=performance.now(),ticks=0,worldReady=false,near=null,goal=null,phase=0,dir=1,moving=false,stickId=null,routeFrame=null,seen=new Set(),active=null,toastUntil=0,signature='';
const ripples=[];
const filmKey='melaka-teater-v1';
try{const a=JSON.parse(localStorage.getItem(filmKey)||'[]');if(Array.isArray(a))seen=new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<8))}catch{}
function image(n){return new Promise(resolve=>{const im=new Image();imgs[n]=im;im.onload=im.onerror=()=>resolve();im.src='./assets/'+n+'.webp'})}
function fit(){
 W=el.clientWidth;H=el.clientHeight;D=Math.min(2,devicePixelRatio||1);
 el.width=Math.round(W*D);el.height=Math.round(H*D);
 small=W<680&&H>500;s=Math.min(1.32,Math.max(.61,Math.min(W/630,H/615)));
 base=H*(small?.59:.65)
}
function proj(x,y,z){return [W*.5+(x-camera.x+(z-camera.z)*.46)*s,base+((z-camera.z)*.58-y)*s]}
function unproj(X,Y){const z=(Y-base)/(.58*s)+camera.z,x=(X-W*.5)/s+camera.x-(z-camera.z)*.46;return {x,z}}
const print=createPaperWorld(g,proj,()=>({W,H,D,s,camera,quiet}));
function avatar(){
 const [x,y]=proj(hero.x,hero.y,hero.z),k=s,h=116*k,im=imgs.alya;
 g.save();g.translate(x,y);print.ellipse(6*k,1,26*k,7*k,'#273a275e');print.ellipse(1*k,-1,16*k,3*k,'#222b2077');
 g.translate(0,moving&&!quiet?-Math.abs(Math.sin(phase))*3.4*k:0);g.scale(dir,1);g.rotate(moving&&!quiet?.035*Math.sin(phase):0);
 if(im?.naturalWidth){const w=h*im.width/im.height;g.shadowColor='#352f2488';g.shadowBlur=4*k;g.shadowOffsetX=2*k;g.drawImage(im,-w/2,-h,w,h)}
 else{print.poly([[-10,-40],[-9,0],[12,0],[12,-42]],'#508376','#f3cb90');print.ellipse(1,-47,13,16,'#edd69b')}
 g.restore()
}
function visible(o){const [X,Y]=proj(o.x,0,o.z);return X>-(o.hw+28)*s&&X<W+(o.hw+28)*s&&Y> -55&&Y<H+(o.h+22)*s}
function draw(t){
 g.setTransform(D,0,0,D,0,0);print.terrain(world,t,ripples);
 const placed=world.props.filter(visible);placed.sort((a,b)=>a.z+(a.dep||0)*.17-b.z-(b.dep||0)*.17);
 for(const o of placed){ // Keep shadows sorted under each cut component and Alya can pass behind foreground objects.
  if(o.z+(o.dep||0)*.17>hero.z&&!draw.avatar){avatar();draw.avatar=true}
  print.drawProp(o,t,seen);
 }
 if(!draw.avatar)avatar();draw.avatar=false;
 for(const o of placed){if(o.type==='story'||o===near||o===goal?.obj){const txt=o===near?(o.type==='story'?o.title:o.target?o.off||'Tutup':o.action):o.type==='story'?o.title:'Ikut laluan';print.label(o,txt,o===near,t)}}
 if(goal){
  const [x,y]=proj(goal.to.x,0,goal.to.z);
  g.strokeStyle='#ffe9a5';g.lineWidth=1.65;g.beginPath();g.ellipse(x,y,10*s,5*s,0,0,Math.PI*2);g.stroke()
 }
 let gradient=g.createLinearGradient(0,H-(small?150:119),0,H);
 gradient.addColorStop(0,'#12272a00');gradient.addColorStop(1,'#162f32ee');g.fillStyle=gradient;g.fillRect(0,H-(small?150:119),W,small?150:119)
}
const walkable=(x,z)=>!walk.why(x,z,0);
function nearestPlace(){return clamp(Math.round(hero.x/spacing),0,7)}
function nextMissing(){for(let n=0;n<8;n++){const i=(nearestPlace()+n)%8;if(!seen.has(i))return i}return -1}
function nearestProp(){
 let best=null,m=Infinity;
 for(const o of world.props){const d=dist(hero,{x:o.ax,z:o.az}),limit=o.type==='story'?53:o.type==='building'?39:43;
  if(d<limit&&d<m){best=o;m=d}
 }
 return best
}
function refresh(){
 near=nearestProp();const i=nearestPlace(),n=nextMissing(),sig=[near?.id,near?.target,goal?.obj?.id,Boolean(goal),i,seen.size].join('/');
 if(sig===signature)return;signature=sig;
 $('count').textContent=seen.size+' / 8';
 $('location').textContent=(near?.title)||(goal?.obj?'Menuju '+goal.obj.title:info[i].short);
 $('hint').textContent=near?(small?'Sentuh objek atau guna butang':'Tekan E atau klik objek'):(goal?'Alya sedang berjalan…':small?'Seret kayu bedik · Sentuh objek':'WASD / anak panah · Klik untuk berjalan');
 $('action').textContent=near?(near.type==='story'&&seen.has(near.i)?'Main lagi':near.target?near.off||'Tutup':near.action):goal?'Berhenti':n<0?'Buka peta':'Ikut jejak';
}
function resetKeys(){keys.clear();joy.x=joy.z=0;$('knob').style.transform='translate(-50%,-50%)'}
function stop(){goal=null;resetKeys();moving=false}
function clearToast(){$('note').hidden=true;toastUntil=0}
function note(o){
 $('noteTitle').textContent=o.title;$('noteText').textContent=o.fact;$('note').hidden=false;
 toastUntil=ticks+6.5;
}
const theatre=makeTheatre(imgs,quiet,(index,mode)=>{
 if(mode==='seen'){
  seen.add(index);try{localStorage.setItem(filmKey,JSON.stringify([...seen]))}catch{}
  refresh();return;
 }
 if(mode==='journal'){readAt(world.stops[index]);return}
 if(mode==='next'){
  if(index===7)mapOpen();else travel(world.stops[index+1]);
  return
 }
 refresh();el.focus()
});
function readAt(o){
 stop();clearToast();
 const c=info[o.i];$('period').textContent=c.label;$('title').textContent=c.title;$('art').src='./assets/'+artNames[o.i]+'.webp';$('found').textContent='Jejak '+(o.i+1)+' · '+seen.size+' / 8';
 $('text').replaceChildren(...c.story.map(t=>{const p=document.createElement('p');p.textContent=t;return p}));
 const clue=document.createElement('p');clue.textContent=campaign[o.i].note;$('text').append(clue);
 if(c.detail){const box=document.createElement('details'),sum=document.createElement('summary'),p=document.createElement('p');sum.textContent='Lihat '+c.artifact;p.textContent=c.detail;box.append(sum,p);$('text').append(box)}
 $('travel').textContent=seen.size===8?'Lengkap · Buka peta':'Ikut jejak seterusnya';refresh();$('story').showModal();$('story').scrollTop=0
}
function activate(o){
 if(!o||openDialog())return;const d=dist(hero,{x:o.ax,z:o.az});
 if(d> (o.type==='story'?53:o.type==='building'?41:45)){travel(o);return}
 if(o.type==='story'){stop();clearToast();theatre.begin(o.i);return}
 stop();o.target=1-o.target;active=o;
 if(o.target)note(o);else clearToast();refresh()
}
function hasLine(a,b){const m=Math.ceil(dist(a,b)/11);for(let n=1;n<=m;n++)if(!walkable(lerp(a.x,b.x,n/m),lerp(a.z,b.z,n/m)))return false;return true}
function route(from,to){
 if(hasLine(from,to))return [to];
 // Lightweight 2D routing across the same collision field as keyboard and joystick.
 const step=23,stamp=(x,z)=>x+':'+z, snap=p=>({x:Math.round(p.x/step),z:Math.round(p.z/step)});
 const start=snap(from),end=snap(to),target=stamp(end.x,end.z),startKey=stamp(start.x,start.z);
 const score=(x,z)=>Math.hypot(x-end.x,z-end.z), open=[{...start,g:0,f:score(start.x,start.z)}],table=new Map([[startKey,open[0]]]),done=new Set();
 const nearGoal=n=>n.x===end.x&&n.z===end.z;
 for(let i=0;open.length&&i<4100;i++){
  let best=0;for(let j=1;j<open.length;j++)if(open[j].f<open[best].f)best=j;
  const n=open.splice(best,1)[0],k=stamp(n.x,n.z);if(done.has(k))continue;
  done.add(k);
  if(k===target||(nearGoal(n)||score(n.x,n.z)<2.25)&&hasLine({x:n.x*step,z:n.z*step},to)){
   const q=[to];let v=n;while(v.back){q.unshift({x:v.x*step,z:v.z*step});v=v.back}
   const out=[];let p=from;
   while(q.length){let j=q.length-1;while(j>0&&!hasLine(p,q[j]))j--;p=q[j];out.push(p);q.splice(0,j+1)}
   return out;
  }
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]]){
   const x=n.x+dx,z=n.z+dz,k1=stamp(x,z);if(done.has(k1))continue;
   if(!walkable(x*step,z*step))continue;
   if(dx&&dz&&(!walkable(n.x*step,z*step)||!walkable(x*step,n.z*step)))continue;
   const g1=n.g+Math.hypot(dx,dz);
   if(table.has(k1)&&table.get(k1).g<=g1)continue;
   const v={x,z,g:g1,f:g1+score(x,z),back:n};table.set(k1,v);open.push(v)
  }
 }
 return [];
}
function atPoint(to,obj){
 const path=route(hero,to);if(!path.length)return;
 goal={to,path,obj,patience:1.7,prev:Infinity};resetKeys();refresh()
}
function travel(o){if(!o)return;atPoint({x:o.ax,z:o.az},o)}
function mapOpen(){
 stop();clearToast();$('mapTitle').textContent=seen.size===8?'Lengkap! Semua jejak ditemui.':'Lapan jejak Melaka';
 $('places').replaceChildren(...info.map((c,i)=>{const b=document.createElement('button'),n=document.createElement('span');b.textContent=(i+1)+'. '+c.short;n.textContent=seen.has(i)?'Ditemui':'Teroka';b.append(n);b.onclick=()=>{$('map').close();activate(world.stops[i])};return b}));
 $('map').showModal();$('map').scrollTop=0
}
function interact(){if(near)activate(near);else if(goal){stop();refresh()}else{const i=nextMissing();if(i<0)mapOpen();else travel(world.stops[i])}}
function openDialog(){return $('story').open||$('map').open||$('cinema').open}
$('journal').onclick=mapOpen;$('action').onclick=interact;
$('travel').onclick=()=>{$('story').close();const i=nextMissing();if(i<0)mapOpen();else travel(world.stops[i])};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||openDialog())return;const k=e.key.toLowerCase();
 if(k==='e'){if(!e.repeat)interact();return}if(k==='m'){if(!e.repeat)mapOpen();return}
 if(['a','s','w','d','arrowleft','arrowright','arrowdown','arrowup'].includes(k)){e.preventDefault();goal=null;keys.add(k)}
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',stop);
function joystick(e){const r=$('stick').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2,k=Math.max(r.width*.34,Math.hypot(dx,dz));joy.x=dx/k;joy.z=dz/k;$('knob').style.transform='translate(-50%,-50%) translate('+joy.x*r.width*.28+'px,'+joy.z*r.height*.28+'px)'}
$('stick').onpointerdown=e=>{stop();stickId=e.pointerId;e.currentTarget.setPointerCapture(stickId);joystick(e)};
$('stick').onpointermove=e=>{if(stickId===e.pointerId)joystick(e)};
$('stick').onpointerup=$('stick').onpointercancel=$('stick').onlostpointercapture=e=>{if(stickId===e.pointerId){stickId=null;stop()}};
el.onpointerdown=e=>{
 if(openDialog()||!worldReady)return;
 const r=el.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;
 let found=null,quality=Infinity;
 for(const o of world.props){
  if(!visible(o))continue;
  const [x,y]=proj(o.x,0,o.z);
  const top=y-o.h*s, center=o.type==='palm'?y-o.h*s*.67:y-o.h*s*.50;
  if(Math.abs(x-X)>(o.hw+9)*s||Y<top-12||Y>y+11)continue;
  if(o.type==='palm'&&Y>y-42*s&&Math.abs(x-X)>18*s)continue;
  const q=Math.hypot((X-x)/(o.hw*s+14),(Y-center)/(o.h*s*.5+10))-(o===near ? .09 : 0)-(o.type==='story' ? .12 : 0);
  if(q<quality){found=o;quality=q}
 }
 if(found){stop();activate(found);return}
 const p=unproj(X,Y);stop();
 if(!walkable(p.x,p.z)){
  if(p.z>shore(p.x)){ripples.push({...p,t:ticks});if(ripples.length>7)ripples.shift()}
  return
 }
 atPoint(p,null)
};
function step(dt){
 if(openDialog()){moving=false;return}
 const is=(a,b)=>Number(keys.has(a)||keys.has(b));
 let sx=is('d','arrowright')-is('a','arrowleft')+joy.x,sy=is('s','arrowdown')-is('w','arrowup')+joy.z;
 let dz=sy/.58,dx=sx-dz*.46,speed=247;
 if(goal&&Math.abs(sx)+Math.abs(sy)<.014){
  speed=320;
  const p=goal.path[0];dx=p.x-hero.x;dz=p.z-hero.z;const delta=Math.hypot(dx,dz);
  if(delta<5){
   const arrived=goal.path.length===1,obj=goal.obj;goal.path.shift();
   if(arrived){goal=null;dx=dz=0;refresh();if(obj)activate(obj)}
   else{goal.patience=1.7;goal.prev=Infinity;const next=goal.path[0];dx=next.x-hero.x;dz=next.z-hero.z}
  }else if(delta<goal.prev-.12){goal.patience=1.7;goal.prev=delta}
  else if((goal.patience-=dt)<=0){goal=null;dx=dz=0}
 }
 const norm=Math.max(1,Math.hypot(dx,dz)),move=goal?Math.min(dt*speed,norm):dt*speed,old={...hero};
 walk.move(hero,dx/norm*move,dz/norm*move);
 const delta=dist(old,hero);moving=delta>.012;
 if(moving){phase+=delta*.06;const side=hero.x-old.x+(hero.z-old.z)*.46;if(Math.abs(side)>.07)dir=Math.sign(side)}
 camera.x=lerp(camera.x,hero.x,1-Math.exp(-dt*7));camera.z=lerp(camera.z,clamp(hero.z*.66,-250,79),1-Math.exp(-dt*6));
 refresh();
}
function loop(t){
 const dt=Math.min(.048,Math.max(0,(t-last)/1000));last=t;ticks=t*.001;
 if(theatre.frameTick(t)){requestAnimationFrame(loop);return}
 step(dt);for(const o of world.props){o.spring.set(o.target);if(o.spring.settled){o.open=o.target;continue}o.open=quiet?o.target:clamp(o.spring.step(dt),0,1)}
 if(toastUntil&&ticks>toastUntil)clearToast();
 draw(ticks);requestAnimationFrame(loop)
}
Object.defineProperty(window,'__papercraft',{value:Object.freeze({
 get hero(){return {...hero}},get visited(){return [...seen]},get ready(){return worldReady},get near(){return near?.id??null},
 get moving(){return moving},get objects(){return world.props.map(({id,type,x,z,ax,az,open,target})=>({id,type,x,z,ax,az,open,target}))},
 get active(){return active?.id??null},get view(){return world.props.filter(visible).map(o=>{const [x,y]=proj(o.x,0,o.z);return {id:o.id,x,y,top:y-o.h*s}})},
 get rippleCount(){return ripples.filter(r=>ticks-r.t<1.1).length}
})});
async function start(){
 fit();addEventListener('resize',fit);await Promise.all(['alya','tebing-cardstock','parameswara','merchant','orang-laut'].map(image));
 primePapers(g,imgs['tebing-cardstock']);const ink=imgs['tebing-cardstock'];if(ink.naturalWidth)document.documentElement.style.setProperty('--grain','url("assets/tebing-cardstock.webp")');
 const first=Math.max(0,nextMissing()),opening=world.stops[first];
 hero.x=camera.x=opening.ax;hero.z=camera.z=opening.az;
 $('loading').hidden=true;worldReady=true;refresh();theatre.begin(first);last=performance.now();requestAnimationFrame(loop)
}
start().catch(e=>{console.error('Melaka:',e);$('loading').textContent='Dunia kertas tidak dapat dibuka. Muat semula untuk cuba lagi.'});
