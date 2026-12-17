// Teater kertas • Melaka. Motion, cut pieces and staging are drawn locally at play time.
// No illustrated backdrops are loaded: all scenery is drawn as paper layers.
import {campaign} from './campaign.js?v=suara-bersih-1';
const TAU=Math.PI*2, {sin,cos,abs,min,max}=Math;
const unit=v=>max(0,min(v,1)), mix=(a,b,f)=>a+(b-a)*f;
const smooth=(v,a=0,b=1)=>{const x=unit((v-a)/(b-a));return x*x*(3-2*x)};
const rnd=n=>{const x=sin(n*75.39+2.1)*49817;return x-Math.floor(x)};
const gold='#f7d699',honey='#d99a4c',dark='#543833',linen='#ffebbe',wood='#8d4b35',jade='#296056';
const colours=(a,b,t)=>'rgb('+a.map((x,i)=>Math.round(mix(x,b[i],t))).join(',')+')';
const $=id=>document.getElementById(id);
const cast=['parameswara','orang-laut','merchant','merchant','orang-laut','alya','orang-laut','alya'];
const tips=['Sentuh pelanduk','Tarik layar ke atas','Gerakkan pemberat ke kiri','Selak dari kiri ke kanan','Hantar ke kapal di kanan','Turunkan ke dalam peti','Tarik kapal ke kanan','Sentuh tanglung'];
const vectors=[[0,0],[0,-103],[-63,0],[115,0],[145,4],[0,88],[164,0],[0,0]];
const focuses=[[-51,2],[4,48],[18,0],[14,0],[8,8],[22,5],[10,23],[0,15]];
export function makeTheatre(imgs,quiet,events){
 const panel=$('cinema'),stage=$('film'),ink=stage.getContext('2d',{alpha:false});
 const {sound}=events;
 let c=ink,W,H,D,s,ox,oy,i=0,shot,at=0,t=0,wait=false,end=false,paused=false,go=false,drag=null,u=0,elapsed=0,zoom=1,brightness=1,lastCaption='',tx=0,ty=0,last=-1,grain;
 let horizon,settlement,frame=-1,night=0,release=0;
 const group=(x,y,f,k=1,a=0,ky=k)=>{c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(k,ky);f();c.restore()};
 function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
 function dot(x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()}
 function grad(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function halo(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,178,86,0)');rect(x-r,y-r,r*2,r*2,g)}
 function path(p){c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])}
 function stroke(p,col,w=1.6){path(p);c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}
 function shape(p,col,line,w=1){path(p);c.closePath();c.fillStyle=col;c.fill();if(line){c.lineJoin='round';c.strokeStyle=line;c.lineWidth=w;c.stroke()}}
 function card(p,col,lip='#ffe0a0b0',thickness=2,edge='#53382e'){
  c.save();c.translate(1,thickness+2);shape(p,'#30232b42');c.translate(-1,-2);shape(p,edge);c.restore();shape(p,col,lip,1.35)
 }
 function castShadow(x,y,w,h){
  dot(x+w*.43,y-3,w*.97,h*1.15,'#3c252827');dot(x+w*.24,y-1,w*.8,h*.73,'#2e212444');dot(x,y,w*.6,h*.34,'#251c2395')
 }
 function blade(x,y,angle,length,width,a,b){
  group(x,y,()=>{const l=length,d=width;
    card([0,0,.25*l,-d,.62*l,-.95*d,l,0,.58*l,.72*d,.24*l,.67*d],a,'#edc87c55',1,'#1d3733');
    shape([0,0,l,0,.58*l,.72*d,.24*l,.67*d],b);stroke([2,0,l*.9,0],'#eedb9666',1.1)
  },1,angle)
 }
 function palm(x,y,k,seed){
  group(x,y,()=>{
   castShadow(0,0,32,7);
   card([-6,0,-5,-28,-16,-63,-14,-92,-9,-91,-8,-65,4,-28,5,0],'#95633a');
   stroke([-2,-1,-1,-26,-11,-61,-12,-88],'#cc9b5c',2);
   for(let a=0;a<10;a++){const r=a*TAU/10+.07*rnd(seed+a);blade(-12,-89,r,32+23*rnd(a+seed),6+3*rnd(seed+a+1),['#738950','#526d42','#84994b'][a%3],'#285346')}
  },k)
 }
 function tree(x,y,k,seed){
  group(x,y,()=>{
   castShadow(0,0,34,6);
   card([-7,0,-4,-42,-19,-68,-15,-71,0,-56,10,-83,15,-74,5,-47,7,0],'#7e4e32','#c89868',2);
   for(let a=0;a<4;a++){
    const X=[-17,19,-1,1][a],Y=[-50,-61,-86,-62][a],r=[23,23,27,23][a];
    const p=[];for(let l=0;l<10;l++){let v=l*TAU/10+.15,r1=r*(.86+rnd(seed+a*2+l)*.27);p.push(X+cos(v)*r1,Y+sin(v)*r1*1.13)}
    card(p,['#476648','#638242','#769445','#536b38'][a],'#d0bc6766',2,'#233f34');
    shape([X,Y-r,X+r*.69,Y-r*.63,X+r,Y+.3*r,X,Y+r],'#25463853')
   }
  },k)
 }
 function rainforest(){
  for(let layer=0;layer<3;layer++){
    const y=x=>-237+layer*52+sin(x/181+layer*2)*43+cos(x/331+layer)*23;
    const p=[];for(let x=-1630;x<=1630;x+=25)p.push(x,y(x));p.push(1640,225,-1640,225);
    card(p,['#b9a96e','#89905e','#64805a'][layer],'#efd07c4a',5,'#58664d');
    for(let j=-36;j<36;j++){
      const x=j*46+rnd(9+j)*33;
      (j%5===0?palm:tree)(x,y(x)+20+40*rnd(j+3),(.13+.15*layer)+.27*rnd(j),j*5.7)
    }
  }
 }
 function house(x,y,k,col=0,royal=false){
  group(x,y,()=>{
    castShadow(20,0,101,19);
    for(const X of [-69,-32,8,47,72]){rect(X,-29,6,28,'#4d3529');rect(X,-29,2,27,'#c5945a')}
    card([-77,-30,45,-30,79,-43,79,-27,45,-16,-77,-16],wood,gold);
    const wall=['#e3ac67','#b65438','#d58245','#e1c689'][col],roof=['#b54e31','#934031','#ce6b36','#9f4c35'][col];
    card([-68,-90,42,-89,42,-24,-68,-24],wall);
    shape([42,-89,72,-104,72,-38,42,-24],'#763f32','#da9651');
    for(let a=-66;a<40;a+=8)stroke([a,-80,a,-25],'#85473355',1);
    for(let a=0;a<4;a++){
     const xx=-60+a*26;
     card([xx,-70,xx+17,-70,xx+17,-42,xx,-42],'#61412e','#f2cf82',1);
     rect(xx+2,-67,13,22,'#e79f4a');rect(xx+2,-66,5,19,'#ffe095');
     stroke([xx+8,-68,xx+8,-44],'#8c5331',2);stroke([xx+2,-57,xx+15,-57],'#76432c',2)
    }
    for(const xx of [48,60])shape([xx,-73,xx+7,-76,xx+7,-53,xx,-50],'#e39740','#52332b',2);
    card([-80,-80,-44,-127,57,-127,87,-92,42,-76],roof);
    shape([57,-127,86,-93,41,-77],'#622f2a','#ffce86');
    for(let j=0;j<6;j++){const v=j/6;stroke([-45-v*34,-125+v*44,56-v*14,-125+v*46],'#e396576e',2)}
    for(let j=0;j<12;j++)stroke([-42+j*8,-124,-75+j*10,-81+j*.22],'#70291f79',1.55);
    card([-56,-136,-45,-129,51,-129,66,-138,59,-125,-46,-124],'#e7b359','#ffe1a0',2);
    card([-85,-89,-75,-83,40,-80,51,-87,45,-76,-80,-78],honey,linen,1);
    for(let j=0;j<12;j++){const X=-74+10*j;shape([X,-77,X+5,-71,X+8,-77],'#6a392b')}
    if(royal){
     card([-51,-125,-13,-163,25,-125],'#a35835',gold);
     card([-64,-121,-13,-174,38,-121,22,-124,-13,-160,-48,-124],'#e7b251','#ffe1a2',3);
     shape([-22,-137,-13,-146,-4,-137,-13,-129],gold);
     stroke([-13,-170,-13,-186],'#593326',3);
     card([-13,-185,17,-181,-13,-174],'#b5382c')
    }
    for(let j=0;j<5;j++)card([-24-j*3,-24+5*j,1-j*3,-24+5*j,3-j*3,-20+5*j,-25-j*3,-20+5*j],'#c69353','#edc38e',1)
  },k)
 }
 function town(){
  for(let j=-10;j<=10;j++){
    const x=j*139+25*rnd(j+2),y=-88+19*sin(j*1.7);
    if(i!==0||abs(x)>460)house(x,y,.72+.26*rnd(j+17),(j+10+i)%4,i===3||i===4||i===6);
    else if(j===1||j===2)house(x,y,.5,0);
    if(j%2===0)palm(x-70,y+8,.91+rnd(j+82)*.34,j+9);else tree(x-63,y+4,.92,j)
  }
  for(let j=-17;j<=17;j++){const x=j*78+9; if(abs(x)>270)(j%2?palm:tree)(x,-36+sin(j)*20,1+rnd(j+13)*.36,j+7)}
 }
 function bake(fn,blur){
  const paper=document.createElement('canvas');paper.width=3000;paper.height=740;
  c=paper.getContext('2d');c.translate(1500,505);fn();c=ink;
  if(!blur)return paper;
  const lens=document.createElement('canvas');lens.width=paper.width;lens.height=paper.height;
  const q=lens.getContext('2d');q.filter='blur('+blur+'px)';q.drawImage(paper,0,0);return lens
 }
 function atmosphere(){
  const a=brightness,n=1-a,sky=grad(-560,430,colours([23,44,75],[239,182,128],a),colours([81,115,139],[255,230,165],a));
  rect(-2100,-2000,4200,2350,sky);
  const sx=-131+33*sin(t*.09),sy=mix(-214,-329,a);
  halo(sx,sy,212,'rgba(255,222,146,'+(.23+a*.56)+')');dot(sx,sy,42,42,colours([229,232,216],[255,242,194],a));
  if(n>.04){c.save();c.globalAlpha=n;for(let j=0;j<80;j++)dot((rnd(j)-.5)*1840,-173-rnd(j+332)*614,1.3,1.3,'#fff4cd');c.restore()}
  for(let j=-4;j<5;j++){
   const x=250*j+30*cos(t*.12+j),y=-317+sin(j*74)*47;group(x,y,()=>{shape([-86,0,-55,-8,-21,-9,-11,-16,25,-14,35,-7,65,-4,86,1],a>.4?'#fff0d366':'#d3dcdf28')})
  }
  c.drawImage(horizon,-1500+tx*.46,-505-6*(zoom-1));
  c.drawImage(settlement,-1500+tx*.21,-505);
  // The amber paper windows live behind the actors, not on a screen-space filter.
  if(n>.15)for(let j=-4;j<=4;j++){
   if(i===0&&j!==1&&j!==2)continue;
   const x=139*j+25*rnd(j+2)+tx*.21,y=-88+19*sin(j*1.7),k=i===0?.5:.72+.26*rnd(j+17);
   for(let l=1;l<4;l++){
    const xx=x+(-51+l*26)*k,yy=y-56*k;
    halo(xx,yy,27*k,'rgba(255,178,53,'+.78*n+')');rect(xx-3*k,yy-6*k,5*k,12*k,'#ffe297')
   }
  }
  for(let j=-4;j<=4;j++){
   if(i===0&&j!==1&&j!==2)continue;
   const x=139*j+25*rnd(j+2)+tx*.21,y=-88+19*sin(j*1.7),k=i===0?.5:.72+.26*rnd(j+17);
   if(j%2===0||j===1){
    c.beginPath();for(let l=0;l<35;l++){let q=l/34,u=(q+t*.095)%1,dx=8*sin(u*10+t*.4)+3*cos(q*TAU);let xx=x-29*k+dx+q*11,yy=y-125*k-q*52;if(l===0)c.moveTo(xx,yy);else c.lineTo(xx,yy)}
    c.strokeStyle='#fff3ce92';c.lineWidth=1.8;c.stroke()
   }
  }
  for(let j=0;j<5;j++){const x=(t*24+j*70)%1400-700,y=-277+23*sin(j*5+t*.7);stroke([x-10,y-4*sin(t*4+j),x,y+2,x+11,y-4*sin(t*4+j)],'#504a40a8',1.7)}
 }
 function coast(){
  const boat=[1,6].includes(i),offset=boat?-49:i===4?-18:0;
  const bank=x=>offset+64-63*smooth(x,40,201)+14*sin(x*.018)+8*sin(x*.037-2.3);
  const strip=(h,color,l,lip,edge,move=0)=>{
   let p=[];const lo=-min(1800,W/s*.7+350),hi=-lo;
   for(let x=lo;x<hi;x+=13)p.push(x,bank(x+move)+h+sin(x*.021+h*.018)*h*.035);
   for(let x=hi;x>=lo;x-=24)p.push(x,-86+7*sin(x/78)+3*cos(x/33));
   card(p,color,lip,l,edge);
  };
  rect(-2100,-72,4200,1700,grad(-30,470,'#71aaa3','#1d5660'));
  for(let j=6;j>=1;j--){
   const h=j*j*9+5;strip(h,['','#76aba0','#79b5ab','#60a09d','#568d91','#487883','#3e717c'][j],5,'#baddc29c','#234756',j*8+sin(t*.6+j)*7)
  }
  strip(3,'#875436',7,'#de995a','#4e3730');
  strip(-5,'#ba864e',6,'#f5cd82','#8b5434');
  strip(-14,grad(-116,184,'#6c8650','#adb25e'),5,'#e1c778','#6d663b');
  for(let j=-18;j<=18;j++){
   const x=j*47+rnd(j+21)*16,y=-85+7*sin(x/78)+3*cos(x/33);
   if(j%5===0||j%7===0)continue;
   group(x,y,()=>{for(let l=0;l<5;l++)blade(0,0,-2.9+l*.65,10+rnd(j+l*7)*14,4.4,'#a3ae54','#657c42')},.75+rnd(j+9)*.46)
  }
  for(let j=0;j<46;j++){let x=1800*(rnd(j*3)-.5),y=bank(x)+32+rnd(200+j)*316;
   const l=8+30*rnd(j+1);x+=8*sin(t+j);stroke([x,y,x+l*.5,y+1,x+l,y-1],'#ebedc570',1.5)}
  for(let j=0;j<94;j++){let x=(rnd(j+114)-.5)*1570,y=mix(-77,bank(x)-27,rnd(j));stroke([x,y,x+9+rnd(j+57)*17,y-2],j%2?'#f0d88159':'#3d4d3440',1.7)}
 }
 function jetty(x,y,k){
  group(x,y,()=>{
   shape([-51,-33,155,31,182,42,102,45,-61,-8],'#28303966');
   for(let j=0;j<6;j++){const X=-42+j*28,Y=-27+j*5.9;rect(X,Y,9,38,'#553427');rect(X+1,Y+2,3,35,'#a86e41')}
   card([-49,-26,113,7,113,13,-49,-19],'#70412f','#ae6d44',1);
   for(let j=0;j<15;j++){const X=-50+j*11,Y=-25+j*2.3;
    card([X,Y,X+10,Y+2,X+39,Y-15,X+29,Y-17],j%2?'#a76943':'#bf8550','#e5b472',3);
    dot(X+8,Y-2,1.3,1,'#66422e')
   }
   for(let j=0;j<4;j++){let X=-43+j*49,Y=-24+j*10;rect(X,Y-14,9,18,'#6c422d');dot(X+4.5,Y-14,5,2.5,'#ebc886')}
  },k)
 }
 function boat(x,y,k,sail=1,red=false){
  group(x,y,()=>{
   dot(17,4,95,11,'#19334164');dot(0,0,72,5,'#132e3d91');
   stroke([-104,1,-58,4,75,4,100,0],'#f6e6b9b0',2);
   group(0,2*sin(t*1.7+x*.01),()=>{
    card([-94,-42,-55,-31,64,-37,101,-55,78,-20,51,-4,-54,-4,-81,-19],'#8a492d','#ffe0a0',4);
    shape([-86,-34,-48,-25,68,-31,94,-46,66,-14,-54,-10],'#c77b3b');
    stroke([-76,-25,-44,-16,60,-20,81,-33],gold,3);
    shape([-92,-41,-56,-49,65,-49,99,-54,67,-36,-54,-30],'#53352e',gold,1);
    for(let j=0;j<5;j++)stroke([-55+24*j,-46,-51+24*j,-33],'#ab8250',4);
    stroke([-12,-33,-12,-152],'#714530',5);stroke([-13,-35,-13,-151],gold,1.5);
    stroke([-82,-39,-12,-148,91,-49],'#654836',1.4);
    card([-12,-154,19,-148,-12,-140],'#b64330');
    const h=.08+.92*sail;
    group(-9,-46,()=>{
     card([0,0,0,-98,67,-8],red?'#d55831':'#fff0c9','#fff1c0',2);
     shape([0,-98,21,-24,67,-8],red?'#a93d2b':'#d7aa71');
     stroke([0,-98,22,-24,0,0],red?'#ffab5b':'#efc583',1.5);
     card([-8,-4,-8,-82,-60,-12],'#d7a96c','#ffe7b4',2);shape([-8,-77,-25,-22,-59,-13],linen)
    },1,0,h)
   },1,.023*sin(t*1.4+k))
  },k)
 }
 function person(name,x,y,height){
  const a=imgs[name];if(!a?.naturalWidth)return;
  const w=height*a.width/a.height;castShadow(x,y,w*.73,w*.19);c.save();c.shadowColor='#34202b66';c.shadowBlur=4*s;c.shadowOffsetX=4*s;c.drawImage(a,x-w/2,y-height,w,height);c.restore()
 }
 function melakaTree(){
  group(-194,5,()=>{
   castShadow(0,0,79,15);
   card([-43,1,-23,-13,-12,-85,-31,-143,-80,-200,-72,-208,-13,-172,10,-247,25,-246,9,-172,79,-216,99,-210,42,-165,8,-125,19,-47,16,-23,47,2,8,-4,-12,1],'#905733','#f2c280',5);
   shape([-23,-6,-12,-78,-30,-132,-4,-98,-4,-39,2,-176,18,-183,8,-131,12,-92,12,-17,37,0,4,-9], '#b37844');
   stroke([-23,-6,-8,-49,-12,-110,-28,-156],'#e2b464',3);stroke([11,-33,2,-84,3,-139,44,-181],'#5b392f',4);
   for(let j=0;j<11;j++){
    let x=cos(j*2.4)*113*rnd(j+18)+j*6,y=-219+sin(j*2.4)*48,p=[];
    for(let q=0;q<14;q++){let a=q*TAU/14,r=43+12*rnd(q*2+j);p.push(x+cos(a)*r*1.26,y+sin(a)*r*.94)}
    card(p,['#456e40','#749143','#567736','#8c9e46'][j%4],'#e5cf7944',4,'#364c34');
    for(let v=0;v<5;v++){const a=v*1.295+.7*j;
     blade(x+13*cos(a),y+10*sin(a),a,28,9,'#abb456','#638041')
    }
    for(let l=0;l<3;l++)dot(x+20+l*6,y+26+5*(l%2),4,4,'#d6b458')
   }
  },1,.004*sin(t))
 }
 function creature(x,y,small,stride,turn,kick=0){
  const hide=small?'#ffebbe':'#b05a35',shade=small?'#cfa46b':'#6a3629',edge=small?'#fffcdf':'#f5bb79';
  group(x,y,()=>{
   for(let j=0;j<4;j++){
    const front=j%2===0;let a=.6*sin(stride+(j===0||j===3?0:Math.PI))*((go||wait)?.18:1);
    if(!front)a+=kick*1.46;
    group(front?18:-19,-25,()=>{
     card([-4,-4,4,-4,2,12,4,23,-4,23,-5,13],j<2?shade:hide,edge,1);
     shape([-4,20,4,20,8,25,-4,25],'#483330')
    },1,a)
   }
   if(!small)card([-23,-32,-43,-39,-46,-53,-40,-47,-37,-55,-34,-44,-21,-41],shade,edge);
   card([-29,-27,-32,-38,-24,-47,-6,-50,18,-48,26,-55,31,-41,24,-23,10,-18,-16,-18],hide,edge);
   shape([-27,-25,-9,-27,12,-28,23,-33,22,-23,8,-18,-16,-18],small?'#fff9da':'#efbe86');
   shape([-25,-42,-9,-49,10,-47,-5,-44,-22,-34],shade);
   if(small)for(let j=0;j<4;j++)dot(-14+j*7,-38-3*(j%2),2.4,2,'#fffef0');
   group(22,-42,()=>{
    card([-9,-9,-19,-28,-5,-24,0,-15,12,-17,17,-27,21,-18,19,-12,22,-6,36,0,31,7,15,9,5,11,-5,6],hide,edge);
    shape([-8,-11,-16,-25,-5,-20,-2,-12],small?'#c88462':'#543229');
    if(!small)card([-8,-13,4,-8,1,8,-10,13,-14,1],shade,'#df9153');
    shape([12,5,33,-1,34,5,23,9,8,9],small?'#fffddd':'#f0c98c');dot(33,1,4,3,'#412a29');
    dot(13,-6,4.7,5.7,'#33232a');dot(14,-8,1.6,1.7,'#fff4be');
    if(!small)stroke([-6,11,5,12,10,8],'#bc3631',4)
   },1,.06*sin(t*3)-.15*kick)
  },turn,0,abs(turn))
 }
 function splash(x,y,v){
  if(v<0||v>1)return;
  c.save();c.globalAlpha=1-v;dot(x,y,23+56*v,4+15*v,'#fef4c8');dot(x,y,19+48*v,2+14*v,'#438a8c');
  for(let j=0;j<18;j++){
   const u=rnd(j*2+5)*2-1;let dx=u*v*94,dy=-(1-.45*abs(u))*(62+rnd(2+j)*52)*sin(v*Math.PI);
   card([x+dx-5,y+dy,x+dx+u*7,y+dy-13,x+dx+6,y+dy+6],j%2?'#c3e6cf':'#79cabe','#fff3cc',1)
  }
  c.restore()
 }
 function legend(p){
  melakaTree();person('parameswara',-136,0,167);
  const chase=smooth(at,1.05,6.35),leap=sin(unit((p-.03)/.72)*Math.PI),fall=smooth(p,.29,1.47);
  const x=mix(371,23,chase),y=-5-abs(sin(at*7))*9*sin(Math.PI*chase);
  const bx=mix(510,112,chase)+61*fall,by=5+86*fall-57*sin(fall*Math.PI)-abs(sin(at*6))*9*sin(Math.PI*chase);
  // Run along the bank; on the last beat the little deer turns and kicks backwards.
  const dx=x+18*leap-19*smooth(p,.7,1.8);
  castShadow(dx,5,38,8);creature(dx,y-leap*30,true,at*6,-1.05,leap);
  if(fall<.83)castShadow(bx,12,44,8);
  if(fall<1)group(bx,by,()=>creature(0,0,false,at*6,-1.14),1,fall*.85);
  if(fall>=.93){
   const swim=smooth(p,1.3,5.7);
   c.save();c.beginPath();c.rect(80,4,640,84+3*sin(t*3));c.clip();creature(170+206*swim,127+4*sin(t*2),false,t*3,1.03);c.restore();
   stroke([127+206*swim,92,181+206*swim,95,227+206*swim,90],'#fff0c3',2)
  }
  splash(173,91,(p-1.16)/1.2)
 }
 function scale(p){
  const f=go?mix(release,1,smooth(p,0,.56)):u;
  group(31,11,()=>{
   castShadow(0,0,103,17);
   card([-63,0,-52,-12,52,-12,65,0],wood,gold,4);card([-8,-9,-7,-132,0,-146,8,-130,7,-9],'#b67b3d');
   stroke([-3,-125,-3,-15],gold,3);
   group(0,-116,()=>{
    card([-105,-5,104,-5,104,4,-105,4],honey,linen,2);
    for(let j=-8;j<=9;j++)stroke([j*10,-4,j*10,1],'#724029',1);
    for(let j of [-1,1]){
     const X=j<0?-72:103-f*34;
     group(X,0,()=>{
      stroke([-30,59,0,0,30,59],'#916338',2);
      card([-34,57,34,57,21,69,-22,69],'#c58a43',gold);
      if(j<0){for(let l=0;l<27;l++)dot((rnd(l+8)-.5)*43,54-rnd(l+17)*15,4,4,['#362521','#71503a','#9b7044'][l%3])}
      else card([-17,55,-13,36,-5,35,-6,28,6,28,5,35,13,36,17,55],'#876240','#f5d493')
     },1,-.19*(1-f))
    }
    dot(0,0,9,9,dark);dot(0,0,5,5,gold)
   },1,.19*(1-f)+.047*sin(p*8)*Math.exp(-p*1.8))
  })
 }
 function roll(x,y,k,f,mark){
  group(x,y,()=>{
   const w=15+86*f;
   castShadow(0,3,w*.92,10);
   card([-w,0,-w,-115,w,-115,w,0],linen,gold,4);
   if(f>.38){
    rect(-w+9,-106,w*2-18,98,'#b97237');rect(-w+12,-103,w*2-24,92,'#f9dfa6');
    for(let j=0;j<4;j++)stroke([-w+25,-43+7*j,w-25-j*5,-43+7*j],'#975d39',1.8);
    if(mark){shape([-33,-62,32,-62,22,-51,-24,-51],wood);shape([-4,-64,-4,-95,25,-64],'#a84230');stroke([-6,-96,-6,-62],dark,2)}
    else{shape([-35,-75,0,-94,35,-75],wood);for(let j=-1;j<=1;j++)rect(j*20-4,-74,8,19,wood);rect(-32,-55,64,5,wood)}
   }
   for(let j of [-w,w]){rect(j-6,-120,12,126,'#ad693a');rect(j-4,-118,6,124,'#f6c671');dot(j,-119,6,3,gold)}
  },k)
 }
 function envelope(x,y,k){
  group(x,y,()=>{
   card([-46,-29,46,-29,46,29,-46,29],linen,gold,3);
   shape([-46,-29,0,6,46,-29],'#f5ce8d','#975638');stroke([-46,28,-11,-2,0,5,11,-2,46,28],'#ab794a',1.5);
   dot(0,5,13,13,'#a63727');dot(0,5,8,8,'#d56935');shape([-5,5,0,-1,5,5,0,11],gold)
  },k,-.08)
 }
 function lantern(x,y,k,f){
  group(x,y,()=>{
   if(f>.05)halo(0,0,180,'rgba(255,190,74,'+(.84*f)+')');
   stroke([0,-128,0,-61],dark,2);
   card([-21,-54,21,-54,43,-25,42,20,20,49,-20,49,-42,20,-43,-25],f<.5?'#883a2d':'#ed8137',gold);
   shape([-20,-53,20,-53,28,-16,27,16,20,49,-20,49,-27,16,-28,-16],f<.5?'#bd5530':'#ffcc62');
   for(let j=-4;j<=4;j++){const w=39-abs(j)*3;stroke([-w,j*10,w,j*10],'#86392079',1.7)}
   rect(-23,-59,46,8,'#6c3b27');rect(-23,48,46,8,'#6c3b27');rect(-4,56,8,22,honey);
   if(f>.1)halo(0,0,66,'rgba(255,235,142,'+.8*f+')')
  },k,.045*sin(t*2+x))
 }
 function actionScene(p){
  let f=go?mix(release,1,smooth(p,0,.6)):u,late=smooth(p,.6,4.45);
  if(i===0){legend(p);return}
  if(i===1||i===6){
   jetty(-211,60,.83);person(cast[i],-142,47,135);
   const x=i===1?10+145*late:-87+164*f+72*late;
   boat(x,114+8*sin(t*1.7),1.22,i===1?f:1,i===6);
   if(i===1&&late>0)boat(404-308*late,190,.67*late,1,true);
   if(i===6&&late>0)group(142,-43,()=>house(0,0,.91,1,true),1,0,max(.01,late+.12*sin(late*Math.PI)));
   return
  }
  if(i===2){person('merchant',-129,0,163);scale(p);return}
  if(i===3){person('merchant',-138,2,165);roll(21-54*f,10,.86,f,false);if(f>.1)roll(26+102*f,17,.82,f,true);return}
  if(i===4){
   jetty(-169,57,.9);person('orang-laut',-105,37,161);boat(136+late*277,109,1,1,true);
   if(late<.38)envelope(-36+145*f+late*277,-39-42*sin(f*Math.PI)+71*f,1.02-.62*f);return
  }
  if(i===5){
   person('alya',-117,0,158);
   group(32,39,()=>{
    castShadow(0,0,111,19);card([-78,-19,-74,-76,70,-76,78,-19],wood,gold);shape([-75,-24,-54,-46,59,-46,78,-24],dark);
    if(f<1)roll(0,-84+88*f,.68-.36*f,.22,false);
    card([-75,-35,75,-35,71,4,-73,4],'#965831',gold,3);for(let q of [-58,56])rect(q,-34,9,37,'#e3ac56');
    group(0,-39,()=>card([-78,0,78,0,74,-42,-74,-42],'#b8793f',gold,2),1,0,max(.02,1-1.15*f));
    if(f>.94)rect(-7,-40,14,18,gold)
   });return
  }
  person('alya',-118,3,169);
  stroke([-231,-154,4,-134,235,-153],dark,3);
  for(let j=-3;j<=3;j++)lantern(j*82,-75-7*abs(j),j===0?.94:.48,j===0?f:smooth(p,abs(j)*.33,abs(j)*.33+.49));
  if(late>.3){castShadow(9+55*late,16,29,6);creature(9+55*late,16,true,t*.9,.78)}
 }
 function front(){
  for(const side of [-1,1]){
   group(side*max(270,W/s*.48)+tx*-.2,175+12*sin(t*.32),()=>{
    for(let j=0;j<9;j++)blade(0,0,Math.PI*j/9-2.95+.04*sin(t+j),100+91*rnd(j+22),18+15*rnd(j),j%2?'#355b41':'#587b48','#203f36')
   },1)
  }
  for(let j=0;j<18;j++){
    const x=(rnd(j+86)-.5)*1130+sin(t*.71+j)*16,y=141-((t*11+j*51)%400);
    dot(x,y,1.5,1.5,'#f9e8a58a')
  }
 }
 function painted(){
  const p=go?quiet?Math.max(elapsed,1.72):elapsed:0;
  const warm=i===0?smooth(at,.1,5.3):i===5?.16:i===7?.1+.72*smooth(p,0,3.9):.91;
  brightness=warm;
  zoom=quiet?1:1+.13*smooth(at,0,5.9)+.09*smooth(p,0,1.5)-.15*smooth(p,2.3,6.4);
  const [cx,cy]=focuses[i];
  tx=quiet?0:cx*(1-smooth(at,.35,5.75))+(i===0?26*smooth(at,1.6,6.4)-79*smooth(p,2,6):0)+4*sin(t*.43);
  ty=quiet?0:cy+5*sin(t*.38);
  s=min(W/Math.max(493,Math.min(880,400+W*.23)),H/558)*zoom;
  ox=W*.5-tx*s;oy=H*(W/H<.79?.528:.558)-ty*s;
  c.setTransform(D*s,0,0,D*s,D*ox,D*oy);
  atmosphere();coast();
  if(i!==0&&i!==1&&i!==6){jetty(220,61,.95);boat(-305,104,.66,1,true)}
  if(i===0){jetty(254,46,.86);boat(290-26*sin(t*.4),115,.66,1);boat(-101+22*cos(t*.32),164,.57,1,true)}
  actionScene(p);front();
  c.setTransform(D,0,0,D,0,0);
  night=1-warm;
  if(night>.01){
   rect(0,0,W,H,'rgba(9,31,67,'+night*.64+')');
   group(ox,oy,()=>{
    if(i===7)for(let j=-3;j<=3;j++)if(go&&p>abs(j)*.33)halo(j*82,-75-7*abs(j),j?40:88,'#ffe58aad')
   },s)
  }
  if(grain){c.save();c.globalAlpha=.19;c.globalCompositeOperation='soft-light';rect(0,0,W,H,grain);c.restore()}
  let vignette=c.createRadialGradient(W*.5,H*.45,min(W,H)*.2,W*.5,H*.45,Math.hypot(W,H)*.63);
  vignette.addColorStop(0,'#12212d00');vignette.addColorStop(1,'#0d1d37a9');rect(0,0,W,H,vignette);
  if(wait){
   const [x,y]=target(),[dx,dy]=vectors[i],r=max(23,min(42,s*36));
   c.save();c.translate(x,y);c.lineWidth=2;c.strokeStyle='#fff5ca';c.shadowColor='#452717';c.shadowBlur=4;
   c.beginPath();c.arc(0,0,r+3*sin(t*4),0,TAU);c.stroke();
   if(dx||dy){
    const a=Math.atan2(dy,dx),len=Math.max(r+26,Math.hypot(dx,dy)*s);
    group(0,0,()=>{stroke([r+5,0,len,0],linen,2.8);stroke([len-11,-7,len,0,len-11,7],linen,3)},1,a)
   }
   c.restore()
  }
 }
 function target(){
  const p=[[23,-38],[4,40],[124,-42],[20,-48],[-36,-39],[32,-85],[-87,49],[0,-75]][i],v=vectors[i];
  return [ox+(p[0]+v[0]*u)*s,oy+(p[1]+v[1]*u)*s]
 }
 function fit(){
  W=stage.clientWidth;H=stage.clientHeight;D=min(devicePixelRatio||1,1.6,1700/max(W,H));
  stage.width=Math.round(W*D);stage.height=Math.round(H*D);
  if(imgs['tebing-cardstock']?.naturalWidth)grain=ink.createPattern(imgs['tebing-cardstock'],'repeat')
 }
 function setPhase(v){
  panel.dataset.phase=v;
  $('jump').textContent=v==='after'?'Terus ke akhir babak':'Terus ke aksi';
  $('perform').hidden=$('gesture').hidden=v!=='action';
  $('advance').hidden=$('book').hidden=v!=='done';
  $('jump').hidden=$('pause').hidden=v==='done'||v==='action';
  $('pause').textContent=paused?'Sambung':'Berhenti sekejap';
 }
 function caption(v){if(lastCaption!==v){$('caption').textContent=v;lastCaption=v}}
 function begin(j){
  i=j;shot=campaign[i];go=wait=paused=end=false;elapsed=at=t=u=0;drag=null;
  sound.reset();events.chapter(i);
  $('era').textContent=(i+1)+' / 8 · '+shot.era+' · '+shot.tag;
  $('actTitle').textContent=shot.title;
  $('perform').textContent=shot.action;
  $('advance').textContent=i===7?'Tamat · Lihat babak':'Seterusnya →';
  $('gesture').textContent=tips[i];
  if(!panel.open)panel.showModal();
  panel.focus();setPhase('before');caption(shot.before[0]);fit();
  if(!horizon)horizon=bake(rainforest,3.8);
  settlement=bake(town,1.05);last=-1;frame=-1;painted()
 }
 function act(){
  if(!wait)return;
  sound.reset();
  release=u;drag=null;wait=false;go=true;u=1;elapsed=0;
  setPhase('after');caption(shot.after[0]);panel.focus();painted()
 }
 function frameTick(ms){
  if(!panel.open)return false;
  if(W!==stage.clientWidth||H!==stage.clientHeight)fit();
  if(frame>=0&&ms-frame<31)return true;
  const dt=last<0?0:max(0,min(.15,(ms-last)/1000));frame=last=ms;
  if(paused||document.hidden||events.overlay()){sound.silence();return true}
  if(!quiet)t+=dt;
  if(!go){
   const timing=sound.timing(i,'before');
   if(!wait&&at<timing.total)at=min(timing.total,sound.advance(i,'before',at,dt));
   if(at>=timing.total&&!wait){wait=true;setPhase('action');$('perform').focus({preventScroll:true})}
   if(at>=timing.mark)caption(shot.before[1])
  }else{
   const timing=sound.timing(i,'after');
   if(elapsed<timing.total)elapsed=min(timing.total,sound.advance(i,'after',elapsed,dt));
   if(elapsed>=timing.mark)caption(shot.after[1]);
   if(elapsed>=timing.total&&!end){end=true;setPhase('done');$('advance').focus({preventScroll:true});events.seen(i)}
  }
  if(wait||end)sound.interlude();
  painted();return true
 }
 function skip(){
  paused=false;
  if(wait){act();return}
  if(end){next();return}
  sound.reset();
  if(go)elapsed=sound.timing(i,'after').total;else at=sound.timing(i,'before').total;
  frame=-1;frameTick(performance.now());$('pause').textContent='Berhenti sekejap'
 }
 function next(){if(i===campaign.length-1)events.chapters(i);else begin(i+1)}
 $('jump').onclick=skip;$('perform').onclick=act;
 $('pause').onclick=()=>{paused=!paused;if(paused)sound.silence();$('pause').textContent=paused?'Sambung':'Berhenti sekejap'};
 $('chapters').onclick=()=>events.chapters(i);$('book').onclick=()=>events.note(i);
 $('repeat').onclick=()=>begin(i);$('advance').onclick=next;
 panel.oncancel=e=>{e.preventDefault();events.chapters(i)};
 panel.onkeydown=e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||events.overlay())return;
  if(e.key.toLowerCase()==='e'||(e.key===' '||e.key==='Enter')&&e.target===panel){e.preventDefault();e.stopPropagation();skip()}
 };
 stage.onpointerdown=e=>{
  if(!wait||drag)return;
  const [x,y]=target();
  if(Math.hypot(e.clientX-x,e.clientY-y)>max(58,71*s))return;
  if(!vectors[i][0]&&!vectors[i][1]){act();return}
  stage.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 stage.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const [dx,dy]=vectors[i];
  u=unit(((e.clientX-drag.x)*dx+(e.clientY-drag.y)*dy)/(s*(dx*dx+dy*dy)));
  if(u>.72)act()
 };
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId){drag=null;u=0}
 };
 return {begin,frameTick}
}
