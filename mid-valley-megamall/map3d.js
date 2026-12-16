"use strict";
(()=>{
const d=window.MALLWAY_DATA,l=window.MALLWAY_LOTS,$=id=>document.getElementById(id);
if(!d||!l||!$("map3d"))return;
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
const config={floor:"G",view:"level",rot:0,zoom:1,zone:"",type:"lots",place:"",block:"",park:"",start:"",directory:false};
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
const chosenBlock=()=>l.groups[config.block];
const blocksOnFloor=()=>l.all.filter(g=>g.floor===config.floor);
const matchesBlocks=(id,f)=>l.ids(id,f).map(k=>l.groups[k]);

const keyAliases={gsc:"golden screen cinema movies pawagam 电影院",toilet:"toilets restroom washroom wc tandas 厕所 洗手间",surau:"prayer room solat musolla 祈祷室",lift:"elevator lif 电梯",nursing:"baby room 母婴室",info:"information help customer service kaunter 信息台",parking:"parking car park basement parkir 停车场",food:"food dining lunch snacks makan 吃饭"};
const queryInput=()=>$("mapLotQuery");
const listBox=()=>$("mapLotResults");
const compact=()=>window.matchMedia("(max-width:680px)").matches;
const isVisible=()=>!$("map3d").hidden;
const searchRows=[];
for(const r of d.shops)for(const [floor,unit] of r[3]){
 let text=r[1]+" "+unit+" "+floor+" "+floorNames[floor];
 if(/Golden Screen/i.test(r[1]))text+=" GSC "+keyAliases.gsc;
 if(r[4].includes("FOODBEVERAGES"))text+=" "+keyAliases.food;
 searchRows.push({id:r[0],name:r[1],floor,unit,kind:"shop",s:l.norm(text),key:l.norm(unit)});
}
for(const f of facilities){
 const [id,name,type,floor,,label]=f;
 searchRows.push({id,name,floor,unit:label,kind:"facility",s:l.norm(name+" "+label+" "+floor+" "+(keyAliases[type]||"")),key:l.norm(name)});
}
for(const [id,floor,,name,desc] of l.facts.perks)searchRows.push({id,name,floor,unit:desc.split(".")[0],kind:"parking",s:l.norm(name+" "+floor+" "+keyAliases.parking),key:l.norm(name)});
let lotResults=[],activeResult=-1;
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
  const {rot,view,floor,zone,type,zoom}=config,stack=view==="stack",phone=compact();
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
    <circle class="hit" r="53" fill="transparent"/><circle r="${hi?28:24}" fill="#392031" opacity=".12"/><circle r="20" fill="${color}" stroke="#fff2e5" stroke-width="2.8"/>
    <g ${amenities.length===1&&type!=="all"?'transform="translate(-10,-10)" color="#fff8eb"':""}>${badgeHTML}</g>
    ${amenities.length>1?`<circle cx="17" cy="-16" r="9" fill="#ffe6cf" stroke="${color}" stroke-width="1.5"/><text x="17" y="-12.8" text-anchor="middle" font-size="9.5" fill="${color}" font-weight="800">${amenities.length}</text>`:""}</g>`;
  }
  function lotAnchor(g){
    const y={back:65,front:183,east:268,link:14,"upper-s":10,"upper-n":12,parking:120}[g.lane]||105;
    const [x,y0]=xy(g.x*700,y,g.lane.startsWith("upper")?51:g.lane==="parking"?5:38);return [x,y0+(g.lane==="back"?-10:0)];
  }
  function unitMarker(g){
    const [x,y2]=lotAnchor(g);
    const active=g.id===config.block, near=chosenBlock()?.adjacent.includes(g.id);
    const focus=selection(),loc=focus&&!facilityRow(focus)?focus[3].find(a=>a[0]===g.floor):null;
    const label=(active&&loc?loc[1].split(/\s*[&,]\s*/)[0]:g.printed[0].split(" to ")[0]).replace("G(E)-","GE-");
    const wide=phone?107:Math.max(82,label.length*10+16),height=phone?39:32;
    return `<g transform="translate(${x},${y2})" class="lotMarker clickable" data-3dblock="${g.id}" role="button" tabindex="0" aria-label="${esc(g.label)} · ${esc(g.printed.join(", "))}">
    <title>${esc(g.label+" · "+g.printed.join(", "))}</title>
    <rect class="hit" x="-55" y="-45" width="110" height="90" fill="transparent"/><rect x="${-wide/2}" y="${-height/2}" width="${wide}" height="${height}" rx="10" fill="${active?"#ae4d32":near?"#446b61":"#5e3449"}"/>
    <text x="0" y="${phone?7:5}" font-size="${phone?19:15}" font-weight="800" fill="#fff7e8" text-anchor="middle">${esc(label)}</text></g>`;
  }
  function zoneMarker(z){
    const p=points[z], [x,y]=xy(...p,z==="Upper"?48:15),active=zone===z;
    const ar=z==="Upper"?"Cinema":z;
    return `<g transform="translate(${x},${y})" class="clickable lotMarker" data-3dzone="${z}" role="button" tabindex="0" aria-label="${esc(zoneNames[z])}">
      <rect class="hit" x="-61" y="-55" width="122" height="110" rx="12" fill="transparent"/>
      <rect x="-59" y="-23" width="118" height="46" rx="17" fill="${active?"#a64e36":"#553247"}"/><text x="0" y="8" fill="#fff8ed" text-anchor="middle" font-weight="810" font-size="23">${esc(ar)}</text></g>`;
  }
  function parkingMarker(r){
    const [id,,,title,desc]=r;
    const pos=r[2]==="South"?[185,93]:[558,93];
    const [x,y]=xy(...pos,24);
    return `<g transform="translate(${x},${y})" class="lotMarker clickable" data-3dpark="${id}" role="button" tabindex="0" aria-label="${esc(title)}"><title>${esc(desc)}</title><rect class="hit" x="-56" y="-53" width="112" height="106" fill="transparent"/><rect x="-52" y="-19" width="104" height="38" rx="12" fill="${config.park===id?"#ae4d32":"#5e3449"}"/><text x="0" y="6" text-anchor="middle" font-size="16" font-weight="800" fill="#fff7e8">P · ${esc(title.at(-1))}</text></g>`;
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
    if(type==="lots"){
      const blocks=blocksOnFloor(),focus=chosenBlock();
      if(phone&&!focus&&!floor.startsWith("P")&&!zone){
        html+=[...new Set(blocks.map(x=>x.zone))].filter(x=>points[x]).map(zoneMarker).join("");
      }else{
        const show=phone&&focus?blocks.filter(g=>g.id===focus.id||focus.adjacent.includes(g.id)):
          phone&&zone?blocks.filter(g=>g.zone===zone):blocks;
        html+=show.map(unitMarker).join("");
      }
    }else if(type==="parking"){
      html+=l.facts.perks.filter(r=>r[1]===floor).map(parkingMarker).join("");
    }else if(type==="landmarks"){
      for(const z of ["South","Centre","North","East","Upper"])
        if(l.facts.notes.some(r=>r[1]===floor&&r[2]===z))html+=badge(z,[]);
    }else if(type==="lift"){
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
  const H=stack?435:385,W=900;
  const [cx,cy]=!stack&&chosenBlock()&&type==="lots"?lotAnchor(chosenBlock()):[W/2,H/2];
  const w=W/zoom,h=H/zoom,x=Math.min(W-w,Math.max(0,cx-w/2)),y=Math.min(H-h,Math.max(0,cy+14-h/2));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" role="group" aria-label="${stack?"Exploded model of seven floors":esc(floorNames[floor])+" schematic, South, Centre, North, East orientation"}">${html}</svg>`;
}
function draw(keep){
 const {floor,view,type,zone,zoom}=config;
 const s=selection(),count=d.rowCounts[floor]||0;
 $("threeFloorTitle").textContent=floorNames[floor]+" · "+floor;
 $("threeFloorCount").textContent=`${count} directory ${count===1?"listing":"listings"}`;
 $("threeBrowse").textContent=`Browse ${floor} listings`;
 $("map3dPlus").disabled=zoom>=2.2;
 $("map3dMinus").disabled=zoom<=1;
 $("mapStageFloor").textContent=view==="stack"?"7 levels":floor+" · "+floorNames[floor];
 $("map3dFloors").innerHTML=floors.map(f=>`<button data-3dfloor="${f}" aria-label="${floorNames[f]}" aria-pressed="${floor===f}">${f}</button>`).join("");
 for(const b of document.querySelectorAll("[data-3dview]"))b.setAttribute("aria-pressed",String(b.dataset["3dview"]===view));
 for(const b of document.querySelectorAll("[data-3dtype]"))b.setAttribute("aria-pressed",String(b.dataset["3dtype"]===type));
 const node=$("map3dScene");node.innerHTML=paintScene();

 const spot=$("threePlace");
 spot.hidden=!s;
 if(s){
    const loc=facilityRow(s)?null:(s[3].find(x=>x[0]===floor)||s[3][0]);
    const ids=loc?matchesBlocks(s[0],loc[0]):[];
    const where=loc?(ids.length===1?ids[0].label:ids.length>1?"Multiple groups on the official plan":"No confirmed area on the 3D map"):s[5];
    const code=loc?loc[1]:s[3]||"Published zone";
    const confidence=loc?(ids.length===1?"Official floor and lot. The highlighted block is approximate.":ids.length>1?"Official floor and lot. Exact group is ambiguous.":"Official floor and lot. No pin is shown."):
       "Documented mall facility; check signage for its exact location.";
    spot.innerHTML=`<span class="placeMeta">${loc?esc(loc[0]+" · "+floorNames[loc[0]]):"Mall facility"}</span><strong>${esc(s[1])}</strong><p class="placeWhere"><span class="lotTag">${esc(loc?"Lot "+code:code)}</span> ${esc(where)}</p><p class="placeStatus">${esc(confidence)}</p>
      <div class="placeActions"><button class="chip solid" data-3dplace="${esc(s[0])}">${loc?"Shop":"Facility"} details</button><button class="chip" data-official-view>Official plan</button>${loc&&ids.length===1&&!floor.startsWith("P")?`<button class="chip" data-3dstart>Starting court</button>`:""}</div>`;
 }
 const roll=$("mapLotRoll");
 roll.innerHTML=type==="lots"?blocksOnFloor().filter(g=>!zone||g.zone===zone||g.id===config.block).map(g=>`<button class="chip" data-3dblock="${g.id}" title="${esc(g.label)}" aria-pressed="${g.id===config.block}">${esc(g.printed[0].split(" to ")[0])}</button>`).join(""):"";
 if(type==="lots"||type==="parking"||type==="landmarks"){drawExtra();if(keep)$(keep)?.focus({preventScroll:true});return;}
 $("mapLotLegend").textContent="Facilities are approximate documented zones. Check official signage for exact locations or lift service.";
 const a=availableAmenities().filter(x=>!zone||x[4]===zone||type==="lift");
 $("threeInfo").innerHTML=a.map(x=>`<button class="threeFacility" data-3dplace="${esc(x[0])}">${icon(x[2])}<span><strong>${esc(kinds[x[2]])}</strong>${esc(x[5])}</span><span aria-hidden="true" style="flex:none">›</span></button>`).join("")||
   `<p class="threeInfoEmpty">${zone?esc(zoneNames[zone])+" · ":""}No ${type==="all"?"facility locations":esc(kinds[type]?.toLowerCase()||type)} mapped for this view.</p>`;
 if(keep)$(keep)?.focus({preventScroll:true});
}
function groupBtn(g){
  return `<button class="threeFacility" data-3dblock="${g.id}" aria-pressed="${config.block===g.id}"><span><strong>${esc(g.label)}</strong>${esc(g.printed.join(" · "))}</span><span aria-hidden="true" style="flex:none">›</span></button>`;
}
function drawExtra(){
  const list=$("threeInfo"),legend=$("mapLotLegend");
  if(config.type==="lots"){
    legend.textContent="Published lot groups, original schematic geometry. Labels are not exact doors. Shops without a matched group still appear in search.";
    const g=chosenBlock(),sel=selection();
    const estimate=sel&&!facilityRow(sel)?matchesBlocks(sel[0],config.floor):[];
    const candidates=estimate.length>1?estimate:blocksOnFloor().filter(g=>!config.zone||g.zone===config.zone);
    if(!g){
       list.innerHTML=(estimate.length>1?`<p class="lotSrc">This lot matches more than one published group; exact placement isn’t confirmed. Compare these candidate blocks.</p>`:"")+candidates.map(groupBtn).join("");
       return;
    }
    const near=g.adjacent.map(i=>l.groups[i]);
    const labels={"back":"back row","front":"front row","east":"East side","link":"Gardens link","upper-s":"upper cinema/bowling area","upper-n":"upper north side","parking":"parking shop block"};
    const where=g.lane==="parking"?g.label:(g.zone==="East"&&config.floor!=="G"?"the East-side branch":zoneNames[g.zone]||g.label);
    const anchors=config.floor==="LG"?["Centre Court"]:config.floor.startsWith("P")?[]:["South Court","Centre Court","North Court"];
    const opts=anchors.map(a=>`<option${a===config.start?" selected":""}>${esc(a)}</option>`).join("");
    const from=config.start?"From "+config.start+" on "+config.floor+", ":"On "+config.floor+", ";
    const shops=g.shops.length?g.shops.map(x=>`<button class="threeFacility" data-3dplace="${x.id}"><span><strong>${esc(x.name)}</strong></span><span class="lotTag" style="flex:none">${esc(x.unit)}</span></button>`).join(""):`<p class="lotSrc">No directory listing could be matched uniquely to this block.</p>`;
    list.innerHTML=`<div class="lotGroup"><button class="linkButton" data-3dreset-block>All groups on ${config.floor}</button><div class="lotHeading">${esc(g.label)}</div><div class="lotSrc">${esc(g.printed.join(" · "))}</div>
      ${anchors.length?`<label class="mapStart">Where are you starting? <select id="mapLotStart" aria-label="Starting court on this floor"><option value="">Select a court</option>${opts}</select></label>`:""}
      <p class="mapGoal">${esc(from)}follow mall signs for ${esc(where)} and look for the marked lot numbers in the ${esc(labels[g.lane]||"group")}. Use the official map for the exact path.</p></div>
      <div class="lotGroup"><span class="nearLabel">Listed lots in this group</span>${shops}</div>
      ${near.length?`<div class="blockNear"><span class="nearLabel">Next mapped blocks on this row</span>${near.map(groupBtn).join("")}</div>`:""}`;
  }else if(config.type==="parking"){
    let parking=l.facts.perks.filter(x=>x[1]===config.floor);
    if(config.park)parking=parking.sort((a,b)=>Number(b[0]===config.park)-Number(a[0]===config.park));
    list.innerHTML=(parking.map(x=>`<button class="threeFacility" data-3dpark="${x[0]}"><span><strong>${esc(x[3])}</strong>${esc(x[4])}</span><span aria-hidden="true" style="flex:none">${config.park===x[0]?"•":"›"}</span></button>`).join("")||
      `<p class="lotSrc">No parking connection is plotted for this floor. Check P1, P2, or the upper zones shown on 1F–3F.</p>`)+
      `<p class="lotSrc"><a href="https://www.midvalley.com.my/locate/by-car/" target="_blank" rel="noopener noreferrer">Official parking zones, live availability and rates</a>. Lift service and bay availability aren’t shown here.</p>`;
    legend.textContent="P1 and P2 mark basement Zones A and C. Upper G/H labels on 1F–3F describe the map edge, not parking access between floors.";
  }else{
    const notes=l.facts.notes.filter(n=>n[1]===config.floor&&(!config.zone||n[2]===config.zone));
    list.innerHTML=notes.map(([title,floor,zone,text])=>`<div class="lotGroup"><strong class="lotHeading">${esc(title)}</strong><p class="lotSrc">${esc(text)}</p></div>`).join("")||
      `<p class="lotSrc">No extra landmarks documented in this view.</p>`;
    legend.textContent="Approximate locations from the mall’s published signs and facilities guides.";
  }
}

function renderSearch(){
 const input=queryInput(),q=l.norm(input.value),box=listBox();
 $("mapLotClear").hidden=!input.value;
 if(config.directory||!q){closeSearch();return;}
 const bits=input.value.trim().split(/\s+/).map(l.norm).filter(Boolean);
 const rank=r=>r.key===q?0:l.norm(r.name)===q?1:r.key.startsWith(q)?2:l.norm(r.name).startsWith(q)?3:4;
 const direct=searchRows.filter(r=>r.s.includes(q));
 const found=(direct.length?direct:searchRows.filter(r=>bits.every(x=>r.s.includes(x))))
   .sort((a,b)=>rank(a)-rank(b)||Number(b.floor===config.floor)-Number(a.floor===config.floor)||a.name.localeCompare(b.name));
 lotResults=found.slice(0,7);activeResult=-1;
 box.hidden=false;
 box.innerHTML=lotResults.map((r,j)=>`<button type="button" class="lotResultBtn" data-result="${j}">
   <span class="grow"><span class="resultClass">${esc(r.name)}</span><span class="resultDesc">${esc(r.unit)}</span></span><span class="lotTag">${esc(r.floor||(r.kind==="facility"?"Zone":"Map"))}</span></button>`).join("")||
   `<p>No matching shop or facility. Try a name, code or “toilet”.</p>`;
 if(found.length>lotResults.length)box.innerHTML+=`<p>Showing ${lotResults.length} of ${found.length} results. Add a floor or lot to narrow the search.</p>`;
 box.innerHTML+=`<button type="button" class="lotResultBtn moreDir" id="allSearchMatches">Search the full directory <span aria-hidden="true">›</span></button>`;
}
function closeSearch(){
 listBox().hidden=true;activeResult=-1;
}
function selectSearch(r){
 if(!r)return;
 closeSearch();queryInput().value="";$("mapLotClear").hidden=true;
 if(r.kind==="parking")open({floor:r.floor,type:"parking",park:r.id});
 else open({id:r.id,floor:r.floor||config.floor});
}
function keySearch(e){
 if(e.key==="Escape"){closeSearch();return;}
 if(config.directory||!(e.key==="ArrowDown"||e.key==="ArrowUp"))return;
 if(listBox().hidden)renderSearch();
 if(listBox().hidden||!lotResults.length)return;
 e.preventDefault();
 const buttons=listBox().querySelectorAll("[data-result]");
 activeResult=e.key==="ArrowDown"?(activeResult+1)%buttons.length:(activeResult<=0?buttons.length-1:activeResult-1);
 for(const [i,b] of [...buttons].entries())b.toggleAttribute("data-current",activeResult===i);
 buttons[activeResult].scrollIntoView({block:"nearest"});
}
function shareHash(){
 const args=new URLSearchParams({map3d:"1",floor:config.floor});
 if(config.view==="stack")args.set("view","stack");
 if(config.place)args.set("selected",config.place);
 if(config.block)args.set("block",config.block);
 if(config.park)args.set("park",config.park);
 if(config.type!=="lots")args.set("layer",config.type);
 try{history.replaceState(null,"","#"+args);}catch{}
}
function switchView(directory,{query="",floor="all",same=false,hash=true}={}){
 config.directory=directory;
 $("map3d").hidden=directory;
 $("mapToolStrip").hidden=directory;
 $("board").hidden=!directory;
 $("directoryTools").hidden=!directory;
 $("open3d").setAttribute("aria-pressed",String(!directory));
 $("close3d").setAttribute("aria-pressed",String(directory));
 closeSearch();
 if(directory){
   if(!same){
      queryInput().value=query;$("mapLotClear").hidden=!query;
      window.dispatchEvent(new CustomEvent("mallway:shared-query",{detail:{query,floor,reset:true}}));
   }
   if(hash)try{history.replaceState(null,"","#directory");}catch{}
 }else{
   draw();
   if(hash)shareHash();
 }
}
function open(opts={},push=true){
 const r=placeMap.get(opts.id);
 config.place=r?.[0]||"";
 config.floor=floors.includes(opts.floor)?opts.floor:"G";
 config.view=opts.view==="stack"?"stack":"level";config.rot=0;config.zoom=1;
 config.type=facilityRow(r)?r[2]:(["lots","parking","all","toilet","surau","lift","landmarks"].includes(opts.type)?opts.type:"lots");
 config.block="";config.park=l.facts.perks.find(p=>p[0]===opts.park&&p[1]===config.floor)?.[0]||"";config.start="";
 const located=r&&!facilityRow(r)?matchesBlocks(r[0],config.floor):[];
 config.block=located.length===1?located[0].id:"";
 if(opts.block&&l.groups[opts.block]?.floor===config.floor)config.block=opts.block;
 config.zone=(facilityRow(r)?r[4]:config.block?l.groups[config.block].zone:"")||"";
 if(config.view==="level"&&config.block&&compact())config.zoom=1.55;
 switchView(false,{hash:push});
 if(push)requestAnimationFrame(()=>{
   const dest=$("threePlace");
   if(config.place&&compact()&&!dest.hidden){dest.focus({preventScroll:true});dest.scrollIntoView({block:"nearest"});}
   else $("map3dTitle").focus({preventScroll:true});
 });
}
function chooseFloor(f){
 if(!floors.includes(f))return;
 if(f!==config.floor){
    config.block="";config.park="";config.start="";config.zone="";config.zoom=1;
    if(config.place){const r=selection();if(facilityRow(r)?r[3]!==f:!sameFloor(r,f))config.place="";}
 }
 config.floor=f;
 if(config.place&&selection()&&!facilityRow(selection())){
    const gs=matchesBlocks(config.place,f);
    if(gs.length===1){config.block=gs[0].id;config.zone=gs[0].zone;if(compact())config.zoom=1.55;}
 }
 draw();shareHash();
 $("map3dFloors").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
function read(){
 if(location.hash==="#directory"){switchView(true,{hash:false});return;}
 const q=new URLSearchParams(location.hash.slice(1));
 if(q.get("map3d")==="1")open({floor:q.get("floor"),id:q.get("selected"),view:q.get("view"),block:q.get("block"),park:q.get("park"),type:q.get("layer")},false);
 else switchView(false,{hash:false});
}
function searchChanged(){
 if(config.directory){
   $("mapLotClear").hidden=!queryInput().value;
   window.dispatchEvent(new CustomEvent("mallway:shared-query",{detail:{query:queryInput().value}}));
 }else renderSearch();
}
function directoryFromMap({query="",floor="all"}={}){
 switchView(true,{query,floor});
 $("rootTitle").focus({preventScroll:true});
}
$("open3d").addEventListener("click",()=>switchView(false));
$("close3d").addEventListener("click",()=>directoryFromMap({query:queryInput().value}));
$("savedBtn").addEventListener("click",()=>{queryInput().value="";$("mapLotClear").hidden=true;switchView(true,{same:true});});
queryInput().addEventListener("input",searchChanged);
queryInput().addEventListener("focus",()=>{if(!config.directory&&queryInput().value)renderSearch();});
queryInput().addEventListener("keydown",keySearch);
listBox().addEventListener("keydown",e=>{if(e.key==="Escape"){closeSearch();queryInput().focus();}});
listBox().addEventListener("click",e=>{
 const result=e.target.closest("[data-result]");
 if(result)selectSearch(lotResults[+result.dataset.result]);
 else if(e.target.closest("#allSearchMatches"))directoryFromMap({query:queryInput().value});
});
$("mapLotClear").addEventListener("click",()=>{queryInput().value="";searchChanged();queryInput().focus();});
$("mapLotSearch").addEventListener("submit",e=>{
 e.preventDefault();if(config.directory)$("rootTitle").focus();else{
   if(listBox().hidden)renderSearch();
   const r=lotResults[activeResult<0?0:activeResult];if(r&&!listBox().hidden)selectSearch(r);
 }
});
$("map3dRotate").addEventListener("click",()=>{config.rot=(config.rot+1)%4;draw("map3dRotate");});
$("map3dPlus").addEventListener("click",()=>{config.zoom=Math.min(2.2,config.zoom+.3);draw("map3dPlus");});
$("map3dMinus").addEventListener("click",()=>{config.zoom=Math.max(1,config.zoom-.3);draw("map3dMinus");});
$("map3dReset").addEventListener("click",()=>{config.zoom=1;config.rot=0;config.zone="";draw("map3dReset");});
$("threeBrowse").addEventListener("click",()=>directoryFromMap({floor:config.floor}));
$("map3d").addEventListener("change",e=>{
 if(e.target.id==="mapLotStart"){config.start=e.target.value;drawExtra();$("mapLotStart")?.focus({preventScroll:true});}
});
document.addEventListener("click",e=>{
 if(!e.target.closest("#mapSearchWrap"))closeSearch();
 const el=e.target.closest("[data-3dfloor],[data-3dview],[data-3dzone],[data-3dtype],[data-3dplace],[data-3dblock],[data-3dpark],[data-3dreset-block],[data-3dstart]");
 if(!el)return;
 const v=k=>el.dataset["3d"+k];
 if(v("floor"))chooseFloor(v("floor"));
 else if(v("view")){config.view=v("view");config.zoom=1;draw();shareHash();}
 else if(v("zone")){
   config.zone=config.zone===v("zone")?"":v("zone");
   if(config.type==="lots"){config.block="";config.place="";config.zoom=1;}
   draw();$("map3dScene").querySelector(`[data-3dzone="${v("zone")}"]`)?.focus({preventScroll:true});
 }
 else if(v("type")){
   config.type=v("type");config.zone="";config.park="";config.zoom=1;config.view="level";
   if(config.place&&!facilityRow(selection())&&config.type==="lots")config.zone=chosenBlock()?.zone||"";
   draw();shareHash();
 }
 else if(v("block")){
   const g=l.groups[v("block")];if(!g)return;
   config.type="lots";if(config.floor!==g.floor)config.start="";config.floor=g.floor;config.view="level";config.block=g.id;config.place="";config.zone=g.zone;
   if(compact())config.zoom=1.55;
   draw();shareHash();$("threeInfo").scrollTop=0;
   $("map3dScene").querySelector(`[data-3dblock="${g.id}"]`)?.focus({preventScroll:true});
 }
 else if(v("park")){config.park=v("park");draw();shareHash();$("threeInfo").scrollTop=0;}
 else if(el.hasAttribute("data-3dstart")){if(config.type!=="lots"||config.view==="stack"){config.type="lots";config.view="level";draw();}const start=$("mapLotStart");if(start){start.scrollIntoView({block:"nearest"});start.focus({preventScroll:true});}}
 else if(el.hasAttribute("data-3dreset-block")){config.block="";config.place="";config.zone="";config.zoom=1;draw();shareHash();}
 else if(v("place"))window.dispatchEvent(new CustomEvent("mallway:three-detail",{detail:{id:v("place"),floor:config.floor}}));
});
const scene=$("map3dScene");
scene.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches(".clickable")){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));}});
let touch=null,suppressClickUntil=0;
scene.addEventListener("pointerdown",e=>{
 if(!e.isPrimary){touch=null;scene.classList.remove("dragging");return;}
 if(e.button!==0)return;
 touch={id:e.pointerId,x:e.clientX,y:e.clientY};
});
scene.addEventListener("pointermove",e=>{
 if(!touch||e.pointerId!==touch.id)return;
 const x=Math.abs(e.clientX-touch.x),y=Math.abs(e.clientY-touch.y);
 if(y>20&&y>x){touch=null;return;}
 if(x>24&&x>y*1.28){scene.classList.add("dragging");try{scene.setPointerCapture(e.pointerId);}catch{}}
});
scene.addEventListener("pointerup",e=>{
 if(!touch||e.pointerId!==touch.id)return;
 const x=e.clientX-touch.x,y=e.clientY-touch.y;touch=null;scene.classList.remove("dragging");
 if(Math.abs(x)>35&&Math.abs(x)>Math.abs(y)*1.28){
   suppressClickUntil=Date.now()+360;config.rot=(config.rot+(x>0?3:1))%4;draw();
 }
});
scene.addEventListener("pointercancel",()=>{touch=null;scene.classList.remove("dragging");});
scene.addEventListener("pointerout",e=>{if(touch&&!scene.contains(e.relatedTarget)&&!scene.hasPointerCapture(e.pointerId))touch=null;});
scene.addEventListener("click",e=>{if(e.detail>0&&Date.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();}},true);
window.addEventListener("mallway:three-open",e=>open(e.detail));
window.addEventListener("hashchange",read);
const media=window.matchMedia("(max-width:680px)");
if(media.addEventListener)media.addEventListener("change",()=>{if(isVisible())draw();});
read();

})();
