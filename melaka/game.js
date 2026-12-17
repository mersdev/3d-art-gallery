import {WalkField,windSway} from './paper-motion.mjs';
const $=id=>document.getElementById(id),el=$('world'),ctx=el.getContext('2d',{alpha:false}),info=window.MELAKA_STORIES;
const names=['sungai','pelabuhan','pasar','istana','utusan','sunyi','pelayaran','warisan'],imgs={}, keys=new Set(),joy={x:0,z:0},d=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mixN=(a,b,t)=>a+(b-a)*t;
const separation=740,wx=i=>i*separation,path=x=>42*Math.sin(x/320)+17*Math.sin(x/147),end=wx(7)+250,half=x=>95+27*Math.cos(x/220);
const stops=names.map((name,i)=>({x:wx(i),z:path(wx(i))-32,name,i}));
const walk=new WalkField({step:4,radius:10});walk.block((x,z)=>x< -265||x>end||Math.abs(z-path(x))>half(x));
const player={x:-112,y:0,z:10},camera={x:-112,z:0};let goal=null,phase=0,direction=1,moving=false,stickId=null,selected=-1,near=-1,seen=new Set(),navIndex=0,lastMsg='',autoRead=null;
let W,H,D,s,water,wood,grain,terrainY,small,last=performance.now();
try{const a=JSON.parse(localStorage.getItem('jejak-melaka-v1')||'[]');if(Array.isArray(a))seen=new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<8))}catch{}
function image(k){return new Promise(resolve=>{const img=new Image();imgs[k]=img;img.onload=img.onerror=()=>resolve();img.src='assets/'+k+'.webp'})}
function fit(){W=el.clientWidth;H=el.clientHeight;D=Math.min(2,devicePixelRatio||1);el.width=Math.round(W*D);el.height=Math.round(H*D);small=W<690&&H>510;s=Math.min(1.36,Math.max(.59,Math.min(W/610,H/640)));terrainY=H*(small?.604:.718)}
function view(x,z){return [W/2+(x-camera.x)*s,terrainY+(z-camera.z)*s*.63]}
function polygon(v,fill,edge,width=1){ctx.beginPath();v.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(edge){ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.stroke()}}
function oval(x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function drawBackdrop(time){
 const pivot=clamp(camera.x/separation,0,7),first=Math.floor(pivot),a=clamp((pivot-first-.32)/.36,0,1);
 ctx.fillStyle='#0d2946';ctx.fillRect(0,0,W,H);
 function layer(i,alpha){
  const img=imgs[names[i]];if(!img?.naturalWidth||alpha<=0)return;
  const b=terrainY+50*s,ratio=img.width/img.height,ww=Math.max(W*1.10,b*ratio*1.18),hh=ww/ratio;
  let focus=[.4,.59,.73,.64,.62,.5,.45,.72][i];let x=(W-ww)*focus-(camera.x-wx(i))*.09*s;
  x=clamp(x,W-ww,0);
  ctx.globalAlpha=alpha;ctx.drawImage(img,x,(b-hh)*.46,ww,hh);ctx.globalAlpha=1;
 }
 layer(first,1);if(first<7)layer(first+1,a*a*(3-2*a));
 const g=ctx.createLinearGradient(0,terrainY-75*s,0,H);g.addColorStop(0,'#081f3800');g.addColorStop(.39,'#102c48f5');g.addColorStop(1,'#081d34');ctx.fillStyle=g;ctx.fillRect(0,terrainY-75*s,W,H);
 if(water){ctx.save();ctx.translate((-camera.x*.6)%460,terrainY);ctx.globalAlpha=.37;ctx.fillStyle=water;ctx.fillRect(-525,0,W+1100,H-terrainY);ctx.restore()}
 for(let n=0;n<31;n++){const x=((n*137.8-camera.x*.35+(d?0:time*5))%(W+100)+W+100)%(W+100)-30;const y=terrainY+44*s+(n*37%(Math.max(1,H-terrainY-33)));ctx.strokeStyle=n%3?'#72a5af55':'#efba7659';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+9,y+3,x+19,y);ctx.stroke()}
}
function board(){
 const start=Math.floor((camera.x-W/(2*s)-100)/43)*43,stop=camera.x+W/(2*s)+100;
 for(let x=start;x<stop;x+=43){
  const a=x,b=x+43,q=x/43,u=view(a,path(a)-half(a)),v=view(b,path(b)-half(b)),w=view(b,path(b)+half(b)),r=view(a,path(a)+half(a));
  polygon([r,w,[w[0],w[1]+10*s],[r[0],r[1]+10*s]],'#65402b','#493125',1);
  polygon([u,v,w,r],wood||'#b88e5c','#714227',1.3);
  polygon([u,v,w,r],q%3===0?'#8f4e2782':q%3===1?'#8246255c':'#9a51246e');
  ctx.strokeStyle='#ffe2a788';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(r[0]+2,r[1]-2);ctx.lineTo(u[0]+2,u[1]);ctx.lineTo(v[0],v[1]);ctx.stroke();
  for(let j of [.09,.90])oval(u[0]+(v[0]-u[0])*.5,mixN(u[1],r[1],j),2*s,1.5*s,'#6c452f');
  if(q%4===0){ctx.fillStyle='#533a2d';ctx.fillRect(r[0]-6*s,r[1]+3*s,12*s,28*s);oval(r[0],r[1]+3*s,6*s,3*s,'#d0a36b')}
 }
}
function lantern(o,t){
 const [x,y]=view(o.x,o.z),k=s*(small?1.09:1);if(x< -140||x>W+140)return;
 const lit=seen.has(o.i);ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 oval(6,0,36,7,'#44342677');ctx.fillStyle='#4b3325';ctx.fillRect(-5,-95,10,95);ctx.fillStyle='#af7a48';ctx.fillRect(-3,-95,3,95);
 ctx.translate(0,-92);ctx.rotate(d?0:windSway(t,o.x/87,o.z/47,{amp:1.3,hz:.25})*.026);ctx.shadowColor=lit?'#78cca3':'#ffce63';ctx.shadowBlur=12;
 polygon([[-23,-12],[-13,-24],[13,-24],[23,-12],[19,15],[12,23],[-12,23],[-19,15]],lit?'#417a62':'#df8e39','#54392b',2);
 ctx.shadowBlur=0;polygon([[-14,-15],[14,-15],[12,15],[-12,15]],lit?'#abd09c':'#ffdda0','#ffe3a5',1);
 polygon([[-26,-20],[-9,-28],[0,-36],[7,-28],[26,-20],[19,-15],[-19,-15]],'#65382a','#eec987',1.5);
 ctx.fillStyle='#553626';ctx.textAlign='center';ctx.font='bold 21px Georgia';ctx.fillText(String(o.i+1),0,7);
 ctx.translate(0,-58+(d?0:Math.sin(t*2)*3));ctx.font='bold 15px Georgia';const title=info[o.i].short,w=Math.max(83,ctx.measureText(title).width+26);
 polygon([[-w/2+5,-16],[w/2-4,-16],[w/2,0],[w/2-4,15],[-w/2+4,15],[-w/2,0]],'#112d47','#f4ce84',1.5);
 ctx.fillStyle='#ffdea1';ctx.fillText(title,0,5);ctx.restore();
}
function avatar(){
 const [x,y]=view(player.x,player.z),img=imgs.alya;
 const scale=s*clamp(1+(player.z-path(player.x))/590,.86,1.15),h=145*scale;
 ctx.save();ctx.translate(x,y);oval(7,0,35*scale,8*scale,'#56361e77');oval(0,-2,23*scale,4*scale,'#40291066');
 ctx.translate(0,moving&&!d?-Math.abs(Math.sin(phase))*4*scale:0);ctx.scale(direction,1);ctx.rotate(moving&&!d?.043*Math.sin(phase):0);
 if(img.naturalWidth){const w=h*img.width/img.height;ctx.shadowColor='#38241a88';ctx.shadowOffsetX=5;ctx.shadowOffsetY=2;ctx.shadowBlur=4;ctx.drawImage(img,-w/2,-h,w,h)}
 else{ctx.fillStyle='#b25338';ctx.fillRect(-12,-70,24,70);oval(0,-72,17,18,'#e7c882')}
 ctx.restore();
}
function draw(t){
 ctx.setTransform(D,0,0,D,0,0);drawBackdrop(t);board();
 const stack=stops.map(o=>({z:o.z,fn:()=>lantern(o,t)}));stack.push({z:player.z,fn:avatar});stack.sort((a,b)=>a.z-b.z).forEach(o=>o.fn());
 if(goal){const [x,y]=view(goal.x,goal.z);ctx.strokeStyle='#ffe8a6';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,12*s,5*s,0,0,2*Math.PI);ctx.stroke()}
 const g=ctx.createLinearGradient(0,H-(small?182:105),0,H);g.addColorStop(0,'#06182400');g.addColorStop(1,'#08192ef7');ctx.fillStyle=g;ctx.fillRect(0,H-(small?182:105),W,small?182:105)
}
function nearest(){return clamp(Math.round(player.x/separation),0,7)}
function nextMissing(){for(let k=0;k<8;k++){let j=(nearest()+k)%8;if(!seen.has(j))return j}return -1}
function refresh(){
 const i=nearest(),o=stops[i];near=Math.hypot(player.x-o.x,player.z-o.z)<116?i:-1;
 const index=near>=0?near:goal?.i??nextMissing();navIndex=index<0?i:index;
 const msg=[near,index,seen.size,goal?.i??'-',i].join('|');if(lastMsg===msg)return;lastMsg=msg;
 $('location').textContent=near>=0?info[i].short:(goal?.i!=null?'Menuju '+info[goal.i].short:seen.size===8?'Semua jejak ditemui':(player.x<wx(navIndex)?'Ke kanan · ':'Ke kiri · ')+info[navIndex].short);
 $('hint').textContent=near>=0?'E · Buka tanglung ini':goal?.i!=null?'Berjalan… Gerak sendiri untuk berhenti.':small?'Seret kayu bedik atau sentuh laluan':'WASD / anak panah · Klik laluan untuk berjalan';
 $('action').textContent=near>=0?(seen.has(near)?'Baca lagi':'Buka kisah'):goal?.i!=null?'Berhenti':seen.size===8?'Buka peta':'Ikut jejak';
 $('count').textContent=seen.size+' / 8';
}
function travel(i){goal={x:wx(i)-54,z:path(wx(i))+12,i};autoRead=i;keys.clear();refresh()}
function stop(){goal=null;autoRead=null;keys.clear();joy.x=joy.z=0;$('knob').style.transform='translate(-50%,-50%)';moving=false}
function readAt(i){
 if(i!==near||$('story').open)return;stop();selected=i;seen.add(i);
 try{localStorage.setItem('jejak-melaka-v1',JSON.stringify([...seen]))}catch{}
 const o=info[i];$('period').textContent=o.label;$('title').textContent=o.title;$('art').src='assets/'+names[i]+'.webp';$('found').textContent='Jejak '+(i+1)+' · '+seen.size+' / 8';
 $('text').replaceChildren(...o.story.map(t=>{const p=document.createElement('p');p.textContent=t;return p}));
 if(o.detail){let box=document.createElement('details'),sum=document.createElement('summary'),p=document.createElement('p');sum.textContent='Lihat '+o.artifact;p.textContent=o.detail;box.append(sum,p);$('text').append(box)}
 $('travel').textContent=seen.size===8?'Tamat · Buka peta':'Ikut jejak seterusnya';refresh();$('story').showModal();$('story').scrollTop=0
}
function mapOpen(){stop();$('mapTitle').textContent=seen.size===8?'Lengkap! Semua jejak ditemui.':'Lapan jejak Melaka';$('places').replaceChildren(...info.map((c,i)=>{const b=document.createElement('button'),n=document.createElement('span');b.textContent=(i+1)+'. '+c.short;n.textContent=seen.has(i)?'Ditemui':'Teroka';b.append(n);b.onclick=()=>{$('map').close();if(near===i)readAt(i);else travel(i)};return b}));$('map').showModal();$('map').scrollTop=0}
function interact(){if(near>=0)readAt(near);else if(goal?.i!=null){stop();refresh()}else if(seen.size===8)mapOpen();else travel(navIndex)}
function openDialog(){return $('story').open||$('map').open}
$('journal').onclick=mapOpen;$('action').onclick=interact;
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('travel').onclick=()=>{$('story').close();let i=nextMissing();if(i<0)mapOpen();else travel(i)};
addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||openDialog())return;const k=e.key.toLowerCase();if(k==='e'){if(!e.repeat)interact();return}if(k==='m'){if(!e.repeat)mapOpen();return}if(['a','s','w','d','arrowleft','arrowright','arrowdown','arrowup'].includes(k)){e.preventDefault();goal=null;autoRead=null;keys.add(k)}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',stop);
function joystick(e){let r=$('stick').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2,k=Math.max(r.width*.33,Math.hypot(dx,dz));joy.x=dx/k;joy.z=dz/k;$('knob').style.transform='translate(-50%,-50%) translate('+joy.x*r.width*.27+'px,'+joy.z*r.height*.27+'px)'}
$('stick').onpointerdown=e=>{stop();stickId=e.pointerId;e.currentTarget.setPointerCapture(stickId);joystick(e)};
$('stick').onpointermove=e=>{if(stickId===e.pointerId)joystick(e)};
$('stick').onpointerup=$('stick').onpointercancel=$('stick').onlostpointercapture=e=>{if(stickId===e.pointerId){stickId=null;stop()}};
el.onpointerdown=e=>{
 if(openDialog())return;stop();const x=e.clientX,y=e.clientY;
 for(const o of stops){const [a,b]=view(o.x,o.z);if(Math.abs(a-x)<64*s+10&&y>b-185*s&&y<b+18*s){if(near===o.i)readAt(o.i);else travel(o.i);return}}
 const dest=clamp(camera.x+(x-W/2)/s,-245,end-20);
 const off=clamp((y-terrainY)/(.63*s)+camera.z-path(dest),-half(dest)+15,half(dest)-15);
 goal={x:dest,z:path(dest)+off}
};
function step(dt){
 if(openDialog()){moving=false;return}
 const key=(a,b)=>Number(keys.has(a)||keys.has(b));let dx=key('d','arrowright')-key('a','arrowleft')+joy.x,dz=key('s','arrowdown')-key('w','arrowup')+joy.z;
 if(goal&&Math.abs(dx)+Math.abs(dz)<.01){
  const dist=goal.x-player.x,toward=Math.sign(dist)*Math.min(Math.abs(dist),65),tx=player.x+toward,tz=Math.abs(dist)>65?path(tx):goal.z;
  dx=tx-player.x;dz=tz-player.z;
  if(Math.hypot(dx,dz)<5){let i=autoRead;goal=null;autoRead=null;dx=dz=0;refresh();if(i!=null&&i===near)readAt(i)}
 }else if(dx!==0&&Math.abs(dz)<.02){dz=dx*(path(player.x+5)-path(player.x-5))/10}
 const len=Math.max(1,Math.hypot(dx,dz)),speed=goal?.i!=null?345:272,oldx=player.x,oldz=player.z;
 walk.move(player,dx/len*dt*speed,dz/len*dt*speed);
 const delta=Math.hypot(player.x-oldx,player.z-oldz);moving=delta>.01;if(moving){phase+=delta*.061;if(Math.abs(player.x-oldx)>.05)direction=Math.sign(player.x-oldx)}
 camera.x=mixN(camera.x,player.x,1-Math.exp(-dt*8));camera.z=mixN(camera.z,path(player.x),1-Math.exp(-dt*7));refresh()
}
function loop(t){const dt=Math.min(.045,Math.max(0,(t-last)/1000));last=t;step(dt);draw(t*.001);requestAnimationFrame(loop)}
Object.defineProperty(window,'__papercraft',{value:Object.freeze({get hero(){return {...player}},get visited(){return [...seen]},get ready(){return $('loading').hidden},get near(){return near}})});
async function start(){
 if(info?.length!==8){$('loading').textContent='Kisah belum dimuatkan. Sila muat semula.';return}
 fit();addEventListener('resize',fit);
 await Promise.all(['sungai','alya','ombak-ink','tebing-cardstock'].map(image));
 if(imgs['tebing-cardstock'].naturalWidth)wood=ctx.createPattern(imgs['tebing-cardstock'],'repeat');
 if(imgs['ombak-ink'].naturalWidth)water=ctx.createPattern(imgs['ombak-ink'],'repeat');
 try{grain=paperSheet({size:160,color:'#af957b',seed:93,grain:.13,tooth:.08});document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')')}catch{}
 names.slice(1).forEach(image);$('loading').hidden=true;refresh();requestAnimationFrame(loop)
}
start().catch(()=>{$('loading').textContent='Cuba muat semula untuk meneruskan.'});
