// Original screen-space papercraft art. All objects are live layered shapes, not images.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const TAU=Math.PI*2, num=(i)=>String(i).padStart(2,'0');
const rgb=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')+')';
const C={mint:'#9af0cb',pale:'#dee5cc',gold:'#ffd19a',ivory:'#ede8d2',red:'#ff9d85',dark:'#182521',ink:'#304840',line:'#819783'};
const R=(k)=>{const r=Math.sin(k*1287.21+573.499)*51732.73;return r-Math.floor(r)};

export function buildStage(el,quiet){
 const g=el.getContext('2d',{alpha:false});let W=0,H=0,D=1,s=1,ox=0,oy=0,grain=null,hit=[0,0],narrow=false,T=0;
 const tex=document.createElement('canvas');tex.width=196;tex.height=196;
 const q=tex.getContext('2d'),im=q.createImageData(196,196);
 for(let i=0;i<im.data.length;i+=4){
  const p=R(i),x=Math.floor(p*120+98);im.data[i]=im.data[i+1]=im.data[i+2]=x;im.data[i+3]=Math.round(p*28+7)
 }
 q.putImageData(im,0,0);grain=g.createPattern(tex,'repeat');
 const cardstock=new Image();cardstock.onload=()=>{grain=g.createPattern(cardstock,'repeat')||grain};cardstock.src='./assets/cardstock.webp';
 const group=(x,y,cb,k=1,theta=0,ky=k)=>{g.save();g.translate(x,y);if(theta)g.rotate(theta);g.scale(k,ky);cb();g.restore()};
 const G=(x,y,x2,y2,a,b)=>{const z=g.createLinearGradient(x,y,x2,y2);z.addColorStop(0,a);z.addColorStop(1,b);return z};
 function path(p,close=false){g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);if(close)g.closePath()}
 function stroke(p,col,w=1,closed=false){path(p,closed);g.strokeStyle=col;g.lineJoin='round';g.lineCap='round';g.lineWidth=w;g.stroke()}
 function fill(p,col,line,w=1){path(p,true);g.fillStyle=col;g.fill();if(line){g.strokeStyle=line;g.lineJoin='round';g.lineWidth=w;g.stroke()}}
 function dot(x,y,rx,ry,col){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=col;g.fill()}
 function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function soft(x,y,r,col){const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,col);z.addColorStop(1,'#141f2300');box(x-r,y-r,2*r,2*r,z)}
 function shadow(x,y,w,h){dot(x+14,y+9,w,h,'#1324213c');dot(x+8,y+4,w*.93,h*.7,'#12201d64');dot(x,y,w*.76,h*.4,'#111e1a8c')}
 function card(p,col,line='#c4d1aa8a',thick=3,side='#233831'){
  g.save();g.translate(2,thick+2);fill(p,'#11211e63');g.translate(-1,-2);fill(p,side);g.restore();fill(p,col,line,1.05)
 }
 function rRect(x,y,w,h,r){
  const p=[];for(const [cx,cy,t] of [[x+w-r,y+r,-Math.PI/2],[x+w-r,y+h-r,0],[x+r,y+h-r,Math.PI/2],[x+r,y+r,Math.PI]])for(let i=0;i<=4;i++){const a=t+i*Math.PI/8;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}
  return p
 }
 function mono(x,y,txt,col=C.pale,size=13,align='left'){
  g.font='bold '+size+'px ui-monospace,SFMono-Regular,Consolas,monospace';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,x,y)
 }
 function text(x,y,txt,col=C.ivory,size=22,align='left'){
  g.font='500 '+size+'px Georgia,serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,x,y)
 }
 function P(x,y,z){return [x+.61*z,.46*z-y]}
 function plane(ps,col,line,w){fill(ps.map(p=>P(...p)),col,line,w)}
 function slab(x0,x1,z0,z1,y,d,col,edge,detail=true){
  plane([[x0,y,z1],[x1,y,z1],[x1,y-d,z1],[x0,y-d,z1]],edge,'#192c29',1);
  plane([[x1,y,z0],[x1,y,z1],[x1,y-d,z1],[x1,y-d,z0]],'#2a443b','#172d28',1);
  plane([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],col,'#8fa98d8a',1);
  if(detail){
   for(let x=x0+4;x<x1;x+=5)stroke([P(x,y-.2,z1),P(x,y-d+.9,z1)],R(x)>.45?'#849d7864':'#2b433cd9',.95);
   stroke([P(x0,y+.4,z1),P(x1,y+.4,z1)],'#b1c297',1)
  }
 }
 function deck(i){
  const half=narrow?228:340;
  g.save();g.translate(narrow?-7:-17,12);
  dot(30,72,half*1.25,91,'#05151084');
  for(let j=4;j>=0;j--)slab(-half-j*5,half+j*5,-138-j*3,110+j*4,-19-j*6,6,j%2?'#415547':'#52694e',['#607051','#435749','#576b51','#364a3b','#273d34'][j]);
  slab(-half+8,half-8,-130,102,-18,3,G(0,-60,10,56,'#465d58','#263b3b'),'#4a6250');
  const trim=(x,z)=>P(x,-17,z);
  stroke([trim(-half+36,-115),trim(half-35,-115),trim(half-35,86),trim(-half+36,86),trim(-half+36,-115)],'#bacab482',2);
  for(let x=-half+46;x<half-55;x+=28)stroke([trim(x,74),trim(x+13,74)],'#ccbc8ca9',2.4);
  for(let x=-half+64;x<half-55;x+=84){
   stroke([trim(x,-111),trim(x,-62)],'#b5c2a480',1.35);stroke([trim(x,36),trim(x,82)],'#b5c2a475',1.35)
  }
  for(let j=0;j<180;j++){
   const [x,y]=trim(lerp(-half+26,half-25,R(j+.3)),lerp(-112,78,R(j+5.9)));
   stroke([[x,y],[x+1+7*R(j*3.7),y]],j%2?'#e4ebca2b':'#111e2850',1.05)
  }
  const p=trim(-half+45,51);mono(...p,i===4?'RETURN BAY':'PAPER GARAGE', '#c5d3bae3',10);
  g.restore()
 }
 function buttonKey(x,y,k,col=C.mint,open=false){
  group(x,y,()=>{
   const shell=rRect(-26,-25,52,49,9);card(shell,'#243931',col,2);
   if(open){
    g.beginPath();g.arc(4,-2,7,Math.PI*.96,Math.PI*1.95);g.strokeStyle=col;g.lineWidth=2.6;g.stroke()
   }else{
    g.beginPath();g.arc(0,-2,7,Math.PI,TAU);g.strokeStyle=col;g.lineWidth=2.5;g.stroke()
   }
   card([[-11,-3],[11,-3],[11,13],[-11,13]],col,'#e2f8dc',1,'#426b5a');
   dot(0,4,2.1,2.1,'#20302a');stroke([[0,4],[0,8]],'#20302a',2)
  },k)
 }
 function chip(x,y,k,kind='owner',active=true){
  const col=kind==='owner'?C.gold:active?C.mint:C.red;
  group(x,y,()=>{
   card(rRect(-49,-26,98,51,6),G(-40,-28,45,34,'#6d7760','#2f4b41'),col,3);
   if(kind==='owner'){dot(-26,-1,9,9,col);dot(-26,-1,4,4,'#335247');stroke([[-16,-1],[-7,-1],[-7,4]],col,3)}
   else{card(rRect(-39,-12,25,22,4),col,'#d3e8bf',1);stroke([[-34,-3],[-19,-3]],active?'#335547':'#802d32',2);stroke([[-33,3],[-21,3]],'#486150',2)}
   mono(-2,-7,kind==='owner'?'OWNER':'FRIEND',col,10);
   mono(-2,7,active?'KEY':kind==='owner'?'PENDING':'ENDED','#eff0cf',10)
  },k)
 }
 function server(x,y,k,active){
  group(x,y,()=>{
   shadow(11,10,78,31);
   slab(-54,55,-37,38,0,5,'#435d51','#627866');
   plane([[-47,0,28],[-47,175,28],[46,175,28],[46,0,28]],G(0,-150,24,10,'#435a58','#2e4039'),'#a6b29a');
   plane([[46,175,-24],[46,175,28],[46,0,28],[46,0,-24]],'#253b38','#748c7b');
   plane([[-47,175,-24],[46,175,-24],[46,175,28],[-47,175,28]],'#75877c','#dce0bb');
   for(let j=0;j<5;j++){
    const y0=-151+j*29;
    card([[-24,y0],[66,y0],[66,y0+21],[-24,y0+21]],G(0,y0,0,y0+21,'#63776b','#375146'),'#a0b79a',2);
    for(let a=0;a<8;a++)stroke([[-13+6*a,y0+7],[-13+6*a,y0+14]],'#233e38',2.3);
    if(active)soft(54,y0+10,17,'#82f6c869');
    dot(54,y0+10,2.8,2.8,active?(j%3?C.mint:C.gold):'#a3a588')
   }
   card([[-41,2],[62,2],[70,-2],[68,16],[-38,16]],'#516d5e','#a9c6a8',3);
   mono(16,8,'FLEET SERVER',C.ivory,9,'center')
  },k)
 }
 function cardDoor(x,y,k,lift){
  group(x,y,()=>{
   shadow(5,6,73,13);
   for(let j=2;j>=0;j--)card([[-68+j*3,-135+j*4],[60+j*3,-135+j*4],[74+j*3,-121+j*4],[74+j*3,6+j*4],[-74+j*3,6+j*4],[-74+j*3,-119+j*4]],['#d8ccb1','#8f9076','#617564'][j], '#e6dbbd',3);
   const a=ease(lift);
   box(-59,-121,121,108,'#e2d8ba');box(-51,-112,107,90,'#f1e7cb');
   mono(-43,-100,'RENTAL PASS','#4b5a4d',10);
   text(-43,-73,'09:00–17:00','#23392f',19);
   stroke([[-45,-55],[48,-55]],'#877f63',1.2);
   for(let j=0;j<2;j++){card(rRect(-44,-43+j*17,13,12,2),a>0?'#6caa91':'#809786','#455c4e',1);mono(-24,-37+j*17,j?'START':'UNLOCK','#355345',10)}
   if(a>0)group(41,-117,()=>{card(rRect(-26,-15,51,29,5),'#65a58a','#dcebc0',2);mono(0,0,'SENT','#142f26',11,'center')},a,-.12)
  },k)
 }
 function letter(x,y,k,muted=false){
  group(x,y,()=>{
   const col=muted?'#b7aa94':'#f0ddaf';
   card([[-53,-32],[53,-32],[53,30],[-53,30]],col,'#fff0ce',3,'#8a7b65');
   fill([[-53,-31],[0,7],[53,-31]],'#d5c29a','#574d43');
   stroke([[-53,27],[-15,-6],[0,7],[15,-6],[53,27]],'#8b7f65',1.3);
   dot(0,6,8,8,'#4c806c');dot(0,6,5,5,'#8ccbaf')
  },k,-.12)
 }
 function phone(x,y,k,status,enter){
  group(x,y,()=>{
   shadow(14,4,70,17);
   card(rRect(-64,-227,128,228,20),G(-65,-215,65,12,'#637269','#354840'),'#c0c9b4',6,'#243630');
   card(rRect(-58,-223,116,218,17),'#152d2b','#9fb5a0',2,'#1e3730');
   fill(rRect(-50,-214,100,201,12),G(-34,-218,48,4,'#304b4c','#193531'),'#49635a');
   dot(0,-210,7,2.3,'#89a185');
   const good=status==='shared',denied=status==='ended',col=denied?C.red:good?C.mint:C.gold;
   mono(0,-182,'DRIVER WALLET',C.ivory,10,'center');
   stroke([[-36,-167],[36,-167]],'#8caa997f',1);
   if(good||denied){
    const n=denied?1:Math.max(.16,ease(enter));
    group(0,-118+13*(1-n),()=>chip(0,0,.8,'friend',good),n);
    buttonKey(0,-52,.63,col,good)
   }else{letter(0,-117,.68);dot(0,-56,11,11,'#acbba74a');mono(0,-56,'→',C.ivory,13,'center')}
   mono(0,-76,denied?'ACCESS ENDED':good?'RENTAL ACTIVE':'INVITATION',col,9.2,'center');
   stroke([[-17,-22],[17,-22]],'#adc1a2',3);
   for(let j=0;j<4;j++)stroke([[58,-173+j*13],[58,-168+j*13]],'#6b8b7c',2)
  },k)
 }
 function car(x,y,k,mode,lift=0){
  group(x,y,()=>{
   shadow(21,8,154,43);dot(19,11,119,23,'#0b1c1b7d');
   const tone=mode==='ready'?'#c1d4bb':'#c9d2c4',edge='#e9e6ca',facing='#708d80';
   const face=(points,col,lip=edge)=>plane(points,col,lip,1.1);
   const wheel=(x,z)=>{
    const [a,b]=P(x,28,z);dot(a+3,b+1,23,27,'#182922');dot(a,b,22,27,'#1a2a28');dot(a-1,b-1,18.9,22.9,'#353d36');
    dot(a,b,13.5,16,'#9daf99');dot(a,b,10,12,'#405751');
    for(let j=0;j<6;j++){const u=j*TAU/6+.1;stroke([[a,b],[a+Math.cos(u)*10.5,b+Math.sin(u)*12]],'#c0cab5',1.4)}
    dot(a,b,3,4,'#d1d6bc')
   };
   wheel(-83,-39);wheel(76,-39);
   face([[-120,39,-43],[-114,65,-43],[-60,71,-43],[62,65,-43],[115,60,-43],[128,36,-43],[118,20,-43],[-113,22,-43]],'#667c72','#607d72');
   face([[-113,65,-43],[-62,73,-35],[-62,72,35],[-113,65,43]],'#8b9f91','#e6e7ce');
   face([[-66,71,-40],[-34,108,-30],[-34,109,31],[-66,72,40]],'#263b3b','#cedac4'); 
   face([[-34,108,-30],[31,110,-30],[43,107,31],[-34,109,31]],G(-25,-100,90,-68,'#b9c9ba','#9caea0'));
   face([[31,110,-30],[67,65,-42],[72,65,42],[43,107,31]],'#263f40','#d4dfc6');
   face([[67,65,-42],[112,62,-41],[123,50,-37],[123,50,39],[112,62,43],[72,65,42]],G(68,-62,142,-42,'#b0c4b6','#81958b'));
   face([[-66,72,40],[-34,109,31],[43,107,31],[72,65,42]],'#3b5352','#e5e8ce');
   face([[-57,75,40],[-30,104,31],[-7,105,33],[-8,74,41]],'#56736e','#72877c');
   face([[1,73,41],[2,105,33],[40,103,32],[65,69,42]],'#2b4648','#829d8e');
   face([[7,98,34],[36,97,35],[45,88,37],[10,89,38]],'#aec1ab70','#a3bfaa28');
   face([[-114,65,43],[-66,72,40],[70,65,42],[112,62,43],[125,43,43],[118,19,43],[-108,22,43],[-120,39,43]],G(0,-72,6,-8,tone,'#69887d'));
   face([[-112,55,43],[-50,57,43],[103,51,43],[120,42,43],[103,40,43],[-73,48,43]],'#f0ead06f','#c4d2bd84');
   face([[-108,22,43],[116,18,43],[112,28,43],[-105,32,43]],'#496a61','#7d9b85');
   face([[123,50,-37],[126,42,41],[118,19,43],[122,21,-38]],facing,'#d2d8bf');
   face([[124,37,-21],[125,31,25],[119,19,27],[121,21,-22]],'#2f4b42','#8b9e8a');
   for(let j=0;j<7;j++){
    const z=-17+j*6;
    stroke([P(124,27,z),P(123,23,z)],'#a3aa90',1.1)
   }
   for(const xx of [-83,76]){
    const [a,b]=P(xx,28,43);dot(a+1,b+1,28,30,'#334c47');dot(a,b,26,29,'#487064');wheel(xx,44)
   }
   const head=[P(123,49,33),P(122,49,5),P(124,44,8),P(126,43,31)];
   fill(head,mode==='ready'?'#ecfbcc':'#c5dcc6','#f4f1d1',1.2);
   stroke([P(125,45,-34),P(124,49,-20)],'#dbe8cd',2.5);
   stroke([P(-120,44,34),P(-117,47,43),P(-102,47,43)],'#ba6059',4);
   for(let j=0;j<4;j++){const k=j*5;stroke([P(124,41,9+k),P(125,45,10+k)],'#eef3d4',.7)}
   if(mode==='ready'){
    const p=P(124,45,34);soft(...p,48,'#deffdca8');
    fill([p,[p[0]+96,p[1]+13],[p[0]+85,p[1]+29],[p[0]+3,p[1]+4]],G(p[0],p[1],p[0]+92,p[1]+17,'#caffc569','#d0f4c000'));
    dot(p[0]+1,p[1]+2,9,2,'#f8ffdb')
   }
   if(mode==='open'||mode==='ready'){
    const v=mode==='ready'?Math.max(0,1-lift*1.9):ease(lift);
    if(v>0){
     const q=(a,b,z)=>[a,b,z+v*(69-(a+36)*.65)];
     face([q(-31,68,43),q(29,67,43),q(31,28,43),q(-32,31,43)],G(-20,-40,23,1,'#e5e5ca','#8ca394'));
     stroke([P(...q(-26,54,43)),P(...q(-8,54,43))],'#67897d',2)
    }
   }
   const handle=P(13,61,43);stroke([handle,[handle[0]+9,handle[1]+.4]],'#415a51',1.8)
  },k)
 }
 function wire(from,to,state){
  const active=state==='sent'||state==='ready'||state==='open'||state==='active';
  const denied=state==='denied',col=denied?C.red:active?C.mint:'#c0d9bf7a';
  const [x1,y1]=from,[x2,y2]=to;
  const mid=(x1+x2)*.5;
  const route=[[x1,y1],[lerp(x1,mid,.26),y1-7],[mid,y2],[x2,y2]];
  g.save();g.setLineDash([4,7]);stroke(route,col,2);g.restore();
  if(active&&!quiet){
   const a=.5+.5*Math.sin(T*2),x=lerp(x1,x2,a),y=lerp(y1,y2,a)-8*Math.sin(Math.PI*a);
   soft(x,y,23,'#b4ffcf67');dot(x,y,3.5,3.5,col)
  }
 }
 function marker(x,y,color,id,phase){
  if(phase!=='action'){hit=[-3000,-3000];return}
  hit=[x,y];const phaseR=quiet?0:Math.sin(T*4.3)*2;
  g.beginPath();g.arc(x,y,30+phaseR,0,TAU);g.lineWidth=2;g.strokeStyle=color;g.shadowColor='#1d3223';g.shadowBlur=7;g.stroke();g.shadowBlur=0;
  for(let j=0;j<4;j++){
   const a=Math.PI*j/2;stroke([[x+Math.cos(a)*35,y+Math.sin(a)*35],[x+Math.cos(a)*40,y+Math.sin(a)*40]],color,1.55)
  }
  const width=id.length*6+16;
  group(x,y+51,()=>{card(rRect(-width/2,-9,width,19,3),'#20342c',color,1);mono(0,1,id,color,9.5,'center')});
 }
 function plaque(x,y,label,val,col){
  const w=Math.max(150,val.length*7+22);
  group(x,y,()=>{
   shadow(9,5,w*.49,9);
   card(rRect(-w/2,-37,w,38,4),'#1d342d',col,2,'#172b21');
   mono(0,-25,label,'#b9c9b1',9,'center');mono(0,-11,val,col,11,'center')
  })
 }
 function garage(i,snap,p,phase){
  const f=ease(p*1.15), movement=quiet?0:Math.sin(T*.65)*2.3;
  const gate=!narrow?1:.79;
  if(i===0){
   const x=narrow?-132:-229,y=-38;const cx=narrow?30:91;
   wire([x+41*gate,y-112*gate],[cx-11,-32],snap.owner?'active':'idle');
   server(x,y,gate,snap.owner);
   car(cx+(snap.owner?0:10),40,gate*(narrow?1.07:1.43),'locked');
   chip(narrow?119:262,-105-movement,.84*(snap.owner?.5+.5*f:.7),'owner',snap.owner);
   if(snap.owner)plaque(narrow?-117:-198,103,'SBOD','OWNER KEY ACTIVE',C.gold);
   marker(x+12,-104,C.gold,'FLEET SERVER',phase);
  }
  if(i===1){
   const sx=narrow?-151:-223,y=-20,x=narrow?-12:-23;
   server(sx,y,.69*gate,true);chip(sx-4,-15,.67,'owner');
   car(narrow?112:263,56,.64*gate,'locked');
   wire([sx+31,-84],[x-37,-64],snap.grant?'sent':'idle');
   cardDoor(x,37,1.12,snap.grant?f:0);
   if(snap.grant)letter(lerp(x+3,narrow?150:269,f),-67-45*Math.sin(f*Math.PI),.43+.22*(1-f));
   if(snap.grant)plaque(narrow?83:216,115,'FLEET ACCESS','INVITATION SENT',C.mint);
   marker(x+17,-56,C.gold,'RENTAL PASS',phase)
  }
  if(i===2){
   const x=narrow?102:178, sx=narrow?-145:-249;
   wire([sx+35,-91],[x-70,-91],snap.friend?'active':'idle');
   server(sx,-32,.69*gate,true);
   chip(narrow?-110:-167,-142-movement,.74,'owner');
   car(narrow?-78:-85,57,.87*gate,'locked');
   phone(x,10,1.04,snap.friend?'shared':'invitation',f);
   if(snap.friend)plaque(narrow?-78:-100,104,'DRIVER ACCESS','FRIEND KEY READY',C.mint);
   marker(x,-110,C.gold,'DRIVER WALLET',phase)
  }
  if(i===3){
   const x=narrow?-143:-253,y=3, cx=narrow?36:54;
   phone(x,y,.71*gate,'shared',1);
   const state=snap.started?'ready':snap.unlocked?'open':'locked';
   wire([x+34,-70],[cx-63,-44],snap.started?'ready':snap.unlocked?'open':'idle');
   car(cx,43,gate*(narrow?1.27:1.65),state,snap.started?f:snap.unlockMotion);
   buttonKey(cx+36,-100-movement,.87,snap.started||snap.unlocked?C.mint:C.gold,snap.unlocked);
   if(snap.unlocked)plaque(narrow?15:174,120,'PICKUP BAY',snap.started?'DRIVE AUTHORIZED':'ENTRY AUTHORIZED',C.mint);
   marker(cx+36,-100,snap.unlocked?C.mint:C.gold,snap.unlocked?'START CHECK':'UNLOCK CHECK',phase)
  }
  if(i===4){
   const x=narrow?116:242,sx=narrow?-153:-253;
   wire([sx+34,-88],[x-47,-110],snap.retry?'denied':snap.revoked?'idle':'active');
   server(sx,-47,.78*gate,true);chip(sx+9,-121,.72,'owner');
   car(narrow?-26:-13,52,gate*(narrow?1.02:1.35),'locked');
   phone(x,-15,.79,snap.revoked?'ended':'shared',1);
   if(snap.revoked)plaque(narrow?14:149,111,'RETURN BAY',snap.retry?'ACCESS DENIED':'FRIEND KEY ENDED',C.red);
   marker(x,-100,C.gold,'END SHARED KEY',phase)
  }
 }
 function resize(){
  W=el.clientWidth;H=el.clientHeight;D=Math.max(.75,Math.min(devicePixelRatio||1,1.65,1800/Math.max(W,H)));
  el.width=Math.max(1,Math.round(W*D));el.height=Math.max(1,Math.round(H*D))
 }
 function paint(index,snap,phase,p,clock){
  if(W!==el.clientWidth||H!==el.clientHeight)resize();
  if(W<=0||H<=0)return;
  T=quiet?0:clock;narrow=W<660;
  const tint=index===4?'#442d27':index===1?'#38453d':'#314841',intro=ease(clock*.78);
  s=Math.min(W/(narrow?493:810),H/(narrow?430:378))*(quiet?1:1+.026*intro);
  ox=W*.5+(quiet?0:Math.cos(T*.37)*4*(1-intro));oy=H*(narrow?.61:.62)+Math.min(37,Math.max(0,H-400)*.12);
  g.setTransform(D,0,0,D,0,0);
  box(0,0,W,H,G(0,0,W,H,'#142224',tint));soft(W*.58,H*.57,W*.65,'#8aa48737');
  for(let a=0;a<=W+20;a+=25)stroke([[a,0],[a-42,H]],'#e4f3cc10',.7);
  for(let a=0;a<=H+20;a+=25)stroke([[0,a],[W,a+12]],'#f9ffd711',.7);
  for(let j=0;j<92;j++)dot(W*R(j+3),H*R(j+2.8),.8,.8,'#d4e8c255');
  g.setTransform(D*s,0,0,D*s,D*ox,D*oy);
  deck(index);garage(index,snap,p,phase);
  g.setTransform(D,0,0,D,0,0);
  if(grain){g.save();g.globalAlpha=.66;g.globalCompositeOperation='soft-light';box(0,0,W,H,grain);g.restore()}
  const vignette=g.createRadialGradient(W*.5,H*.53,Math.min(W,H)*.36,W*.5,H*.53,Math.max(W,H)*.62);
  vignette.addColorStop(0,'#14201e00');vignette.addColorStop(1,'#0a1515a2');box(0,0,W,H,vignette);
  el.dataset.target=String(phase==='action')
 }
 function testTap(e){
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left-ox)/s,y=(e.clientY-r.top-oy)/s;
  return Math.hypot(x-hit[0],y-hit[1])<62;
 }
 return {paint,testTap}
}
