/* Original Melaka map. Paperkit's printCard, drawSurface2D and upstream windSway drive the cut-paper pieces. */
import {windSway} from './paper-motion.mjs';
const materials={},ribbons={}, foliage={};
const lerp=(a,b,t)=>a+(b-a)*t,hash=n=>{const v=Math.sin(n*121.481+5.33)*36842.2134;return v-Math.floor(v)};
const pal={loam:'#75915e',grove:'#527b60',road:'#d0af78',bank:'#9ba16a',deep:'#214f53',wave:'#579591',cut:'#ffdc99',ink:'#523222'};
export function primePapers(g,grain){
 for(const [name,color,dark,kind] of [
  ['wall','#deab69','#8f613d','panel'],['wallRed','#af5742','#593d37','panel'],['wallTeal','#5a8f80','#386155','panel'],
  ['tile','#c36642','#8d3727','scallop'],['tileDeep','#a54a36','#6b3226','scallop'],['tileGold','#c38c54','#8c5031','scallop'],
  ['timber','#ba895c','#674535','hatch'],['dock','#b78958','#6b4737','panel'],['sail','#f5dcaa','#b67651','stripe'],
  ['awning','#df9d63','#994e35','stripe'],['awningGreen','#7baba0','#437871','stripe']
 ]){
  const c=printCard([[0,0],[4,0],[4,2.5],[0,2.5]],{seed:11+name.length,pxPerUnit:27,tooth:.48,paint:P=>{
   P.gradient(color,dark,.3);P.marks(kind,{color:dark,alpha:.5,density:.87,size:.13,width:1.12,light:'#fff2bb77'});P.rim({width:.027,color:'#f6d4a2',dark});
  }}).canvas;materials[name]=c;
 }
 const leaf=[[-.05,.0],[.38,-.18],[.94,-.21],[1.55,-.04],[1.95,.14],[1.52,.38],[.97,.4],[.47,.3]];
 for(const [k,a,b] of [['olive','#b3b166','#46613f'],['jade','#80aa67','#325c42'],['fern','#8cb98b','#47673e'],['rust','#b9a66a','#6c6a3b']]){
  foliage[k]=printCard(leaf,{seed:21+k.length,pxPerUnit:52,tooth:.48,paint:P=>{P.gradient(a,b,1.4);const c=P.g;c.strokeStyle='#e5cf88';c.lineWidth=.03;c.beginPath();c.moveTo(.01,0);c.quadraticCurveTo(.74,.19,1.92,.15);c.stroke();for(let j=1;j<7;j++){let x=j*.25;c.beginPath();c.moveTo(x,.16);c.lineTo(x+.15,j<6?-.12:.02);c.moveTo(x,.16);c.lineTo(x+.19,.32);c.stroke()}P.rim({width:.019,color:'#ebd784',dark:'#364c35'})}}).canvas;
 }
 for(const [k,color,b] of [['land',pal.loam,'#759762'],['water',pal.deep,'#4f8580'],['field','#9b9f59','#a9af64'],['path',pal.road,'#d2ad78']]){
  const sheet=paperSheet({size:136,color,seed:k.length*512+3,grain:.09,mottle:.19,tooth:.14,fibres:2.5});
  ribbons[k]=g.createPattern(sheet,'repeat');
 }
 if(grain?.naturalWidth)ribbons.grain=g.createPattern(grain,'repeat')
}
export function createPaperWorld(g,proj,settings){
 function poly(points,fill,edge=null,line=1){g.beginPath();for(let i=0;i<points.length;i++){let [x,y]=points[i];i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fillStyle=fill;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=line;g.lineJoin='round';g.stroke()}}
 function face(ps,fill,edge=null,line=1){poly(ps.map(v=>proj(...v)),fill,edge,line)}
 function seg(ps,color,w=1){g.beginPath();for(let i=0;i<ps.length;i++){let [x,y]=proj(...ps[i]);i?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
 function ellipse(x,y,rx,ry,fill){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill()}
 function material(o,u,v,key){
  const p=materials[key];if(!p)return;
  const S=settings(),pixelProj=(x,y,z)=>proj(x,y,z).map(t=>t*S.D);
  drawSurface2D(g,pixelProj,{print:p,o,u,v,strips:2,shade:.15});
 }
 function board(x0,x1,z0,z1,y,col){
  face([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],col,pal.cut,.85)
 }
 function shadow(o,w,d,tall=50){
  const S=settings();const [x,y]=proj(o.x+tall*.32,0,o.z+tall*.09);
  ellipse(x,y+2*S.s,w*S.s*.63,(d*.23+4)*S.s,'#28352d38');ellipse(x-4*S.s,y-2*S.s,w*S.s*.48,(d*.15+2)*S.s,'#28352d57');
 }
 function text3(x,h,z,txt,color,size){
  const [X,Y]=proj(x,h,z);g.fillStyle=color;g.font='bold '+Math.round(size*settings().s)+'px Georgia';g.textAlign='center';g.fillText(txt,X,Y)
 }
 function terrain(world,t,ripples){
  const {W,H,s,camera}=settings(),x0=150*Math.floor((camera.x-W/(2*s)-790)/150),x1=camera.x+W/(2*s)+790;
  if(typeof DOMMatrix!=='undefined'){
   const drift=new DOMMatrix().translateSelf(-(camera.x+camera.z*.46)*s,-camera.z*.58*s);
   for(const texture of Object.values(ribbons))texture?.setTransform?.(drift);
  }
  g.fillStyle=ribbons.water||pal.deep;g.fillRect(0,0,W,H);
  const shore=world.shore,far=-1700;
  function band(fn1,fn2,fill,edge){const pts=[];for(let x=x0;x<x1+50;x+=25)pts.push([x,0,fn1(x)]);for(let x=x1+50;x>x0-24;x-=25)pts.push([x,0,fn2(x)]);face(pts,fill,edge)}
  // Long strips with a constant in-world cut line; none is an image of a scene.
  for(let k=4;k>=0;k--){const off=23+k*19;band(x=>shore(x)+off,x=>shore(x)+off+12, ['#70a8a0','#488884','#407e7c','#316e6c','#295d62'][k]);}
  for(let ix=Math.floor(x0/110);ix<=Math.ceil(x1/110);ix++){
   let xx=ix*110,seed=ix*313;
   for(let j=0;j<7;j++){let x=xx+hash(seed+j)*110,z=shore(x)+25+j*49+hash(seed+j+59)*22,dx=Math.sin(t*1.7+j+ix)*4;
    seg([[x+dx,-1,z],[x+12+dx,-1,z+3],[x+28+dx,-1,z+1]],j%2?'#aad4bd94':'#cbe3bb79',j%2?1:1.6)}
  }
  for(const r of ripples){let [x,y]=proj(r.x,0,r.z),p=(t-r.t)/1.1;if(p<0||p>1)continue;g.strokeStyle='rgba(240,236,171,'+(1-p)*.75+')';g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,p*36*s+2,p*13*s+2,0,0,2*Math.PI);g.stroke()}
  band(x=>far-100,x=>shore(x)+16,'#544a3b');
  band(x=>far-100,x=>shore(x)+12,'#9d754c');
  band(x=>far-100,x=>shore(x)+7,'#d6af73','#89613e');
  band(x=>far-100,x=>shore(x)+1,ribbons.land||pal.loam,'#e7d89b');
  band(x=>far-150,x=>-318+30*Math.sin(x/105)+21*Math.sin(x/230),ribbons.field||'#a8af6c');
  band(x=>far-150,x=>-402+26*Math.cos(x/87)+34*Math.sin(x/204),ribbons.land||pal.grove);
  band(x=>far-150,x=>-496+36*Math.cos(x/126)+23*Math.sin(x/52),'#4f775f','#b7b27c');
  band(x=>far-150,x=>-641+71*Math.sin(x/134)+36*Math.sin(x/71),'#608563','#8fa47e');
  band(x=>far-150,x=>-842+96*Math.cos(x/221)+32*Math.sin(x/101),'#416e5d','#99a785');
  band(x=>far-150,x=>-1030+75*Math.sin(x/220)+35*Math.sin(x/78),'#376557','#779678');
  band(x=>far-450,x=>-1270+114*Math.cos(x/277)+31*Math.sin(x/87),'#365c53','#799579');
  band(x=>-14+world.spine(x),x=>36+world.spine(x),ribbons.path||pal.road,'#ecd596');
  if(ribbons.grain){g.save();g.globalAlpha=.30;band(x=>-13+world.spine(x),x=>35+world.spine(x),ribbons.grain);g.restore()}
  for(let x=Math.floor(x0/37)*37;x<x1;x+=37){
   const a=hash(x*29);const z=world.spine(x)-7+a*39;
   seg([[x,0,z],[x+10+a*6,0,z+1]],a>.45?'#ebd0938a':'#9d70484d',1);
   for(let n=1;n<6;n++){const z=-47-n*60-hash(x+n*5)*35;
    const zz=z+(n%2?7:0),xx=x+hash(x*21+n)*35;
    seg([[xx,0,zz+3],[xx+3,0,zz],[xx+7,0,zz+3]],n%2?'#d6cc9970':'#41654366',1.1)
   }
   const stream=shore(x);
   if(a>.20){
    face([[x,0,stream-10],[x+5,0,stream-14],[x+13,0,stream-10],[x+16,0,stream-5],[x+3,0,stream-6]],a>.6?'#a6b27d':'#807f63','#dace94',.7);
   }
  }
  for(const site of world.sites){
   const {x,z,dock}=site;if(x<x0||x>x1)continue;
   const zn=world.spine(x)+6;
   face([[x-24,0,zn],[x+30,0,zn],[x+22,0,z-118],[x-29,0,z-108]],ribbons.path||pal.road,'#d6c487',1.2);
   if(dock){
    const zz=shore(x+dock.dx)-16,X=x+dock.dx,Z=dock.end;
    face([[X-37,-4,zz],[X+37,-4,zz],[X+37,-4,Z+8],[X-37,-4,Z+8]],'#4c5140');
    material([X-36,1,zz],[72,0,0],[0,0,Z-zz],'dock');
    for(let e=zz+4;e<Z+1;e+=9)seg([[X-36,1,e],[X+36,1,e]],e%2?'#f0c188aa':'#713f2d88',1);
    for(const dx of [-34,34])for(let zz2=zz+8;zz2<Z+5;zz2+=37){
     material([X+dx-3,11,zz2],[6,0,0],[0,-19,0],'timber');seg([[X+dx-3,11,zz2],[X+dx+3,11,zz2]],'#e9c790')
    }
   }
  }
 }
 function stilt(o,t){
  const {x,z,w,dep,style,open:a}=o;
  const isHall=style==='hall', isMarket=style==='market', isGate=style==='gate';
  const wall=isMarket?'wallTeal':style==='red'||isHall||isGate?'wallRed':'wall';
  const roof=isMarket?'awningGreen':isHall?'tileGold':isGate?'tileDeep':'tile';
  const b=isHall?20:14, h=isGate?80:isHall?92:isMarket?63:77, l=x-w/2,r=x+w/2,k=z-dep/2,f=z+dep/2;
  shadow(o,w+37,dep+20,h+38);
  const roofTilt=a*(isMarket?23:isHall?19:10);
  for(const p of [l+7,r-7,x])for(const q of [k+6,f-5]){
   material([p-3,b,q],[8,0,0],[0,-b,0],'timber');
   face([[p+5,b,q],[p+5,b,q+6],[p+5,0,q+6],[p+5,0,q]],'#624533','#b8875c',.7)
  }
  board(l-4,r+4,k-3,f+8,b,'#9a6b46');
  for(let n=0;n<4;n++){const zz=f+6+n*6;board(x-20-n*3,x+20+n*3,zz,zz+6,b-3*n,'#b08454')}
  material([l,h,k],[r-l,0,0],[0,b-h,0],wall);
  material([l,h,k],[0,0,f-k],[0,b-h,0],wall);
  let front=isMarket? '#5c6553': wall==='wallRed'?'#9e513e':'#8f673f';
  if(!isMarket)material([l,h,f],[r-l,0,0],[0,b-h,0],wall);
  else{
   for(const xl of [l+2,r-7,x-3])material([xl,h,f],[6,0,0],[0,b-h,0],'timber');
   for(let c=l+9;c<r-14;c+=20)face([[c,46,f+3],[c+13,47,f+3],[c+13,30,f+3],[c,29,f+3]],c%2?'#e5b36c':'#bb693e','#6b4b30');
   material([l+4,29,f+3],[r-l-8,0,0],[0,-16,0],'timber');
   if(a>.02){
    const h1=25+26*a;
    face([[x-14,h1-11,f+5],[x+9,h1-11,f+5],[x+19,h1-18,f+8],[x-2,h1-19,f+8]],'#a67248','#e6ae70',1.1);
    seg([[x+1,h1-14,f+8],[x+1,h1+5,f+8]],'#6c4936',2);
    seg([[x-16,h1+4,f+8],[x+17,h1+4,f+8]],'#eebf75',1.7);
    for(const u of [-12,13]){
     seg([[x+u,h1+4,f+8],[x+u-6,h1-5,f+8],[x+u+6,h1-5,f+8],[x+u,h1+4,f+8]],'#e3b971',.85);
     face([[x+u-8,h1-6,f+8],[x+u+8,h1-6,f+8],[x+u+4,h1-10,f+8],[x+u-4,h1-10,f+8]],'#ba8051','#fac47c',.85)
    }
   }
  }
  if(!isMarket){
   const wy=b+24;
   for(let n=0;n<2;n++){
    const wx=x+(n===0?-1:1)*(w*.33);
    face([[wx-12,wy+18,f+.15],[wx+12,wy+18,f+.15],[wx+12,wy,f+.15],[wx-12,wy,f+.15]],a>.38?'#f0c37b':'#513f36','#e7c386',1.25);
    seg([[wx,wy+18,f+.45],[wx,wy,f+.45]],'#bb8b59',1.1);seg([[wx-12,wy+8,f+.45],[wx+12,wy+8,f+.45]],'#bb8b59',1.1)
   }
   const dw=isHall?44:30,dh=isHall?52:40,px=x-dw/2;
   face([[px,b+dh,f+.5],[px+dw,b+dh,f+.5],[px+dw,b+.3,f+.5],[px,b+.3,f+.5]],a>.37?'#ebb569':'#593729','#ebbd74',1.3);
   if(a>.24){
    face([[x-9,b+16+4*a,f+1],[x+7,b+19+4*a,f+2],[x+12,b+14+4*a,f+3],[x-4,b+10+4*a,f+3]],'#fff1bd','#71432d',1);
    seg([[x-5,b+15+4*a,f+3],[x+7,b+14+4*a,f+4]],'#996440',.75)
   }
   for(const e of [0,1]){
    const xx=px+e*dw,ex=(dw*.5-1)*Math.cos(a*1.45)*(e?-1:1),dz=Math.sin(a*1.45)*(dw*.51);
    face([[xx,b+dh,f+.75],[xx+ex,b+dh,f+.75+dz],[xx+ex,b,f+.75+dz],[xx,b,f+.75]],front,'#e9bd84',1.1);
    seg([[xx+ex*.7,b+dh*.53,f+.9+dz*.7],[xx+ex*.88,b+dh*.53,f+.9+dz*.88]],'#f5c983',1.2)
   }
  }
  const over=isHall?17:13, peak=h+(isMarket?17:isHall?45:33)+roofTilt;
  face([[l-over,h+4,k-8],[l+3,peak,z],[l+10,h+2,f+7]],'#83503b','#e2b479',1.2);
  face([[x-w*.29,peak-1,z],[r+over,h+3,k-7],[r+over,h+3,f+9]],'#754d39','#c78e61',1);
  material([l-9,h+7+roofTilt,k-10],[w+18,0,0],[0,peak-h-7-roofTilt,z-k+10],roof);
  material([l-9,peak,z],[w+18,0,0],[0,h+4+roofTilt-peak,f+13-z],roof);
  // Curled roof corners and creases. The highlight hugs the cut; dark ink stays on the folded face.
  seg([[l-over,h+10+roofTilt,f+13],[l-9,h+4+roofTilt,f+13],[r+9,h+4+roofTilt,f+13],[r+over,h+10+roofTilt,f+13]],'#ffe0a1',1.4);
  seg([[l-18,peak+4,z],[l-4,peak,z],[r+4,peak,z],[r+18,peak+4,z]],'#673831',2.7);
  seg([[l-19,peak+6,z],[l-4,peak+2,z],[r+4,peak+2,z],[r+19,peak+6,z]],'#dc9d65',1.1);
  if(isHall){
   const t0=peak-10,t1=t0+41,ll=x-w*.35,ww=w*.70;
   material([ll,t1,z],[ww,0,0],[0,t0-t1,dep*.34], 'tileDeep');
   material([ll,t0,z-dep*.34],[ww,0,0],[0,t1-t0,dep*.34], 'tileDeep');
   seg([[ll-8,t1+4,z],[ll,t1,z],[ll+ww,t1,z],[ll+ww+8,t1+4,z]],'#f0c97d',1.5);
   seg([[x,t1+1,z],[x,t1+23,z]],'#76533a',2.3);
   face([[x,t1+27,z],[x+20,t1+19,z+5],[x,t1+12,z]],'#d0a14f','#f5cd8a',1.1)
  }
 }
 function tree(o,t){
  const {x,z,open:a}=o,sz=o.scale||1;
  shadow(o,57*sz,38,75*sz);
  const stemY=86*sz,arc=12*sz+5*a;
  face([[x-7,0,z],[x+7,0,z],[x+arc,stemY,z],[x+arc-6,stemY,z]],'#856645','#e5ca91',1.2);
  for(let h=13;h<stemY;h+=11){let xx=x+(arc-3)*h/stemY;seg([[xx-4,h+1,z],[xx+4,h,z]],'#543f2d99',1.2)}
  const [X,Y]=proj(x+arc,stemY,z),s=settings().s*sz;g.save();g.translate(X,Y);g.scale(s,s);
  const wind=settings().quiet?0:windSway(t,x*.019,z*.031,{amp:1.2,hz:.37})*.079;
  for(let j=0;j<7;j++){
   const theta=[-.91,-1.42,-2.30,-2.82,.05,.34,-3.36][j];g.save();g.rotate(theta+wind*(j%3-1)-a*(j<4?.22:-.30));
   const f=foliage[['jade','olive','fern','rust'][j%4]];if(f){g.shadowColor='#2336247d';g.shadowBlur=4*s;g.shadowOffsetY=2*s;g.drawImage(f,-3,-13,57+(j%3)*8,22+(j%2)*5)}
   else poly([[0,0],[18,-10],[51,-12],[65,0],[34,9]],'#7a9b67','#d0bd87');
   g.restore()
  }
  ellipse(1,3,8,6,'#805c42');ellipse(-2,0,4,3,'#d18e56');
  if(a>.05)for(let j=0;j<3;j++){let k=settings().quiet?0:Math.sin(t*3+j)*2;poly([[22+j*11,14+j*8+k],[29+j*11,12+j*8+k],[32+j*11,15+j*8+k],[24+j*11,18+j*8+k]],'#d4af6b','#f0d293',.7)}
  g.restore()
 }
 function boat(o,t){
  const {x,z,w,open:a}=o,b=settings().quiet?0:Math.sin(t*1.43+o.x)*2.2;
  const l=x-w/2,r=x+w/2,h=18+b;
  shadow(o,w,37,40);
  // One hull is three independent scored cards: keel, inked side, gold top trim.
  face([[l-7,h+5,z],[l+10,h,z+12],[r-7,h,z+12],[r+8,h+6,z],[r-11,h-15,z+10],[l+17,h-15,z+10]],'#aa633d','#4d392d',1.6);
  face([[l-6,h+5,z],[l+11,h+1,z-12],[r-13,h+1,z-12],[r+8,h+6,z],[r-12,h,z+10],[l+10,h,z+10]],'#f0b76a','#ffe0a0',1.3);
  face([[l+13,h+.4,z+5],[l+20,h+.3,z-8],[r-17,h+.2,z-8],[r-10,h+.4,z+5]],'#633d32','#7f5641',1.05);
  seg([[l+7,h-3,z+13],[l+17,h-8,z+13],[r-13,h-8,z+13],[r+4,h+2,z+5]],'#e7b472',1.3);
  const my=73+10*a+b;
  seg([[x,h-1,z],[x,my+11,z]],'#5c422f',2.9);seg([[x-.9,h,z],[x-.9,my+9,z]],'#e5bc7a',.95);
  seg([[x,my,z],[l+18,h+6,z],[x-2,h+5,z]],'#f0d9a6',.8);
  const wx=w*(.15+.43*a);
  face([[x-2,my,z],[x-wx,my-15,z+8],[x-wx*.82,h+15,z+6],[x-2,h+10,z+3]],'#ffdba0','#8e5738',1.5);
  face([[x-2,my,z+1],[x-wx*.50,my-15,z+10],[x-wx*.41,h+15,z+9],[x-2,h+10,z+3]],'#e9af6f','#efc084',1);
  seg([[x-wx*.61,my-14,z+10],[x-wx*.52,h+17,z+10]],'#9e5f4d',.65);
  face([[x,my+10,z],[x+22,my+14,z+2],[x+17,my+4,z+3],[x,my+3,z]],'#bc593d','#f9ca88',1.1);
 }
 function crate(o){
  const {x,z,open:a}=o,w=42,dep=25,h=26,zz=z+dep/2,l=x-w/2,r=x+w/2;
  shadow(o,46,28,17);
  material([l,h,zz],[w,0,0],[0,-h,0],'timber');
  material([l,h,z-dep/2],[0,0,dep],[0,-h,0],'timber');
  seg([[l+3,2,zz+.4],[r-3,h-1,zz+.4]],'#e0a86c',2);
  face([[l,h,z-dep/2],[r,h,z-dep/2],[r,h,zz],[l,h,zz]],'#513a32','#d5a677',1.2);
  if(a>.04){for(let j=0;j<4;j++){
   let x0=x-16+j*7,h0=h+a*(19+j*4);
   face([[x0,h0,z-2],[x0+12,h0+5,z-3],[x0+18,h0,z-1],[x0+4,h0-5,z]],['#cd7755','#f4c77a','#8cbaaa','#ebbc8f'][j],'#f8d6a0',.9)
  }}
  const lift=dep*Math.sin(a*1.43),shift=dep*Math.cos(a*1.43);
  material([l-2,h+.25,z-dep/2],[w+4,0,0],[0,lift,shift],'dock');
  seg([[l-2,h+.25+lift,z-dep/2+shift],[r+2,h+.25+lift,z-dep/2+shift]],'#ffdeb0',1.1)
 }
 function lantern(o,t,seen){
  const {x,z,i}=o,lit=seen.has(i),s=settings().s;
  shadow(o,26,22,31);
  material([x-3,65,z],[6,0,0],[0,-65,0],'timber');
  const [X,Y]=proj(x,67,z);g.save();g.translate(X,Y);g.scale(s,s);
  g.rotate(settings().quiet?0:Math.sin(t*1.9+i)*.028);
  g.shadowColor=lit?'#a1dd8e':'#ffd87a';g.shadowBlur=lit?5*s:13*s;
  poly([[-19,-9],[-11,-20],[11,-20],[19,-9],[16,12],[9,19],[-9,19],[-16,12]],lit?'#78a974':'#e9a95c','#5c422b',1.5);
  g.shadowBlur=0;poly([[-12,-13],[12,-13],[10,12],[-10,12]],lit?'#c3e1a5':'#ffe0a0','#fff3ce',1);
  poly([[-23,-12],[-7,-23],[0,-30],[7,-23],[23,-12]],'#954731','#edb67b',1);
  g.font='bold 17px Georgia';g.textAlign='center';g.fillStyle='#5a3c28';g.fillText(String(i+1),0,6);g.restore()
 }
 function bench(o){const {x,z}=o;shadow(o,33,18,20);board(x-19,x+19,z-6,z+6,23,'#a87852');material([x-18,38,z-7],[36,0,0],[0,-16,0],'timber');for(const x0 of [x-14,x+14])for(const z0 of [z-3,z+3])seg([[x0,23,z0],[x0,0,z0]],'#654631',2)}
 function drawProp(o,t,seen){if(o.type==='building')stilt(o,t);if(o.type==='palm')tree(o,t);if(o.type==='boat')boat(o,t);if(o.type==='crate')crate(o,t);if(o.type==='story')lantern(o,t,seen);if(o.type==='bench')bench(o)}
 function label(o,text,active,t){
  const S=settings(),[X,Y]=proj(o.x,o.tagY||55,o.z);
  if(!text)return;
  g.font='bold 12px system-ui';const ww=Math.max(46,g.measureText(text).width+19),xx=Math.max(ww/2+6,Math.min(S.W-ww/2-6,X));
  const yy=Math.max(82,Y-(S.quiet?0:Math.sin(t*2.1))*1.7);
  poly([[xx-ww/2+4,yy-13],[xx+ww/2-4,yy-13],[xx+ww/2,yy],[xx+ww/2-5,yy+10],[xx+7,yy+10],[xx,yy+16],[xx-7,yy+10],[xx-ww/2+4,yy+10],[xx-ww/2,yy]],active?'#ffe6a5':'#213c36ec',active?'#684022':'#f0cd8d',1.1);
  g.fillStyle=active?'#463621':'#ffe8b0';g.textAlign='center';g.fillText(text,xx,yy+3)
 }
 return {terrain,drawProp,label,ellipse,poly};
}
