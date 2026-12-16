"use strict";
(()=>{
const d=window.MALLWAY_DATA,l=window.MALLWAY_LOTS,geo=window.MALLWAY_GEOMETRY,$=id=>document.getElementById(id);
if(!d||!l||!geo||!$("map3d"))return;
const floors=["3F","2F","1F","G","LG","P1","P2"];
const floorNames={"3F":"Third Floor","2F":"Second Floor","1F":"First Floor",G:"Ground Floor",LG:"Lower Ground",P1:"Parking Level 1",P2:"Parking Level 2"};
const zoneNames={South:"South Court side",Centre:"Centre Court side",North:"North Court side",East:"East side",Upper:"Upper cinema & bowling"};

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

// Production rendering uses an original geometric abstraction of named structures on the public plan.
function paintScene(){
 const {rot,view,floor,zone,type,zoom}=config,stack=view==="stack",phone=compact(),m=geo[floor];
 const [ax,ay,bx,by]=[[.93,-.43,.19,.59],[.87,.52,-.17,.57],[-.93,.43,-.19,-.59],[-.87,-.52,.17,-.57]][rot];
 const pos=(x,y,z=0)=>[447+ax*(x-357)+ay*(y-127),(stack?293:232)+bx*(x-357)+by*(y-127)*(stack?.45:1)-z];
 const p=([x,y,z])=>pos(x,y,z||0).map(x=>Math.round(x*10)/10).join(",");
 const poly=(v,f,s=f,w=1)=>`<polygon points="${v.map(p).join(" ")}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const line=(v,f,w=1)=>`<polyline points="${v.map(p).join(" ")}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 const flat=(v,z,f,s,w)=>poly(v.map(([x,y])=>[x,y,z]),f,s,w);
 function volume(v,z,h,roof,wall,edge,thick=1){
   const back=z-h;
   const sides=v.map((q,i)=>[q,v[(i+1)%v.length]]).sort((r,s)=>pos(...r[0])[1]+pos(...r[1])[1]-pos(...s[0])[1]-pos(...s[1])[1]);
   let html=flat(v,back,wall);
   for(const [i,j] of sides)html+=poly([[...i,z],[...j,z],[...j,back],[...i,back]],Math.abs(j[0]-i[0])>Math.abs(j[1]-i[1])?wall:edge);
   return html+flat(v,z,roof,"#fff8e8",thick);
 }
 const colors={south:["#e7b0a0","#bd8b8b","#a77479"],east:["#f2c59b","#bb8981","#a87a7e"],north:["#abcacf","#82a7ac","#6c8d98"],centre:["#cfbacd","#a188a5","#896b89"]};
 function getBlock(g){
   const layout=geo[g.floor],upper=g.lane.startsWith("upper"),cx=g.x*711,cy=layout.lanes[g.lane]??147;
   const near=l.all.filter(k=>k.floor===g.floor&&k.lane===g.lane&&k.id!==g.id);
   const dist=Math.min(135,...near.map(k=>Math.abs(k.x-g.x)*711));
   const w=Math.max(34,Math.min(dist*.80,g.lane==="parking"?87:g.lane==="east"?77:108));
   const h=upper?27:g.lane==="parking"?22:g.lane==="link"?28:29;
   return {cx,cy,z:upper?54:10,v:rect(cx-w/2,cy-h/2,w,h)};
 }
 function label(text,v,{size=18,fill="#553745",bg="",who="",arg="",alt="",hit=false}={}){
   const [x,y]=pos(...v),width=Math.max(phone?113:61,text.length*(size*.56)+20),height=size+12;
   return `<g transform="translate(${x},${y})"${who?` class="clickable mapBadge" role="button" tabindex="0" data-3d${who}="${esc(arg)}" aria-label="${esc(alt||text)}"`:" aria-hidden=\"true\""}>
     ${who?`<title>${esc(alt||text)}</title>`:""}
     ${hit?`<rect class="hit" x="${-width/2}" y="-48" width="${width}" height="96" rx="12" fill="transparent"/>`:""}
     ${bg?`<rect x="${-width/2}" y="${-height/2}" width="${width}" height="${height}" rx="${phone?14:10}" fill="${bg}" stroke="#fff7e9" stroke-width="2"/>`:""}
     <text x="0" y="${size*.34}" fill="${fill}" text-anchor="middle" font-size="${size}" font-weight="780">${esc(text)}</text></g>`;
 }
 const centroid=v=>v.reduce((a,[x,y])=>[a[0]+x/v.length,a[1]+y/v.length],[0,0]);
 function layer(k,z,detail){
   const f=geo[k],c=paints[k],parking=k.startsWith("P");
   let result=volume(f.outline,z,detail?18:10,c[0],c[2],c[1],detail?2:1.4);
   if(!detail)return result;
   for(const a of f.halls)result+=flat(a,z+.3,parking?"#ece5ed":"#ffebca",parking?"#f8eef9":"#e8c9a1",1.1);
   if(f.parking)for(const [x,y,w,h] of f.parking){
     result+=flat(rect(x,y,w,h),z+.2,"#b9c6cb","#fff4e8",1.1);
     for(let i=15;i<w-12;i+=20)result+=line([[x+i,y+4,z+1],[x+i,y+h-4,z+1]],"#e7eaeb",1.2);
   }
   if(parking){
      for(let X=89;X<=631;X+=19)for(const Y of [75,166])result+=line([[X,Y,z+1],[X,Y+25,z+1]],"#f6edf6",1.7);
      return result;
   }
   const parts=[];
   for(const g of l.all.filter(x=>x.floor===k&&!x.lane.startsWith("upper"))){
     if(g.anchors?.length)continue;
     const b=getBlock(g);
     parts.push({v:b.v,height:8,colors:[g.lane==="back"?c[3]:"#f0d9cc",c[2],c[1]],name:""});
   }
   for(const [name,v,height,tag] of f.anchors)parts.push({v,height,colors:colors[tag]||colors.centre,name});
   parts.sort((a,b)=>pos(...centroid(a.v))[1]-pos(...centroid(b.v))[1]);
   for(const q of parts){
      result+=`<g>${q.name?`<title>${esc(q.name)} · approximate anchor area</title>`:""}${volume(q.v,z+q.height,q.height,...q.colors)}</g>`;
      if(q.name&&!phone)result+=label(q.name,[...centroid(q.v),z+q.height],{size:14,fill:"#472f42"});
   }
   return result;
 }
 let body="";
 if(stack){
    for(const [index,k] of floors.slice().reverse().entries()){
      const z=index*39-74,y=pos(356,127,z)[1]+25,active=k===floor;
      body+=`<g class="clickable" data-3dfloor="${k}" role="button" tabindex="0" aria-label="${floorNames[k]}"><title>${floorNames[k]}</title>${layer(k,z,false)}<rect x="813" y="${y-17}" width="57" height="34" rx="11" fill="${active?"#573647":"#fff6e8"}" stroke="#baada2"/><text x="841" y="${y+5}" text-anchor="middle" font-weight="780" font-size="15" fill="${active?"#fff":"#4d344b"}">${k}</text></g>`;
    }
 }else{
    body+=`<defs><filter id="mapshadow" x="-20%" y="-45%" width="145%" height="210%"><feGaussianBlur stdDeviation="10"/></filter></defs><g opacity=".21" filter="url(#mapshadow)" transform="translate(0 31)">${flat(m.outline,-21,"#74675b")}</g>`;
    body+=layer(floor,0,true);
    if(m.upper){
      for(const shape of m.upper)body+=volume(shape,41,12,"#efe2be","#bfab9b","#ac948e");
      for(const [name,shape,height,tag] of m.upperAnchors)body+=`<g><title>${esc(name)} · upper area</title>${volume(shape,41+height,height,...colors[tag])}</g>`;
    }
    const focus=chosenBlock(),place=selection();
    const selectedUnit=place&&!facilityRow(place)?place[3].find(x=>x[0]===floor)?.[1]:"";
    const gate={South:"South Court",Centre:"Centre Court",North:"North Court",East:"East",West:"West",Upper:"Cinema"};
    const zoneTag=(key,text=gate[key])=>{
      const pp=m.zones[key];if(!pp)return "";
      return label(text,[...pp,key==="Upper"?64:6],{size:phone?21:17,fill:"#fff9f0",bg:zone===key?"#a1492f":"#604050",who:"zone",arg:key,alt:zoneNames[key]||key,hit:phone});
    };
    if(type==="lots"){
      if(focus){
        const f=getBlock(focus);
        for(const g of focus.adjacent.map(x=>l.groups[x])){
           const n=getBlock(g);body+=flat(n.v,n.z+1,"#b4cab2","#6d9288",2);
           if(!phone)body+=label(g.printed[0].split(" to ")[0],[n.cx,n.cy,n.z+9],{bg:"#5b766f",fill:"#fff",size:14,who:"block",arg:g.id,alt:g.label});
        }
        body+=flat(f.v,f.z+19,"#f7be80","#bd6a41",2.5);
        body+=line([[f.cx,f.cy,f.z+19],[f.cx,f.cy,f.z+41]],"#b86337",2.6);
        const tag=(selectedUnit||focus.printed[0]).split(/\s*(?:[&,]| to )\s*/)[0];
        body+=label(tag,[f.cx,f.cy,f.z+47],{size:phone?24:19,bg:"#ad4e35",fill:"#fffaf1",who:"block",arg:focus.id,alt:focus.label+" · "+tag,hit:phone});
      }else if(!floor.startsWith("P")){
        for(const k of Object.keys(m.zones)){
          if(phone&&(k==="West"||floor==="LG"&&["South","North"].includes(k)))continue;
          body+=zoneTag(k);
        }
        if(zone)for(const g of blocksOnFloor().filter(x=>x.zone===zone)){
           const f=getBlock(g);body+=flat(f.v,f.z+5,"#f9deb5","#c78261",1.2);
           if(!phone)body+=label(g.printed[0].split(" to ")[0],[f.cx,f.cy,f.z+13],{size:13,fill:"#fff",bg:"#995e58",who:"block",arg:g.id,alt:g.label});
        }
      }
    }
    if(type==="parking"||floor.startsWith("P")){
       for(const [id,,side,name] of l.facts.perks.filter(x=>x[1]===floor)){
          const pp=m.zones[side]||m.zones.Centre;
          body+=label("Zone "+name.at(-1),[...pp,21],{size:phone?22:17,fill:"#fff9f1",bg:config.park===id?"#ad4f35":"#53475e",who:"park",arg:id,alt:name,hit:phone});
       }
    }else if(type!=="lots"){
       for(const side of [...new Set(availableAmenities().map(f=>f[4]))]){
         if(type==="lift"){body+=label("Check lift signage",[355,145,10],{size:18,fill:"#503a4b"});break;}
         const pp=m.zones[side];if(!pp)continue;
         const text=zone===side&&place?kinds[place[2]]:type==="all"?side:kinds[type]||side;
         body+=label(text,[...pp,side==="Upper"?68:23],{size:phone?19:17,fill:"#fffaf2",bg:"#684259",who:"zone",arg:side,alt:side+" zone · "+text,hit:phone});
       }
    }
 }
 const block=chosenBlock(),center=!stack&&block?getBlock(block):null;
 const [cx,cy]=center?pos(center.cx,center.cy,center.z+27):[450,215];
 const bounds=stack?[58,18,829,433]:[43,53,818,352],w=bounds[2]/zoom,h=bounds[3]/zoom;
 const [left,top]=bounds,X=Math.max(left,Math.min(left+bounds[2]-w,cx-w/2)),Y=Math.max(top,Math.min(top+bounds[3]-h,cy-h/2));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X} ${Y} ${w} ${h}" role="group" aria-label="${stack?"All seven mall levels":esc(floorNames[floor])+" mapped in 3D, not to scale"}">${body}</svg>`;
}


function draw(keep){
 const {floor,view,type,zoom}=config;
 $("mapStageFloor").textContent=view==="stack"?"7 levels":floorNames[floor];
 $("map3dPlus").disabled=zoom>=2.2;$("map3dMinus").disabled=zoom<=1;
 $("map3dFloors").innerHTML=floors.map(f=>`<button data-3dfloor="${f}" aria-label="${floorNames[f]}" aria-pressed="${floor===f}">${f}</button>`).join("");
 $("map3dScene").innerHTML=paintScene();
 $("threeBrowse").textContent="Browse "+floor+" shops";
 drawContext();
 if(keep)$(keep)?.focus({preventScroll:true});
}
function drawContext(){
 const {floor,type,zone,park}=config,s=selection(),g=chosenBlock(),box=$("mapContext"),el=$("threePlace"),info=$("threeInfo");
 const parks=l.facts.perks.filter(x=>x[1]===floor),p=parks.find(x=>x[0]===park);
 const maybe=s&&!facilityRow(s)?matchesBlocks(s[0],floor):[];
 const status=type==="lift"?"The mall plan shows lift zones, not operating status or served floors.":"Relative layout from the mall’s published plan. Not to scale.";
 $("mapLotLegend").textContent=status;
 el.hidden=!s&&!p;el.innerHTML="";info.innerHTML="";
 box.hidden=true;$("mapBody").dataset.context="false";
 if(s){
   const loc=facilityRow(s)?null:(s[3].find(x=>x[0]===floor)||s[3][0]);
   const what=loc?(g?g.label:maybe.length>1?"Multiple possible blocks on the plan":"No confirmed position on the map"):s[5];
   const confidence=loc?(g?"Official floor and lot · approximate mapped block":maybe.length>1?"Official floor and lot · no unique pin":"Official floor and lot · no pin shown"):"Area shown on the mall plan; check exact location on site.";
   el.innerHTML=`<span class="placeMeta">${esc(loc?floor+" · Lot "+loc[1]:s[3]||"Mall facility")}</span><strong>${esc(s[1])}</strong><p class="placeWhere">${esc(what)}</p><p class="placeStatus">${esc(confidence)}</p>
   <div class="placeActions"><button class="chip" data-3dplace="${esc(s[0])}">Details</button><button class="chip" data-official-view>Official plan</button></div>`;
 }else if(p){
   el.innerHTML=`<span class="placeMeta">${esc(floor+" · Car park")}</span><strong>${esc(p[3])}</strong><p class="placeWhere">${esc(p[4])}</p><div class="placeActions"><button class="chip" data-official-view>Official plan</button></div>`;
 }
 if(type==="lots"){
   const toGroup=x=>`<button class="threeFacility" data-3dblock="${x.id}"><span><strong>${esc(x.label)}</strong>${esc(x.printed.slice(0,3).join(" · "))}</span><span aria-hidden="true" style="flex:none">›</span></button>`;
   if(g){
     const within=g.shops.filter(t=>t.id!==s?.[0]),near=g.adjacent.map(x=>l.groups[x]);
     let items="";
     if(within.length){
       items+=`<p class="ctxNote">Other shops matched to this published block:</p>`+within.map(t=>`<button class="threeFacility" data-3dplace="${t.id}"><span><strong>${esc(t.name)}</strong></span><span class="lotTag">${esc(t.unit)}</span></button>`).join("");
     }
     if(near.length)items+=`<p class="ctxNote">Next blocks on the same printed row:</p>`+near.map(toGroup).join("");
     info.innerHTML=(s?"":`<h3>${esc(g.label)}</h3><p class="ctxNote">${esc(g.printed.join(" · "))}</p>`)+(items?`<details class="ctxDetails"><summary>Nearby on the plan</summary>${items}</details>`:"");
   }else if(maybe.length>1){
     info.innerHTML=`<details class="ctxDetails"><summary>Compare published blocks</summary>${maybe.map(toGroup).join("")}</details>`;
   }else if(zone){
     const groups=blocksOnFloor().filter(x=>x.zone===zone);
     info.innerHTML=groups.length?`<h3>${esc(zoneNames[zone]||zone)}</h3>${groups.map(toGroup).join("")}`:"";
   }
 }
 if((type==="parking"||floor.startsWith("P"))&&!p){
   if(parks.length)info.innerHTML=`<h3>Parking on ${floor}</h3>`+parks.map(x=>`<button class="threeFacility" data-3dpark="${x[0]}"><span><strong>${esc(x[3])}</strong></span><span aria-hidden="true" style="flex:none">›</span></button>`).join("");
 }
 if(!["lots","parking"].includes(type)&&!s){
   const places=availableAmenities().filter(r=>!zone||r[4]===zone||type==="lift");
   info.innerHTML=places.map(r=>`<button class="threeFacility" data-3dplace="${r[0]}"><span><strong>${esc(r[1])}</strong>${esc(r[5])}</span></button>`).join("");
 }
 if(!el.hidden||info.innerHTML){box.hidden=false;$("mapBody").dataset.context="true";}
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
 $("open3d").hidden=!directory;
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
 $("rootTitle").focus({preventScroll:true});$("mapLotQuery").scrollIntoView({block:"center"});
}
$("open3d").addEventListener("click",()=>{switchView(false);$("mapLotQuery").focus();});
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
 else if(v("park")){config.park=v("park");config.place="";config.block="";config.type="parking";draw();shareHash();}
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
