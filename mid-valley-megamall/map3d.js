"use strict";
(()=>{
const d=window.MALLWAY_DATA,$=id=>document.getElementById(id);
if(!d||!$("map3d"))return;
const floors=["3F","2F","1F","G","LG","P1","P2"];
const floorNames={"3F":"Third Floor","2F":"Second Floor","1F":"First Floor",G:"Ground Floor",LG:"Lower Ground",P1:"Parking Level 1",P2:"Parking Level 2"};
const zoneNames={South:"South Court side",Centre:"Centre Court side",North:"North Court side",East:"East side",Upper:"Upper cinema & bowling"};
const points={South:[145,121],Centre:[359,121],North:[567,121],East:[359,251],Upper:[90,5]};
const paints={
  "3F":["#ffe2b4","#b6756d","#d38679","#f4ac85"],
  "2F":["#e1eacb","#80956d","#a8b38a","#a8bc86"],
  "1F":["#f9dddd","#bc8990","#dda3a7","#e9aab7"],
  G:["#ffe9ce","#c08b78","#d7a28e","#f2ad87"],
  LG:["#e0edf1","#80a9ad","#9fbdbd","#a9d1ce"],
  P1:["#ebe7ee","#afa0b2","#c4b6c4","#bda9c7"],
  P2:["#e3dde7","#a398ad","#b8adbe","#b4a3c1"]
};
const config={floor:"G",view:"level",rot:0,zoom:1,zone:"",type:"all",place:""};
const placeMap=new Map([...d.shops,...d.facilities].map(r=>[r[0],r]));
const facilities=d.facilities;
const kinds={toilet:"Toilets",surau:"Surau",lift:"Lift zone",info:"Information counter",nursing:"Nursing room"};
const marks={South:"S",Centre:"C",North:"N",East:"E",Upper:"U"};
const glyphs={toilet:"M4 2v.1m12 0v.1M3 14V5h3v9m-1.5-8v12m10 0v-6m4 6v-6m-6 1 1.5-8h4l1.5 8ZM10 4v14",surau:"M3 16v-5a7 7 0 0 1 4-6l3-3 3 3a7 7 0 0 1 4 6v5Zm5 0v-3a2 2 0 0 1 4 0v3m-11 0h18",lift:"M2 2h16v16H2Zm4.5 12V6m-2 2 2-2 2 2m5-2v8m-2-2 2 2 2-2",info:"M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-7.5 4V9m0-3v.1",nursing:"M2 11h16a8 8 0 0 1-16 0Zm1-1V3a7 7 0 0 1 7 7"};
function esc(s){return String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[x]);}
const icon=(k,s=16)=>`<svg width="${s}" height="${s}" viewBox="0 0 20 20" aria-hidden="true"><path d="${glyphs[k]||glyphs.info}" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const facilityRow=r=>Boolean(r&&kinds[r[2]]);
const sameFloor=(r,f)=>r[3].some(x=>x[0]===f||x[0]==="LG/P1/P2"&&["LG","P1","P2"].includes(f));
const selection=()=>placeMap.get(config.place);
function availableAmenities(){
  return facilities.filter(r=>{
    if(config.type==="lift")return r[2]==="lift";
    if(config.type==="all"&&r[2]==="lift")return false;
    return r[3]===config.floor&&(config.type==="all"||r[2]===config.type);
  });
}
// Shared orthographic extrusion primitives adapted from our original Mid Valley demo.
// Volumes below are stylised scenery, never geometry, aisle routes or tenants' footprints.
function paintScene(){
  const {rot,view,floor,zone,type}=config,stack=view==="stack";
  const [a,b,c,e]=[[.95,-.50,.128,.55],[.87,.59,-.13,.54],[-.95,.50,-.128,-.55],[-.87,-.59,.13,-.54]][rot];
  const xy=(x,y,z=0)=>[449+a*(x-350)+b*(y-136),(stack?288:223)+c*(x-350)+e*(y-136)*(stack?.49:1)-z];
  const point=ar=>ar.map(x=>+x.toFixed(1)).join(",");
  const P=(x,y,z)=>point(xy(x,y,z));
  const poly=(pts,col,stroke=col,w=1,cl="")=>`<polygon class="${cl}" points="${pts.map(x=>P(...x)).join(" ")}" fill="${col}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const seg=(pts,col,w=1,opts="")=>`<polyline points="${pts.map(x=>P(...x)).join(" ")}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${opts}/>`;
  const deck=(x,y,w,h,z,col,stroke=col,sw=1)=>poly([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],col,stroke,sw);
  function block(x,y,w,h,z,hi,top,side,front){
    const u=x+w,v=y+h,H=z+hi, j=e>0?v:y,k=c>0?u:x;
    return poly([[k,y,z],[k,v,z],[k,v,H],[k,y,H]],side)+poly([[x,j,z],[u,j,z],[u,j,H],[x,j,H]],front)+deck(x,y,w,h,H,top);
  }
  const circle=(x,y,z,r,col)=>`<circle cx="${xy(x,y,z)[0]}" cy="${xy(x,y,z)[1]}" r="${r}" fill="${col}"/>`;
  function gum(x,y,z){
    return block(x-8,y-8,16,16,z,7,"#dad7b8","#a7a185","#b9ad8b")+seg([[x,y,z+7],[x,y,z+24]],"#906950",3)+
      circle(x+2,y,z+29,13,"#7d9970")+circle(x-3,y,z+33,10,"#aabe8a")+circle(x-5,y,z+37,5,"#d7d5a1");
  }
  function shape(level){
    const p=level!=="P1"&&level!=="P2";
    return p?[[1,48],[49,22],[653,22],[699,48],[699,201],[670,222],[414,222],[414,292],[380,312],[328,312],[309,293],[309,222],[47,222],[1,196]]:
      [[14,39],[49,20],[652,20],[688,38],[705,77],[705,193],[666,217],[38,217],[7,195],[7,73]];
  }
  function slab(level,z,selected,empty=false){
    const [top,side,front,tint]=paints[level],p=shape(level), parking=level.startsWith("P");
    const under=z-(stack?10:18), rim=(arr,zz)=>arr.map(([x,y])=>[x,y,zz]);
    let s=poly(rim(p,under),"#aa817e","#9c6f70",1);
    const edges=p.map((x,i)=>[x,p[(i+1)%p.length]]).sort((u,v)=>(xy(...u[0])[1]+xy(...u[1])[1])-(xy(...v[0])[1]+xy(...v[1])[1]));
    for(const [h,j] of edges)s+=poly([[...h,under],[...j,under],[...j,z],[...h,z]],(j[1]===h[1]?front:side));
    s+=poly(rim(p,z),selected?top:top,selected?"#a93f39":"#fff6e6",selected?3:1.25,"mapplate");
    if (empty)return s;
    if(parking){
      for(const x of [48,180,312,444,576]){
        s+=deck(x,44,108,51,z+.2,"#d0c6d7","#fbf5ff",1.2)+deck(x,154,108,46,z+.2,"#d7cdde","#fbf5ff",1.2);
        for(let j=0;j<6;j++)s+=seg([[x+18*j,46,z+1],[x+18*j,94,z+1]],"#f2eaf5",1.3)+seg([[x+18*j,155,z+1],[x+18*j,198,z+1]],"#f2eaf5",1.3);
      }
      s+=seg([[43,126,z+1],[658,126,z+1]],"#ae8ca7",2,'stroke-dasharray="10 12"');
      return s;
    }
    for(let x=38;x<695;x+=25)s+=seg([[x,45,z+.2],[x,202,z+.2]],"#e2c7ba",.6);
    for(let y=56;y<=200;y+=17)s+=seg([[27,y,z+.2],[670,y,z+.2]],"#e2c7ba",.6);
    s+=deck(21,98,659,49,z+.8,"#fff1cc","#e8c19a")+deck(310,143,102,148,z+.8,"#fff1cc","#e8c19a");
    const thin=stack?10:31;
    const lots=[[35,42,85,42],[137,37,70,48],[229,39,81,45],[327,43,95,41],[442,41,91,44],[551,40,115,44],[35,158,87,38],[150,155,74,45],[248,155,49,46],[430,157,98,43],[550,160,105,36]];
    lots.sort((i,j)=>xy(i[0]+i[2],i[1]+i[3])[1]-xy(j[0]+j[2],j[1]+j[3])[1]);
    for(const [ix,[x,y,w,h]] of lots.entries()){
      const H=thin+(stack?0:(x+ix)%13), roof=ix%3===0?tint:ix%3===1?"#f0dbce":top;
      const yFace=e>0?y+h+.1:y-.1;
      s+=block(x,y,w,h,z,H,roof,side,front)+deck(x+3,y+3,w-6,h-6,z+H+.3,roof,"#fff3da",1.1);
      if(!stack){
        for(let l=6;l<w-8;l+=14)s+=poly([[x+l,yFace,z+3],[x+l+10,yFace,z+3],[x+l+10,yFace,z+H-7],[x+l,yFace,z+H-7]],ix%2?"#a5b0aa":"#91a6a4","#e7d7c4",1);
        s+=deck(x+w/2-12,y+h/2-5,24,10,z+H+1,"#fff7e5","#e9c4a9",1);
      }
    }
    if(!stack){
      for(const [x,y] of [[49,109],[212,112],[282,130],[457,117],[520,130],[653,126],[329,223],[394,252]])s+=gum(x,y,z+1);
      for(const x of [172,481,609])s+=block(x-11,131,22,7,z,6,"#c49c7d","#906652","#a97a61");
      if(level==="3F")s+=block(29,10,122,64,z,43,"#e2bd9f","#a97778","#c18e82")+deck(35,15,110,54,z+44,"#f2d2b2","#ffe9c6",1.3);
    }
    return s;
  }
  function badge(z,amenities){
    const arr=points[z||"Centre"];
    const [x,y]=xy(...arr,z==="Upper"?46:0);
    const hi=zone===z;
    const color=hi?"#a84c39":"#5a354b", badgeHTML=amenities.length===1&&type!=="all"?icon(amenities[0][2],20):`<text x="0" y="6" text-anchor="middle" fill="white" font-size="17" font-weight="820">${marks[z]}</text>`;
    return `<g transform="translate(${x},${y})" class="clickable" data-3dzone="${z}" role="button" tabindex="0" aria-label="${zoneNames[z].replace(/&/g,"and")}"><title>${esc(zoneNames[z])}${amenities.length?` · ${amenities.length} facility references`:""}</title>
    <circle r="${hi?28:24}" fill="#392031" opacity=".12"/><circle r="20" fill="${color}" stroke="#fff2e5" stroke-width="2.8"/>
    <g ${amenities.length===1&&type!=="all"?'transform="translate(-10,-10)" color="#fff8eb"':""}>${badgeHTML}</g>
    ${amenities.length>1?`<circle cx="17" cy="-16" r="9" fill="#ffe6cf" stroke="${color}" stroke-width="1.5"/><text x="17" y="-12.8" text-anchor="middle" font-size="9.5" fill="${color}" font-weight="800">${amenities.length}</text>`:""}</g>`;
  }
  let html="";
  if(stack){
    const rev=floors.slice().reverse();
    html+=`<path d="M73 380H827" stroke="#c59c94" stroke-width="1" stroke-dasharray="4 6"/>`;
    for(const [i,l] of rev.entries()){
      const z=i*37-68,selected=l===floor;
      const y=xy(350,136,z)[1]+23;
      html+=`<g role="button" tabindex="0" class="clickable" data-3dfloor="${l}" aria-label="${floorNames[l]}"><title>${floorNames[l]} · ${d.rowCounts[l]} listings</title>${slab(l,z,selected,true)}
      <path d="M735 ${y}h63" fill="none" stroke="${selected?"#a9493a":"#a07b75"}" stroke-dasharray="4 3"/>
      <rect x="800" y="${y-14}" rx="10" height="28" width="52" fill="${selected?"#663647":"#fff5e8"}" stroke="${selected?"#663647":"#d5b9a9"}" stroke-width="1.2"/>
      <text x="826" y="${y+5}" text-anchor="middle" fill="${selected?"white":"#69434a"}" font-weight="800" font-size="14">${l}</text></g>`;
    }
  }else{
    html+=`<defs><filter id="shadow3d" x="-30%" y="-40%" width="170%" height="190%"><feGaussianBlur stdDeviation="11"/></filter></defs><g opacity=".21" filter="url(#shadow3d)" transform="translate(0 23)">${poly(shape(floor).map(x=>[...x,-13]),"#7f494d")}</g>`;
    html+=slab(floor,0,false);
    if(type==="lift"){
      html+=`<g transform="translate(449,353)"><rect x="-123" y="-16" width="246" height="32" rx="13" fill="#fff1df" stroke="#d9b7a2"/><text text-anchor="middle" y="5" fill="#63444f" font-size="13" font-weight="760">Lift floor service not verified</text></g>`;
    }else if(!floor.startsWith("P")){
      const applicable=floor==="3F"?["South","Centre","North","East","Upper"]:["South","Centre","North","East"];
      const all=availableAmenities();
      for(const z of applicable){
        const am=all.filter(r=>r[4]===z);
        if(type==="all"||am.length||config.zone===z)html+=badge(z,am);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 ${stack?435:385}" role="group" aria-label="${stack?"Exploded model of seven floors":esc(floorNames[floor])+" schematic, South, Centre, North, East orientation"}">${html}</svg>`;
}
function draw(keep){
 const {floor,view,type,zone,zoom}=config;
 const s=selection(),count=d.rowCounts[floor]||0;
 $("threeFloorTitle").textContent=floorNames[floor]+" · "+floor;
 $("threeFloorCount").textContent=`${count} directory ${count===1?"listing":"listings"}`;
 $("threeBrowse").textContent=`Browse ${floor} listings`;
 $("map3dPlus").disabled=zoom>=1.9;
 $("map3dMinus").disabled=zoom<=1;
 $("map3dFloors").innerHTML=floors.map(f=>`<button data-3dfloor="${f}" aria-label="${floorNames[f]}" aria-pressed="${floor===f}">${f}</button>`).join("");
 for(const b of document.querySelectorAll("[data-3dview]"))b.setAttribute("aria-pressed",String(b.dataset["3dview"]===view));
 for(const b of document.querySelectorAll("[data-3dtype]"))b.setAttribute("aria-pressed",String(b.dataset["3dtype"]===type));
 const node=$("map3dScene");node.innerHTML=paintScene();
 node.firstElementChild.style.width=node.firstElementChild.style.height=zoom*100+"%";
 if(zoom>1){node.scrollLeft=(node.scrollWidth-node.clientWidth)/2;node.scrollTop=(node.scrollHeight-node.clientHeight)/2;}
 const spot=$("threePlace");
 spot.hidden=!s;
 if(s){
    const loc=facilityRow(s)?null:(s[3].find(x=>x[0]===floor)||s[3][0]);
    const desc=loc?(loc[1]||"")+" · "+(zoneNames[loc[2]]||"Floor only; exact position not mapped"):s[5];
    spot.innerHTML=`<strong>${esc(s[1])}</strong>${esc(desc)}<br><button class="linkButton" data-3dplace="${esc(s[0])}">Open place details</button>`;
 }
 const a=availableAmenities().filter(x=>!zone||x[4]===zone||type==="lift");
 $("threeInfo").innerHTML=a.map(x=>`<button class="threeFacility" data-3dplace="${esc(x[0])}">${icon(x[2])}<span><strong>${esc(kinds[x[2]])}</strong>${esc(x[5])}</span><span aria-hidden="true" style="flex:none">›</span></button>`).join("")||
   `<p class="threeInfoEmpty">${zone?esc(zoneNames[zone])+" · ":""}No ${type==="all"?"facility locations":esc(kinds[type]?.toLowerCase()||type)} mapped for this view.</p>`;
 if(keep)$(keep)?.focus({preventScroll:true});
}
function writeHash(){
 const args=new URLSearchParams({map3d:"1",floor:config.floor});
 if(config.view==="stack")args.set("view","stack");
 if(config.place)args.set("selected",config.place);
 try{history.replaceState(null,"","#"+args.toString());}catch{}
}
function open(opts={},push=true){
 const r=placeMap.get(opts.id);
 config.place=r?.[0]||"";
 config.floor=floors.includes(opts.floor)?opts.floor:"G";
 config.view=opts.view==="stack"?"stack":"level";config.rot=0;config.zoom=1;config.type=facilityRow(r)?r[2]:"all";
 const loc=r&&!facilityRow(r)?r[3].find(x=>x[0]===config.floor):null;
 config.zone=(facilityRow(r)?r[4]:loc?.[2])||"";
 $("map3d").hidden=false;$("open3d").setAttribute("aria-expanded","true");
 draw();if(push)writeHash();
 requestAnimationFrame(()=>{$("map3dTitle").focus({preventScroll:true});$("map3d").scrollIntoView({block:"start"});});
}
function close(){
 $("map3d").hidden=true;$("open3d").setAttribute("aria-expanded","false");
 if(location.hash.startsWith("#map3d"))try{history.replaceState(null,"",location.pathname+location.search);}catch{}
 $("open3d").focus();
}
function chooseFloor(f){
 if(!floors.includes(f))return;
 if(f!==config.floor){
    config.zone="";if(config.place){const r=selection();if(facilityRow(r)?r[3]!==f:!sameFloor(r,f))config.place="";}
 }
 config.floor=f;draw();writeHash();
 $("map3dFloors").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
function read(){
 const q=new URLSearchParams(location.hash.slice(1));
 if(q.get("map3d")==="1")open({floor:q.get("floor"),id:q.get("selected"),view:q.get("view")},false);
}
$("open3d").addEventListener("click",()=>{if($("map3d").hidden)open();else{$("map3d").scrollIntoView({block:"start"});$("map3dTitle").focus({preventScroll:true});}});
$("close3d").addEventListener("click",close);
$("map3dRotate").addEventListener("click",()=>{config.rot=(config.rot+1)%4;draw("map3dRotate");});
$("map3dPlus").addEventListener("click",()=>{config.zoom=Math.min(1.9,config.zoom+.3);draw("map3dPlus");});
$("map3dMinus").addEventListener("click",()=>{config.zoom=Math.max(1,config.zoom-.3);draw("map3dMinus");});
$("map3dReset").addEventListener("click",()=>{config.zoom=1;config.rot=0;config.zone="";draw("map3dReset");});
$("threeBrowse").addEventListener("click",()=>window.dispatchEvent(new CustomEvent("mallway:three-browse",{detail:{floor:config.floor}})));
$("map3d").addEventListener("click",e=>{
 const el=e.target.closest("[data-3dfloor],[data-3dview],[data-3dzone],[data-3dtype],[data-3dplace]");
 if(!el)return;
 const v=k=>el.dataset["3d"+k];
 if(v("floor"))chooseFloor(v("floor"));
 else if(v("view")){config.view=v("view");config.zoom=1;draw();writeHash();}
 else if(v("zone")){config.zone=config.zone===v("zone")?"":v("zone");draw();$("threeFloorTitle").scrollIntoView({block:"nearest"});$("map3dScene").querySelector(`[data-3dzone="${v("zone")}"]`)?.focus({preventScroll:true});}
 else if(v("type")){config.type=v("type");config.zone="";draw();}
 else if(v("place"))window.dispatchEvent(new CustomEvent("mallway:three-detail",{detail:{id:v("place")}}));
});
$("map3dScene").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches(".clickable")){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));}});
window.addEventListener("mallway:three-open",e=>open(e.detail));
window.addEventListener("hashchange",read);
read();
})();
