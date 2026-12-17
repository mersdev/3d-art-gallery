const hues=[
 ['#b9c98a','#4c8d83','#236965','#cb7343','#456c45'],['#c6c584','#4b918e','#186365','#be643f','#4a714d'],['#dbc28a','#6e9a86','#3b7469','#c06a3d','#657952'],['#aeb987','#5c9585','#306959','#bb6642','#455c55'],['#bccb99','#638f8b','#457e78','#ba6642','#54784e'],['#adb18d','#637b7f','#3f5c68','#a34e37','#586655'],['#c2c691','#589695','#337975','#c56e43','#53794d'],['#cbc59f','#5c9992','#367b75','#b35842','#547656']];
const esc=(s)=>String(s).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const path=(d,fill,stroke='',w=1)=>'<path d="'+d+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"':'')+'/>';
const rect=(x,y,w,h,fill,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
const oval=(x,y,r,l,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+l+'" fill="'+fill+'"/>';
const circ=(x,y,r,fill)=>oval(x,y,r,r,fill);
const label=(x,y,s,fill='#183d38',size=16)=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="system-ui,sans-serif" font-size="'+size+'" text-anchor="middle" font-weight="750">'+esc(s)+'</text>';
const stroke=(d,c,w=2)=>path(d,'none',c,w);
const tint=(c,v)=>shade(c,v);
function tree(col,i=0){return path('M-8 0 Q-15 -20 -7 -56 L-4 -95 9 -92 Q8 -57 18 -18 L6 0Z','#885637','#633e30',2)+path(i?'M0 -60 C-40 -53 -49 -84 -32 -98 C-53 -124 -25 -135 -13 -130 C0 -164 22 -150 29 -126 C63 -132 65 -104 42 -91 C44 -69 20 -57 0 -60Z':'M0 -67 C-30 -63 -48 -80 -28 -100 C-54 -120 -28 -147 -7 -135 C4 -162 41 -144 37 -119 C65 -124 68 -93 42 -85 C41 -66 18 -58 0 -67Z',col,tint(col,-.42),2)+path('M-30 -105 Q-14 -131 8 -135 Q18 -136 24 -128 Q7 -124 -6 -115Z',tint(col,.3))+stroke('M0 -69 Q-1 -92 -13 -105 M6 -69 Q18 -89 35 -97',tint(col,-.42),2);}
function palm(col){return path('M-7 0 Q4 -57 22 -107 L28 -104 Q15 -59 9 0Z','#9a6744','#684430',2)+path('M24 -102 Q-8 -129 -43 -104 Q-3 -112 17 -98 Q-16 -108 -31 -78 Q-2 -90 22 -96 Q41 -111 73 -99 Q57 -129 26 -108 Q39 -143 9 -153 Q21 -135 22 -110 Q-15 -147 -43 -132 Q-2 -128 24 -102 Q46 -96 59 -73 Q61 -93 28 -105Z',col,tint(col,-.45),2)+circ(23,-101,7,'#ad7947');}
function house(wall,roof,wide=false){
 const w=wide?76:48,h=wide?98:80;
 return path('M'+(-w)+' -16 H'+w+' V-'+h+' L'+(-w)+' -'+h+'Z',wall,tint(wall,-.34),2)+path('M'+w+' -16 l24 -17 V-'+(h+16)+' l-24 16Z',tint(wall,-.24))+path('M'+(-w-14)+' -'+(h-2)+' Q-'+(w*.47)+' -'+(h+28)+' 0 -'+(h+48)+' Q'+(w*.47)+' -'+(h+28)+' '+(w+13)+' -'+(h-2)+'Z',roof,tint(roof,-.48),2)+path('M0 -'+(h+48)+' l24 -13 Q'+(w+11)+' -'+(h+30)+' '+(w+38)+' -'+(h+22)+' l-25 24Z',tint(roof,-.24))+stroke('M'+(-w)+' -'+(h+5)+' Q0 -'+(h+30)+' '+w+' -'+(h+5),tint(roof,.45),2)+rect(-11,-55,22,37,'#3e3f38')+rect(-w+10,-65,17,20,'#f2c77d',2)+rect(w-27,-65,17,20,'#f2c77d',2)+stroke('M-'+(w-4)+' -29 H'+(w-4),tint(wall,-.3),2)+path('M-18 -17 h35 l17 15 h-70Z','#a77d52')+rect(-w+1,-16,7,16,'#644c3b')+rect(w-8,-16,7,16,'#644c3b');
}
function ship(sail='#eed29b',body='#845238',flag='#ae5440',big=true){
 let w=big?102:71;
 return path('M'+(-w)+' -42 Q'+(-w+22)+' -17 '+(-w+42)+' -7 H'+(w-41)+' Q'+(w-14)+' -17 '+w+' -51 L'+(w-25)+' -43 Q0 -30 '+(-w+8)+' -45Z',body,tint(body,-.48),2)+stroke('M'+(-w+24)+' -28 Q0 -15 '+(w-22)+' -32',tint(body,.5),3)+stroke('M-13 -36 L-16 -173 M58 -40 L55 -119','#644733',4)+path('M-18 -165 Q18 -157 39 -131 Q37 -86 -7 -67 Q-27 -111 -18 -165Z',sail,tint(sail,-.28),2)+path('M-20 -155 Q-49 -144 -68 -121 Q-64 -87 -25 -72 Q-33 -114 -20 -155Z',tint(sail,-.08),tint(sail,-.30),2)+path('M54 -115 Q77 -102 83 -83 Q75 -61 57 -55 Q61 -81 54 -115Z',tint(sail,-.08),tint(sail,-.25),2)+stroke('M-20 -123 Q8 -117 35 -118 M-7 -86 Q9 -91 22 -102 M-62 -119 Q-35 -111 -26 -111',tint(sail,-.26),2)+path('M-16 -173 l46 7 -18 10 -30 -6Z',flag,tint(flag,-.22),1);
}
function crates(n=4){return Array.from({length:n},(_,i)=>{let x=-48+i*30,y=-31+(i%2)*9,c=i%2?'#b87f49':'#d09958';return rect(x,y,26,25,c,2)+path('M'+x+' '+y+' l9 -8 h25 l-8 8Z','#edb878')+path('M'+(x+26)+' '+y+' l8 -8 v25 l-8 8Z','#905735')+stroke('M'+(x+2)+' '+(y+3)+' l22 19 M'+(x+23)+' '+(y+3)+' l-21 19','#9f6540',1.4)}).join('');}
function scroll(c='#e9ce95'){return path('M-70 0 Q-77 -29 -70 -67 L-75 -126 Q-32 -138 0 -124 Q32 -139 75 -126 Q65 -92 67 -58 L70 0 Q34 -11 0 -2 Q-34 -13 -70 0Z',c,tint(c,-.42),2)+path('M0 -123 Q-5 -73 0 -2 Q10 -18 15 -125Z',tint(c,-.11))+Array.from({length:6},(_,i)=>stroke('M-59 '+(-105+i*13)+' q23 -4 47 -1 M13 '+(-105+i*13)+' q22 -5 43 -1',tint(c,-.43),1.8)).join('')+circ(44,-35,10,'#a64d36');}
function fort(c='#a08468'){return path('M-107 0 V-91 H-88 V-108 H-68 V-92 H-48 V-121 H-26 V-93 H0 V-112 H24 V-91 H48 V-118 H72 V-90 H99 V0Z',c,tint(c,-.43),2)+path('M99 0 l37 -20 v-72 l-37 13Z',tint(c,-.28))+path('M-29 0 V-40 Q0 -81 29 -39 V0Z','#473c38')+path('M-16 0 V-38 Q0 -60 17 -39 V0Z','#64635b')+Array.from({length:5},(_,r)=>Array.from({length:7},(_,i)=>stroke('M'+(-96+i*28+r%2*7)+' '+(-17-r*14)+' h12',tint(c,-.21),1.1)).join('')).join('');}
function scale(){return rect(-8,-76,16,69,'#825533',3)+path('M-67 -61 Q0 -90 67 -61 L62 -54 Q0 -76 -62 -54Z','#b87f4a','#79482f',2)+stroke('M-48 -61 l-24 37 h45Z M45 -61 l-23 37 h45Z','#825533',2)+path('M-75 -26 Q-48 -8 -24 -26Z M21 -26 Q46 -8 70 -26Z','#cbb075','#876849',1)+path('M-33 0 l12 -12 h43 l10 12Z','#9b673a');}
function pin(name,c='#b75741'){return path('M-59 0 v-59 l117 5 v46Z',c,tint(c,-.43),2)+path('M-59 -59 l117 5 -11 8 -106 -6Z',tint(c,.4))+label(0,-26,name,'#fff1c9',15);}
function card(name,x,y,s,lag,draw){return '<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse class="shadow" cx="19" cy="2" rx="63" ry="13"/><g class="piece" style="--delay:'+lag+'ms">'+draw+'</g></g>';}
function waterPath(i){return [
 'M343-30 C525 51 516 103 473 151 C419 207 340 227 293 286 C249 341 224 379 172 457 L-70 457 L-84 345 C29 339 75 299 114 247 C165 182 237 142 278 87 C309 44 303 5 252 -30Z',
 'M180-10 C355 24 387 104 363 156 C319 249 542 261 471 443 H-50 V-8Z',
 'M545 -30 C503 79 649 125 473 206 C390 244 378 315 355 435 H-22 V254 C168 221 156 169 250 129 C375 76 266 40 354 -30Z',
 'M-40 305 C149 258 244 316 363 301 C510 274 555 196 826 200 V411 H-40Z',
 'M-40 253 C64 159 240 170 333 208 C438 249 606 121 826 151 V411 H-40Z',
 'M-50 45 C230 6 244 117 357 160 C493 228 498 307 530 458 H-60Z',
 'M420 -30 C314 59 438 103 373 164 C307 230 174 226 189 302 C198 350 295 362 337 440 H537 C485 357 351 344 369 302 C391 247 568 213 531 130 C498 65 496 17 626 -30Z',
 'M606 -30 C568 26 619 110 517 173 C418 237 390 210 318 269 C244 329 286 363 141 454 H367 C455 380 411 345 493 286 C572 219 678 240 691 122 C696 65 753 24 797 -30Z'][i];}
function scene(i){
 const [sand,water,deep,red,leaf]=hues[i], r=rng(742+i*31);let out='';
 out+=rect(0,0,780,405,sand)+path('M0 0 H780 V50 C588 72 418 50 284 96 Q116 152 0 104Z',tint(sand,-.10))+path('M-70 313 C31 275 156 276 284 342 C434 402 587 275 816 278 V423 H-70Z',tint(sand,.22));
 out+=path(waterPath(i),water,tint(sand,.55),4);
 for(let j=0;j<6;j++)out+=stroke(waterPath(i),tint(water,.44),.6);
 out+=Array.from({length:140},()=>{let x=r()*780,y=r()*405;return stroke('M'+x.toFixed(1)+' '+y.toFixed(1)+' q'+(r()*6+2).toFixed(1)+' -2 '+(r()*14+3).toFixed(1)+' 0',r()>.5?'#ffffff24':'#23483922',1)}).join('');
 out+=path('M0 352 Q178 397 391 351 Q554 398 780 352 V420 H0Z','#73634231')+path('M0 385 Q168 399 390 369 Q586 399 780 384 V420 H0Z','#efd3a561')+stroke('M389 0 Q383 172 390 381','#6a59414b',3);
 const A=(x,y,s,delay,d)=>card('',x,y,s,delay,d);
 const layouts=[
 [A(583,154,.83,35,tree(leaf)),A(650,163,.71,68,palm(leaf)),A(525,216,.65,100,house('#d29a56',red)),A(692,275,.98,127,tree(leaf)),A(579,302,.85,170,house('#d6a66d',red)),A(228,263,.72,210,ship('#f3ddaa')),A(102,336,1.1,270,palm(tint(leaf,-.05)))],
 [A(604,148,.66,20,palm(leaf)),A(696,168,.59,60,house('#dfb179',red)),A(611,230,.82,120,house('#d2a66f',red,true)),A(203,219,.7,90,ship('#d9bc87')),A(433,329,1.35,153,ship('#f7db9c','#7f4b32',red)),A(695,335,1.05,230,crates())],
 [A(618,132,.57,20,palm(leaf)),A(661,201,.90,80,house('#d4a35f',red)),A(495,244,1.0,125,house('#d4a65e',red,true)),A(197,247,.83,145,ship('#f5d097')),A(617,313,1.1,171,scale()),A(484,338,1.11,233,crates()),A(708,356,.53,270,crates())],
 [A(601,187,.63,23,tree(leaf)),A(484,194,1.35,80,house('#dca45e',red,true)),A(327,194,.85,105,house('#d49857','#8f563c',true)),A(629,251,1.01,150,palm(tint(leaf,-.12))),A(251,329,.98,187,scroll('#e9c987')),A(478,345,1.12,230,scroll('#f0d597'))],
 [A(600,155,.65,28,house('#d8ad73',red)),A(664,213,.78,70,tree(tint(leaf,.05))),A(238,241,.58,88,ship('#ddbc8a')),A(427,283,1.12,137,scroll('#edcf92')),A(137,338,.72,170,ship('#f2d09a')),A(635,339,1.02,210,pin('Jaringan',red))],
 [A(632,166,.75,30,palm(leaf)),A(636,250,1.06,61,fort('#a99376')),A(549,274,.72,100,fort('#9b8065')),A(214,261,1.04,120,ship('#b9a68b','#604d3d','#b76449')),A(311,345,.68,165,ship('#e3be8f','#81523b',red)),A(685,354,.92,213,pin('1511',red))],
 [A(157,162,.72,40,tree(leaf)),A(350,218,.65,75,ship('#e6c998')),A(639,189,.72,103,house('#ccb075',red)),A(210,269,.92,137,pin('Bentan',red)),A(474,322,1.0,191,ship('#f0d29c')),A(164,350,.91,224,pin('Kampar','#527a62')),A(677,353,.97,270,pin('Johor Riau','#a95742'))],
 [A(610,150,.71,36,house('#e3b480',red)),A(480,208,1.05,75,house('#d99a72','#94533d',true)),A(223,245,.76,110,fort('#aa8b70')),A(637,273,.95,140,house('#e8bf81','#a46044',true)),A(345,336,.81,208,ship('#e9c888')),A(654,358,.96,240,pin('Warisan','#4a7a68'))]][i];
 out+=layouts.join('');
 return '<svg viewBox="0 0 780 405" role="img" aria-label="'+esc(book[i].view)+'"><defs><filter id="soft"><feGaussianBlur stdDeviation="5"/></filter></defs>'+out+'</svg>';
}
