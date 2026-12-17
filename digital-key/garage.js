// Original screen-space papercraft art. All objects are live layered shapes, not images.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const TAU=Math.PI*2, num=(i)=>String(i).padStart(2,'0');
const rgb=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')+')';
const C={mint:'#9af0cb',pale:'#e2e4e6',gold:'#d7d9db',ivory:'#e7e9eb',red:'#ff9d85',dark:'#222325',ink:'#424447',line:'#919395'};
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
 function soft(x,y,r,col){const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,col);z.addColorStop(1,'#1d1e2000');box(x-r,y-r,2*r,2*r,z)}
 function shadow(x,y,w,h){dot(x+14,y+9,w,h,'#2021233c');dot(x+8,y+4,w*.93,h*.7,'#1d1e2064');dot(x,y,w*.76,h*.4,'#1b1c1e8c')}
 function card(p,col,line='#cbcdcf8a',thick=3,side='#333538'){
  g.save();g.translate(2,thick+2);fill(p,'#1d1e2063');g.translate(-1,-2);fill(p,side);g.restore();fill(p,col,line,1.05)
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
  plane([[x0,y,z1],[x1,y,z1],[x1,y-d,z1],[x0,y-d,z1]],edge,'#282a2d',1);
  plane([[x1,y,z0],[x1,y,z1],[x1,y-d,z1],[x1,y-d,z0]],'#3e4043','#282a2d',1);
  plane([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],col,'#a1a3a58a',1);
  if(detail){
   for(let x=x0+4;x<x1;x+=5)stroke([P(x,y-.2,z1),P(x,y-d+.9,z1)],R(x)>.45?'#95979964':'#3d3f42d9',.95);
   stroke([P(x0,y+.4,z1),P(x1,y+.4,z1)],'#bbbdbf',1)
  }
 }
 function deck(i){
  const half=narrow?228:340;
  g.save();g.translate(narrow?-7:-17,12);
  dot(30,72,half*1.25,91,'#11121484');
  for(let j=4;j>=0;j--)slab(-half-j*5,half+j*5,-138-j*3,110+j*4,-19-j*6,6,j%2?'#505255':'#626467',['#6a6c6f','#525457','#65676a','#45474a','#383a3d'][j]);
  slab(-half+8,half-8,-130,102,-18,3,G(0,-60,10,56,'#585a5d','#37393c'),'#5c5e61');
  const trim=(x,z)=>P(x,-17,z);
  stroke([trim(-half+36,-115),trim(half-35,-115),trim(half-35,86),trim(-half+36,86),trim(-half+36,-115)],'#c5c7c982',2);
  for(let x=-half+46;x<half-55;x+=28)stroke([trim(x,74),trim(x+13,74)],'#bcbec0a9',2.4);
  for(let x=-half+64;x<half-55;x+=84){
   stroke([trim(x,-111),trim(x,-62)],'#bdbfc180',1.35);stroke([trim(x,36),trim(x,82)],'#bdbfc175',1.35)
  }
  for(let j=0;j<180;j++){
   const [x,y]=trim(lerp(-half+26,half-25,R(j+.3)),lerp(-112,78,R(j+5.9)));
   stroke([[x,y],[x+1+7*R(j*3.7),y]],j%2?'#e7e9eb2b':'#1c1d1f50',1.05)
  }
  const p=trim(-half+45,51);mono(...p,i===4?'RETURN BAY':'PAPER GARAGE', '#ced0d2e3',10);
  g.restore()
 }
 function buttonKey(x,y,k,col=C.mint,open=false){
  group(x,y,()=>{
   const shell=rRect(-26,-25,52,49,9);card(shell,'#343639',col,2);
   if(open){
    g.beginPath();g.arc(4,-2,7,Math.PI*.96,Math.PI*1.95);g.strokeStyle=col;g.lineWidth=2.6;g.stroke()
   }else{
    g.beginPath();g.arc(0,-2,7,Math.PI,TAU);g.strokeStyle=col;g.lineWidth=2.5;g.stroke()
   }
   card([[-11,-3],[11,-3],[11,13],[-11,13]],col,'#f1f3f5',1,'#616366');
   dot(0,4,2.1,2.1,'#2c2e31');stroke([[0,4],[0,8]],'#2c2e31',2)
  },k)
 }
 function chip(x,y,k,kind='owner',active=true){
  const col=kind==='owner'?C.gold:active?C.mint:C.red;
  group(x,y,()=>{
   card(rRect(-49,-26,98,51,6),G(-40,-28,45,34,'#737578','#444649'),col,3);
   if(kind==='owner'){dot(-26,-1,9,9,col);dot(-26,-1,4,4,'#4b4d50');stroke([[-16,-1],[-7,-1],[-7,4]],col,3)}
   else{card(rRect(-39,-12,25,22,4),col,'#e1e3e5',1);stroke([[-34,-3],[-19,-3]],active?'#4d4f52':'#3f4144',2);stroke([[-33,3],[-21,3]],'#5a5c5f',2)}
   mono(-2,-7,kind==='owner'?'OWNER':'FRIEND',col,10);
   mono(-2,7,active?'KEY':kind==='owner'?'PENDING':'ENDED','#edeff1',10)
  },k)
 }
 function server(x,y,k,active){
  group(x,y,()=>{
   shadow(4,9,69,24);
   // Stepped cabinet shell, cold rolled rails and separate 19-inch tray faces.
   // Tall and nearly front-facing so the banks still read on a phone.
   card([[-65,-182],[-46,-200],[42,-200],[57,-185],[57,-167],[-65,-167]],G(-43,-196,22,-204,'#515356','#2a2c2f'),'#919395',2,'#1c1d1f');
   fill([[-65,-182],[-49,-187],[-49,2],[-65,-11]],'#27282a','#86888a',1.1);
   card(rRect(-50,-187,106,193,5),G(-49,-184,58,-5,'#515356','#1d1e20'),'#a5a7a9',2,'#141517');
   card(rRect(-42,-176,89,165,3),'#141517','#a4a6a8',2,'#0f1012');
   box(-41,-174,3,162,'#a5a7a9');box(42,-174,3,162,'#a5a7a9');
   stroke([[-40,-172],[-40,-16]],'#dfe1e3',.7);stroke([[43,-172],[43,-16]],'#d2d4d6',.8);
   for(let j=0;j<7;j++){
    const a=-172+j*22.2;
    card(rRect(-36,a,78,19,2),G(0,a,0,a+19,j%2?'#606265':'#6f7174','#2d2f32'),'#adafb1',1.4,'#121315');
    dot(-32,a+3.4,1.4,1.4,'#b7b9bb');dot(38,a+3.4,1.4,1.4,'#b7b9bb');
    if(j===0||j===6){
     // Switch ports and ventilation. Render cream-lipped black slots, not surface stripes.
     for(let u=0;u<7;u++){const X=-27+7*u;box(X,a+6.7,4.6,5.6,'#151618');stroke([[X+.5,a+12.3],[X+4.5,a+12.3]],'#acaeb0',.75)}
     for(let u=0;u<4;u++)stroke([[-27+8*u,a+15],[-24+8*u,a+15]],'#b4b6b8',.65);
    }else{
     for(let u=0;u<4;u++){
      const X=-28+13.7*u;
      card(rRect(X,a+4.5,11,10.5,1.5),'#252628','#bdbfc1',.75,'#161719');
      box(X+1.4,a+7.1,7.6,2,'#75777a');
      box(X+3,a+12.4,4.7,1.1,'#161719');
     }
    }
    const lamp=active?'#79e7b2':'#78bedf';
    if(active&&j<4)soft(34,a+9,7,'#79e7b259');
    dot(33.9,a+8.5,2.45,2.45,lamp);
    dot(34,a+13.5,1.25,1.25,j===6?'#dddfe1':'#caccce')
   }
   card(rRect(-50,-9,106,17,2.5),'#383a3d','#a7a9ab',2);
   mono(2,-.5,'FLEET  SERVER','#f5f7f9',9,'center');
   for(const u of [-33,39]){dot(u,9,8,4,'#18191b');dot(u,10,3.2,3.2,'#8a8c8e')}
  },k)
 }
 function cardDoor(x,y,k,lift){
  group(x,y,()=>{
   shadow(5,6,73,13);
   for(let j=2;j>=0;j--)card([[-68+j*3,-135+j*4],[60+j*3,-135+j*4],[74+j*3,-121+j*4],[74+j*3,6+j*4],[-74+j*3,6+j*4],[-74+j*3,-119+j*4]],['#cdcfd1','#8e9092','#707275'][j], '#dbdddf',3);
   const a=ease(lift);
   box(-59,-121,121,108,'#d8dadc');box(-51,-112,107,90,'#e7e9eb');
   mono(-43,-100,'RENTAL PASS','#56585b',10);
   text(-43,-73,'09:00–17:00','#343639',19);
   stroke([[-45,-55],[48,-55]],'#7f8183',1.2);
   for(let j=0;j<2;j++){card(rRect(-44,-43+j*17,13,12,2),a>0?'#9b9d9f':'#919395','#56585b',1);mono(-24,-37+j*17,j?'START':'UNLOCK','#4c4e51',10)}
   if(a>0)group(41,-117,()=>{card(rRect(-26,-15,51,29,5),'#959799','#e5e7e9',2);mono(0,0,'SENT','#292b2e',11,'center')},a,-.12)
  },k)
 }
 function letter(x,y,k,muted=false){
  group(x,y,()=>{
   const col=muted?'#abadaf':'#dee0e2';
   card([[-53,-32],[53,-32],[53,30],[-53,30]],col,'#f1f3f5',3,'#7d7f81');
   fill([[-53,-31],[0,7],[53,-31]],'#c3c5c7','#4e5053');
   stroke([[-53,27],[-15,-6],[0,7],[15,-6],[53,27]],'#808284',1.3);
   dot(0,6,8,8,'#747679');dot(0,6,5,5,'#bcbec0')
  },k,-.12)
 }
 function phone(x,y,k,status,enter){
  group(x,y,()=>{
   shadow(14,4,70,17);
   card(rRect(-64,-227,128,228,20),G(-65,-215,65,12,'#6e7073','#434548'),'#c6c8ca',6,'#323437');
   card(rRect(-58,-223,116,218,17),'#282a2d','#afb1b3',2,'#313336');
   fill(rRect(-50,-214,100,201,12),G(-34,-218,48,4,'#45474a','#2f3134'),'#5d5f62');
   dot(0,-210,7,2.3,'#9a9c9e');
   const good=status==='shared',denied=status==='ended',col=denied?C.red:good?C.mint:C.gold;
   mono(0,-182,'DRIVER WALLET',C.ivory,10,'center');
   stroke([[-36,-167],[36,-167]],'#a2a4a67f',1);
   if(good||denied){
    const n=denied?1:Math.max(.16,ease(enter));
    group(0,-118+13*(1-n),()=>chip(0,0,.8,'friend',good),n);
    buttonKey(0,-52,.63,col,good)
   }else{letter(0,-117,.68);dot(0,-56,11,11,'#b6b8ba4a');mono(0,-56,'→',C.ivory,13,'center')}
   mono(0,-76,denied?'ACCESS ENDED':good?'RENTAL ACTIVE':'INVITATION',col,9.2,'center');
   stroke([[-17,-22],[17,-22]],'#bbbdbf',3);
   for(let j=0;j<4;j++)stroke([[58,-173+j*13],[58,-168+j*13]],'#838587',2)
  },k)
 }
 function car(x,y,k,mode,lift=0){
  group(x,y-12*k,()=>{
   // A single oblique camera looks down from the front/near quarter. All panels and
   // hinges use it. The hidden axle contact patches are darkened, but never drawn as wheels.
   const p=(x,y,z)=>[.935*x-.39*z,.177*x+.423*z-.903*y];
   const path3=(q)=>q.map(r=>p(...r));
   const panel=(q,c,l='#edeff19c',w=1.05)=>fill(path3(q),c,l,w);
   const line=(q,c,w)=>stroke(path3(q),c,w);
   const faceShade=(a,b,x0,y0,x1,y1)=>G(x0,y0,x1,y1,a,b);
   const floor=p(0,0,0), rim='#e7e9eb';
   dot(floor[0]+12,floor[1]+5,163,41,'#18191b83');
   dot(floor[0]+9,floor[1]+3,130,26,'#161719b9');
   for(const wx of [-90,88]){const a=p(wx,0,45);dot(a[0]+6,a[1]-1,29,6,'#141517c9')}
   if(mode==='ready'){
    const beam=[p(142,37,36),p(232,2,29),p(249,2,57),p(143,34,43)];
    fill(beam,faceShade('#f5f7f954','#f3f5f700',102,38,223,60))
   }
   function circle(x,y,z,r){
    return Array.from({length:30},(_,j)=>{
     const a=j*TAU/30;
     return [x+Math.cos(a)*r,y+Math.sin(a)*r,z]
    })
   }
   function tire(wx){
    const z=44,b=22;
    panel(circle(wx,b,z-5,23),'#18191b','#515356',1.3);
    panel(circle(wx,b,z,22),'#303235','#1c1d1f',1);
    panel(circle(wx,b,z+.3,19),'#3f4144','#535558',.7);
    panel(circle(wx,b,z+.8,14.5),'#c2c4c6','#e6e8ea',1);
    panel(circle(wx,b,z+1.05,11.5),'#57595c','#8b8d8f',.85);
    for(let j=0;j<7;j++){
     const a=j*TAU/7,c=(aa,r)=>[wx+Math.cos(a+aa)*r,b+Math.sin(a+aa)*r,z+1.4];
     panel([c(-.23,4),c(-.12,11.5),c(.08,12),c(.18,4.9)],j%2?'#dee0e2':'#a1a3a5','#b9bbbd',.4)
    }
    panel(circle(wx,b,z+1.55,4),'#d2d4d6','#e5e7e9',.6)
   }
   tire(-90);tire(88);

   // Folded boot and bonnet: the back slopes away from the roof; the nose has a
   // slightly lower shelf. Both connect exactly to the front and rear glass.
   const aft=[[-146,49,-34],[-130,57,-42],[-80,59,-43],[-80,59,43],[-130,57,42],[-146,49,34]];
   panel(aft,faceShade('#a9abad','#c6c8ca',-119,-67,-48,-28),'#e9ebed');
   panel([[-80,59,-43],[-51,84,-34],[-46,87,-32],[-46,87,32],[-51,84,34],[-80,59,43]],
    faceShade('#77797c','#515356',-94,-65,-33,-22),'#d4d6d8',1.1);
   panel([[-46,87,-32],[19,90,-30],[38,85,-29],[38,85,29],[19,90,30],[-46,87,32]],
    faceShade('#d3d5d7','#babcbe',-76,-101,24,-54),'#f1f3f5',1.35);
   panel([[-33,88,-19],[18,90,-19],[33,86,-17],[33,86,16],[17,89,18],[-32,87,18]],
    faceShade('#cdcfd1','#a1a3a5',-43,-89,39,-57),'#eceef079',.55);
   panel([[38,85,-29],[72,58,-43],[73,58,43],[38,85,29]],
    faceShade('#4a4c4f','#737578',38,-66,52,-37),'#d3d5d7',1.2);
   panel([[47,79,-19],[70,60,-34],[72,59,-11],[48,77,-4]],'#d5d7d958','#dfe1e32c',.5);
   panel([[72,58,-43],[117,53,-43],[137,49,-38],[146,43,-32],[146,43,32],[137,49,38],[117,53,43],[73,58,43]],
    faceShade('#dadcde','#a8aaac',62,-62,112,-10),'#e7e9eb',1.2);
   line([[77,57,-32],[122,52,-29],[140,47,-24]],'#f0f2f4',1.1);
   line([[77,57,27],[118,53,30],[140,47,28]],'#a4a6a8',1);

   // Cabin side and its three contiguous glass cutouts.
   panel([[-80,59,43],[-51,84,34],[-46,87,32],[19,90,30],[38,85,29],[73,58,43]],
    faceShade('#b9bbbd','#76787b',-82,-72,42,-28),'#e6e8ea',1.15);
   panel([[-73,61,43],[-49,80,35],[-43,84,33],[-38,84,33],[-41,61,43]],
    '#4b4d50','#a1a3a5',.6);
   panel([[-35,61,43],[-32,84,33],[0,85,32],[2,61,43]],
    faceShade('#797b7e','#4a4c4f',-40,-57,0,-25),'#a6a8aa',.6);
   panel([[7,61,43],[5,85,32],[20,86,31],[36,82,31],[64,60,43]],
    faceShade('#8a8c8e','#47494c',15,-63,51,-24),'#b2b4b6',.65);
   panel([[9,83,33],[23,84,33],[49,71,38],[31,71,38]],'#d7d9db57',null);
   line([[-76,59,43],[-23,59,44],[32,58,44],[71,58,43]],'#eceef0',1.35);

   // The underside path contains the two open wheel arches. Only wheels the camera
   // can see are painted, and the top half is recessed behind the body.
   const near=[[-143,48,35],[-132,57,42],[-80,59,43],[-25,58,45],[30,57,45],[73,58,43],[117,53,43],[137,49,38],[146,43,32],[145,28,34],[136,20,40],[115,19,44]];
   for(const wx of [88,-90]){
    if(wx===-90)near.push([46,18,45],[-34,18,45],[-63,19,45]);
    for(let j=0;j<=18;j++){const a=j*Math.PI/18;near.push([wx+27*Math.cos(a),22+25*Math.sin(a),44.8])}
   }
   near.push([-124,19,42],[-137,24,38],[-146,33,34]);
   panel(near,faceShade('#dcdee0','#97999b',-30,-53,5,52),rim,1.26);
   line([[-137,51,40],[-121,53,43],[-55,56,45],[42,55,45],[104,51,44],[128,48,40]],
    '#f0f2f4',1.25);
   line([[-133,42,41],[-119,42,43]],'#6c6e71',3.3);
   line([[-131,42,41],[-120,42,43]],'#c0c2c4',.8);
   line([[-58,19,45],[48,19,45],[59,22,45]],'#6d6f72',3.5);
   line([[-34,56,45],[-32,23,45]],'#6d6f72',1);
   line([[11,56,45],[14,21,45]],'#6c6e71',.9);
   line([[62,55,45],[62,44,45],[56,24,45]],'#6c6e71',1);
   line([[17,49,45],[28,49,45]],'#626467',2.5);
   line([[-26,50,45],[-16,50,45]],'#626467',2);
   panel([[58,65,45],[65,64,53],[69,59,52],[61,58,46]],'#bbbdbf','#e9ebed',.9);

   // The nose has one continuous panel, matching the bonnet's lower edge.
   panel([[146,43,-32],[146,43,32],[145,28,34],[136,20,35],[136,20,-35],[145,28,-34]],
    faceShade('#c9cbcd','#6e7073',103,-15,151,44),rim,1.15);
   panel([[146,39,-22],[146,39,22],[145,35,21],[144,29,16],[144,29,-17],[145,35,-21]],
    '#3d3f42','#b8babc',1);
   for(let j=0;j<3;j++)line([[145,36-2.4*j,-17],[145,36-2.4*j,17]],'#dcdee0a8',.66);
   const badge=p(146,34.2,0);
   group(badge[0],badge[1],()=>{
    g.transform(.93,-.54,0,1,0,0);
    dot(0,0,7.5,7.5,'#191a1c');
    const chrome=G(-5,-7,3,8,'#ffffff','#c0c2c4');
    g.beginPath();g.arc(0,0,6.25,0,TAU);g.strokeStyle=chrome;g.lineWidth=1.23;g.stroke();
    fill([[0,-5.87],[.93,-.68],[5.1,2.93],[0,1.2],[-5.1,2.93],[-.93,-.68]],chrome);
   });
   panel([[139,25,-24],[139,25,24],[136,21,21],[136,21,-21]],'#545659','#a2a4a6',.9);
   for(const side of [-1,1]){
    const path=[[143,45,side*24],[138,47,side*38],[135,44,side*38],[143,42,side*25]];
    panel(path,mode==='ready'?'#f6f8fa':'#eaecee','#f8fafc',1);
    if(mode==='ready'){
     const q=p(141,44,side*29);soft(...q,32,'#f6f8fa95');dot(q[0],q[1],4.3,1.6,'#fcfeff')
    }
   }
   if(mode==='open'||mode==='ready'){
    const v=mode==='ready'?Math.max(0,1-lift*1.9):ease(lift);
    if(v>.01){
     const a=v*1.07,h=62;
     const f=(x,y,z)=>[h-(h-x)*Math.cos(a),y,z+(h-x)*Math.sin(a)];
     panel([[13,57,45.5],[61,55,45.5],[60,42,45.5],[53,23,45.5],[16,23,45.5]],
      '#313336','#e0e2e4',1.3);
     panel([f(12,59,45),f(61,56,45),f(60,41,45),f(53,23,45),f(15,23,45)],
      faceShade('#d5d7d9','#8c8e90',-8,-49,29,20),'#e7e9eb',1.3);
     line([f(18,50,45),f(29,50,45)],'#65676a',2.1);
     line([f(16,26,45),f(53,26,45)],'#76787b',2)
    }
   }
  },k)
 }
 function wire(from,to,state){
  const active=state==='sent'||state==='ready'||state==='open'||state==='active';
  const denied=state==='denied',col=denied?C.red:active?C.mint:'#d2d4d67a';
  const [x1,y1]=from,[x2,y2]=to;
  const mid=(x1+x2)*.5;
  const route=[[x1,y1],[lerp(x1,mid,.26),y1-7],[mid,y2],[x2,y2]];
  g.save();g.setLineDash([4,7]);stroke(route,col,2);g.restore();
  if(active&&!quiet){
   const a=.5+.5*Math.sin(T*2),x=lerp(x1,x2,a),y=lerp(y1,y2,a)-8*Math.sin(Math.PI*a);
   soft(x,y,23,'#eceef067');dot(x,y,3.5,3.5,col)
  }
 }
 function marker(x,y,color,id,phase){
  if(phase!=='action'){hit=[-3000,-3000];return}
  hit=[x,y];const phaseR=quiet?0:Math.sin(T*4.3)*2;
  g.beginPath();g.arc(x,y,30+phaseR,0,TAU);g.lineWidth=2;g.strokeStyle=color;g.shadowColor='#2c2e31';g.shadowBlur=7;g.stroke();g.shadowBlur=0;
  for(let j=0;j<4;j++){
   const a=Math.PI*j/2;stroke([[x+Math.cos(a)*35,y+Math.sin(a)*35],[x+Math.cos(a)*40,y+Math.sin(a)*40]],color,1.55)
  }
  const width=id.length*6+16;
  group(x,y+51,()=>{card(rRect(-width/2,-9,width,19,3),'#2f3134',color,1);mono(0,1,id,color,9.5,'center')});
 }
 function plaque(x,y,label,val,col){
  const w=Math.max(150,val.length*7+22);
  group(x,y,()=>{
   shadow(9,5,w*.49,9);
   card(rRect(-w/2,-37,w,38,4),'#2f3134',col,2,'#262729');
   mono(0,-25,label,'#c4c6c8',9,'center');mono(0,-11,val,col,11,'center')
  })
 }
 function garage(i,snap,p,phase){
  const f=ease(p*1.15), movement=quiet?0:Math.sin(T*.65)*2.3;
  const gate=!narrow?1:.79;
  if(i===0){
   const x=narrow?-126:-219,y=narrow?-25:-7;const cx=narrow?30:91,rack=narrow?.98:1;
   wire([x+47*rack,y-110*rack],[cx-11,-32],snap.owner?'active':'idle');
   server(x,y,rack,snap.owner);
   car(cx+(snap.owner?0:10),40,gate*(narrow?1.07:1.43),'locked');
   chip(narrow?119:262,-105-movement,.84*(snap.owner?.5+.5*f:.7),'owner',snap.owner);
   if(snap.owner)plaque(narrow?-117:-198,103,'SBOD','OWNER KEY ACTIVE',C.gold);
   marker(x+28*rack,y-102*rack,C.gold,'ACTIVATE',phase);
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
  const tint=index===4?'#313336':index===1?'#424447':'#434548',intro=ease(clock*.78);
  s=Math.min(W/(narrow?493:810),H/(narrow?430:378))*(quiet?1:1+.026*intro);
  ox=W*.5+(quiet?0:Math.cos(T*.37)*4*(1-intro));oy=H*(narrow?.61:.62)+Math.min(37,Math.max(0,H-400)*.12);
  g.setTransform(D,0,0,D,0,0);
  box(0,0,W,H,G(0,0,W,H,'#1f2022',tint));soft(W*.58,H*.57,W*.65,'#9c9ea037');
  for(let a=0;a<=W+20;a+=25)stroke([[a,0],[a-42,H]],'#edeff110',.7);
  for(let a=0;a<=H+20;a+=25)stroke([[0,a],[W,a+12]],'#fbfdff11',.7);
  for(let j=0;j<92;j++)dot(W*R(j+3),H*R(j+2.8),.8,.8,'#e1e3e555');
  g.setTransform(D*s,0,0,D*s,D*ox,D*oy);
  deck(index);garage(index,snap,p,phase);
  g.setTransform(D,0,0,D,0,0);
  if(grain){g.save();g.globalAlpha=.66;g.globalCompositeOperation='soft-light';box(0,0,W,H,grain);g.restore()}
  const vignette=g.createRadialGradient(W*.5,H*.53,Math.min(W,H)*.36,W*.5,H*.53,Math.max(W,H)*.62);
  vignette.addColorStop(0,'#1d1e2000');vignette.addColorStop(1,'#131416a2');box(0,0,W,H,vignette);
  el.dataset.target=String(phase==='action')
 }
 function testTap(e){
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left-ox)/s,y=(e.clientY-r.top-oy)/s;
  return Math.hypot(x-hit[0],y-hit[1])<62;
 }
 return {paint,testTap}
}
