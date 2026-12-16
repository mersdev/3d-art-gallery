"use strict";
(()=>{

const boot=window.MALLWAY_DATA;
const $=id=>document.getElementById(id);
if(!boot){$("results").textContent="The directory snapshot could not load. Please use the official mall directory linked above.";return;}
const SVG={
  search:"M21 21l-4.4-4.4m2.4-5.1a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  close:"m6 6 12 12M18 6 6 18",heart:"M20.8 5.9A5.2 5.2 0 0 0 13.3 6L12 7.3 10.7 6a5.2 5.2 0 0 0-7.5 7.3L12 22l8.8-8.7a5.2 5.2 0 0 0 0-7.4Z",
  map:"m2.5 5.5 6-3 7 3 6-3v16l-6 3-7-3-6 3v-16Zm6-3v16m7-13v16",
  pin:"M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  external:"M14 4h6v6m-9 3 9-9M10 6H4v14h14v-6",chevron:"m6 9 6 6 6-6",next:"m9 5 7 7-7 7",back:"m15 6-6 6 6 6",
  toilet:"M5 2h.1m14 0h.1M3 15V6h4v9m-2-8v15m10 0v-8m4 8v-8m-6 1 2-9h4l2 9Zm-2-9v16",
  surau:"M4 20h16v-7a8 8 0 0 0-5-7l-3-3-3 3a8 8 0 0 0-5 7Zm-2 0h20M10 20v-3a2 2 0 0 1 4 0v3",
  lift:"M3 3h18v18H3Zm5 14V7m-3 3 3-3 3 3m5-3v10m-3-3 3 3 3-3",
  food:"M5 2v20M2 2v5a3 3 0 1 0 6 0V2m12 0v20M20 2c-4 1-7 4-7 9v2h7",
  store:"M4 10v11h16V10M2 10l2-7h16l2 7q-2 4-5 0-2.5 4-5 0-2.5 4-5 0-3 4-5 0m7 11v-6h6v6",
  tech:"M4 4h16v12H4zM8 22h8m-4-6v6",fashion:"m3 7 5-4 4 3 4-3 5 4-3 4-2-1v11H8V10l-2 1Z",
  info:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10 4v-5m0-4v.1",
  nursing:"M2 14h20a10 10 0 0 1-20 0Zm1-1V4a10 10 0 0 1 10 9m-7 8v1m12-1v1",
  spark:"M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9ZM20 15v6m-3-3h6",
  link:"m10 13 4-4m-5 7-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m3 1 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0",
};
const ico=(key,s=18,fill=false)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" fill="${fill?"currentColor":"none"}" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${SVG[key]||SVG.store}"/></svg>`;
const esc=s=>String(s??"").replace(/[&<>'"]/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]);
const fold=s=>String(s??"").toLowerCase().normalize("NFKD").replace(/\p{M}/gu,"");
const norm=s=>fold(s).replace(/[^\p{L}\p{N}]+/gu,"");
function safe(s){
 try{
   const u=new URL(s,boot.urls.mall);
   if(u.protocol==="https:")return esc(u.href);
 }catch{}
 return "#";
}
const cats={
  FOODBEVERAGES:"Food & drink",FASHION:"Fashion",BEAUTYWELLNESS:"Beauty & wellness",
  LEISUREENTERTAINMENT:"Leisure & entertainment",DEPARTMENTALSTORESUPERMARKET:"Department stores & supermarkets",
  HOMES:"Home & living",ITPHOTOGRAPHYGADGET:"Tech & gadgets",KIDS:"Kids",SUNDRYSERVICES:"Services",
};
const dietary={AMERICAN:"American",ASIAN:"Asian",BAKERYCONFECTIONERY:"Bakery",CHINESE:"Chinese",COFFEESPECIALTYBEVERAGES:"Coffee",INTERNATIONAL:"International",JAPANESE:"Japanese",KOREAN:"Korean",MALAYSIALOCALDELIGHT:"Malaysian",MEXICAN:"Mexican",SNACKSDESSERTS:"Desserts",THAI:"Thai",VEGETARIAN:"Vegetarian"};
const titles={"all":"All floors","G":"Ground","LG":"Lower Ground","1F":"First Floor","2F":"Second Floor","3F":"Third Floor","P1":"Parking 1","P2":"Parking 2","LG/P1/P2":"LG / P1 / P2"};
const levelOrder=["all","3F","2F","1F","G","LG","P1","P2"];
const typeNames={toilet:"Toilets",surau:"Surau",lift:"Lifts",info:"Information counter",nursing:"Nursing room"};
const terms={toilet:"toilet toilets restroom washroom WC tandas 厕所 洗手间",surau:"surau musolla prayer room solat surau laki perempuan 祈祷室",lift:"elevator elevators lift lifts lif 电梯",info:"information help counter concierge information desk kaunter 顾客服务",nursing:"nursing feeding nursery baby room mammy 母婴室"};
const aliases={"goldenscreencinemas":"gsc cinema movies pawagam 电影院",bananabro:"banana bro banana leaf rice",antipodean:"brunch breakfast cafe coffee",madamkwans:"madam kwan nasi lemak local food",nalethenasilemakcompany:"nasi lemak ayam bakar"};
const brand=r=>norm(r.name);
const toPlace=([id,name,link,loc,categories])=>({id,name,link,loc,categories,food:categories.includes("FOODBEVERAGES")});
const shops=boot.shops.map(toPlace);
const facilities=boot.facilities.map(([id,name,type,floor,zone,label,detail,link])=>({id,name,type,link,loc:[[floor,"",zone]],label,detail,facility:true}));
const rows=new Map([...shops,...facilities].map(r=>[r.id,r]));
const brandCounts=new Map();
for(const p of shops)brandCounts.set(brand(p),(brandCounts.get(brand(p))||0)+1);
const repeated=new Set([...brandCounts].filter(([,n])=>n>1).map(([k])=>k));

function searchable(r){
 const text=r.facility?`${r.name} ${r.label} ${terms[r.type]}`:
  `${r.name} ${r.categories.map(c=>cats[c]||dietary[c]||c).join(" ")} ${aliases[norm(r.name)]||""}`;
 return `${text} ${r.loc.map(([f,u,z])=>`${f} ${u} ${z} ${titles[f]||""}`).join(" ")}`;
}
for(const p of rows.values())p.search=norm(searchable(p));
const state={mode:"all",floor:"all",cat:"all",zone:"",query:"",limit:24};
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem("mallway-kl-saved-v2")||"[]"));}catch{}
let visible=[], selection=null, returnFocus=null,ratingVersion=0,toastTimer=0;
const selectMatches=(r,level)=>level==="all"||r.loc.some(([f])=>f===level||f==="LG/P1/P2"&&["LG","P1","P2"].includes(level));
const chosenLoc=r=>r.loc.find(([f])=>f===state.floor)||r.loc[0];
function defaultQuery(){return state.query.trim().length===0;}
const sourceLink=r=>`<a class="chip" href="${safe(r.link)}" target="_blank" rel="noopener noreferrer">${ico("external",15)}${r.facility?"Location source":"Mall listing"}</a>`;
const storeSaved=()=>{try{localStorage.setItem("mallway-kl-saved-v2",JSON.stringify([...saved]));}catch{}};
const matchesQ=(obj,q)=>q.trim().split(/\s+/).map(norm).filter(Boolean).every(t=>obj.search.includes(t));
function filterPlaces(){
  const {mode,floor,zone,cat,query}=state;
  let list;
  if(mode==="saved")list=[...rows.values()].filter(r=>saved.has(r.id));
  else if(mode==="food")list=shops.filter(r=>r.food);
  else if(typeNames[mode])list=facilities.filter(r=>r.type===mode);
  else if(mode==="zone")list=facilities.filter(r=>!zone||r.loc.some(([f,u,z])=>z===zone));
  else list=defaultQuery()?shops:[...shops,...facilities];
  list=list.filter(r=>selectMatches(r,floor)||!r.loc[0][0]&&r.type==="lift");
  if (cat!=="all"&&(mode==="all"||mode==="food"))list=list.filter(r=>r.categories?.includes(cat));
  if(!defaultQuery())list=list.filter(r=>matchesQ(r,query));
  return list.sort((a,b)=>{
    const q=norm(query),score=r=>q?(norm(r.name)===q?-3:norm(r.name).startsWith(q)?-2:r.loc.some(x=>norm(x[1])===q)?-1:0):0;
    return score(a)-score(b)||a.name.localeCompare(b.name,"en-MY",{numeric:true,sensitivity:"base"})||a.loc[0][1].localeCompare(b.loc[0][1]);
  });
}
function shopsLabel(r){return r.facility?(typeNames[r.type]||"Facility"):(r.categories.map(k=>cats[k]).filter(Boolean).slice(0,2).join(" · ")||"Shop");}
const floorNames=r=>r.loc.map(([f])=>f).filter(Boolean).join(" / ");
function renderRow(r){
  const c=r.facility?r.type:r.food?"food":r.categories.includes("ITPHOTOGRAPHYGADGET")?"tech":r.categories.includes("FASHION")?"fashion":"store";
  const typ=r.facility?"facility":c;
  const loc=chosenLoc(r);
  const foot=r.facility?r.label:[loc[1],shopsLabel(r)].filter(Boolean).join(" · ");
  return `<article class="result"><button class="mainResult" data-open="${esc(r.id)}" aria-haspopup="dialog">
    <span class="kindIcon" data-type="${typ}">${ico(c,18)}</span><span class="grow"><span class="resultName">${esc(r.name)}</span><span class="resultSub">${esc(foot)}</span></span>
    <span class="rowFloor">${esc(floorNames(r)||"Map")}</span><span class="resultArrow">${ico("next",14)}</span></button>
    <button class="iconBtn rowSave" data-fav="${esc(r.id)}" aria-pressed="${saved.has(r.id)}" aria-label="${saved.has(r.id)?"Remove saved":"Save"}: ${esc(r.name)}">${ico("heart",16,saved.has(r.id))}</button>
  </article>`;
}
function note(msg){
 $("listNote").hidden=!msg;$("listNote").textContent=msg;
}
function drawList(){
 const {mode,floor,query,limit}=state;
 const isSaved=mode==="saved",isMap=mode==="zone"||Boolean(typeNames[mode]);
 const title=isSaved?"Saved places":mode==="food"?"Food & drink":mode==="zone"?state.zone+" facilities":isMap?typeNames[mode]:floor!=="all"?titles[floor]+" directory":"Directory";
 $("rootTitle").textContent=title;
 $("categoryWrap").hidden=mode!=="all"&&mode!=="food";
 $("reset").hidden=mode==="all"&&floor==="all";
 $("clearSearch").hidden=!query;
 $("board").classList.toggle("showMap",floor!=="all"||isMap);
 const list=filterPlaces();
 visible=list;
 $("count").textContent=`${list.length} ${list.length===1?"listing":"listings"}`;
 note(mode==="lift"?"Lift zones are shown without claiming which floors a lift serves or whether it’s operating.":mode==="surau"?"The official mall facilities page lists prayer rooms on 2F and 3F.":null);
 $("results").innerHTML=list.length?list.slice(0,limit).map(renderRow).join(""):
  `<div class="empty"><strong>${isSaved&&defaultQuery()&&floor==="all"?"Nothing saved yet":"No results here"}</strong><p>${isSaved&&defaultQuery()&&floor==="all"?"Tap the heart next to a place to save it to this browser.":"Try another name or lot, or choose All floors."}</p></div>`;
 $("more").hidden=list.length<=limit;$("more").textContent=`Show more (${Math.min(limit,list.length)} of ${list.length})`;
 const remembered=$("savedBtn");remembered.setAttribute("aria-pressed",String(isSaved));
 for(const b of $("quickRow").children)b.setAttribute("aria-pressed",String(b.dataset.mode===mode));
 $("category").value=state.cat;
}
function drawFloors(){
 $("floors").innerHTML=levelOrder.map(f=>`<button class="floorBtn" data-floor="${f}" title="${titles[f]}" aria-label="${titles[f]}" aria-pressed="${f===state.floor}"><span class="fTag">${f==="all"?"ALL":f}</span><span class="floorName">${titles[f]}</span></button>`).join("");
}
function drawZones(){
 const {floor,mode,zone}=state;
 const active=floor==="all"?"G":floor;
 const onFloor=facilities.filter(p=>p.loc[0][0]===active);
 const select=mode==="lift"?facilities.filter(x=>x.type==="lift"):mode==="surau"&&floor==="all"?facilities.filter(x=>x.type==="surau"):onFloor;
 const marked=new Set(select.map(f=>f.loc[0][2]));
 for(const b of document.querySelectorAll("[data-zone]")){
   b.classList.toggle("on",marked.has(b.dataset.zone));
   b.classList.toggle("chosen",b.dataset.zone===zone);
   b.title=b.dataset.zone+" area facilities";
   b.setAttribute("aria-pressed",String(b.dataset.zone===zone));
 }
 $("floorSub").textContent=floor==="all"?"Ground Floor orientation":`${titles[floor]} orientation`;
 const show=mode==="lift"?facilities.filter(p=>p.type==="lift"):mode==="surau"&&floor==="all"?facilities.filter(p=>p.type==="surau"):
  onFloor.filter(p=>!zone||p.loc[0][2]===zone).sort((a,b)=>Number(b.type==="info"||b.type==="surau")-Number(a.type==="info"||a.type==="surau"));
 $("mapElements").innerHTML=show.slice(0,4).map(p=>`<button class="mapElem" data-open="${p.id}">${ico(p.type,15)}<span>${esc(typeNames[p.type])} · ${esc(p.loc[0][2])}</span>${ico("next",12)}</button>`).join("");
}
function redraw({floors=false}={}){
 drawList();
 if(floors)drawFloors();
 drawZones();
}
function mode(m){state.mode=state.mode===m?"all":m;state.floor="all";state.zone="";state.cat="all";resetQuery();redraw({floors:true});}
function resetQuery(){state.query="";state.limit=24;$("search").value="";}
function setFloor(f,focus=false){state.floor=f;state.zone="";if(state.mode==="zone")state.mode="all";state.limit=24;redraw({floors:true});if(focus)$("floors").querySelector('[aria-pressed="true"]')?.focus();}
const notify=t=>{
 const c=$("toast");c.hidden=false;c.textContent=t;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>c.hidden=true,2100);
};
function save(id,b){
 const p=rows.get(id);if(!p)return;
 if(saved.has(id))saved.delete(id);else saved.add(id);
 storeSaved();
 if(b){b.innerHTML=ico("heart",16,saved.has(id));b.setAttribute("aria-pressed",String(saved.has(id)));b.setAttribute("aria-label",`${saved.has(id)?"Remove saved":"Save"}: ${p.name}`);}
 if(state.mode==="saved"){
   drawList();
   if(b&&!b.closest("dialog"))$("rootTitle").focus();
 }
 const detailBtn=$("detailMain").querySelector("[data-detail-save]");
 if(detailBtn&&selection===id){detailBtn.innerHTML=ico("heart",15,saved.has(id))+(saved.has(id)?"Saved":"Save");detailBtn.setAttribute("aria-pressed",String(saved.has(id)));}
 notify(saved.has(id)?"Saved on this device":"Removed from saved");
}
function linkUrl(id){
 const u=new URL(location.href);u.hash="place="+encodeURIComponent(id);return u.href;
}
let detailMapFloor="";
function showDetail(p,push=true){
 if(!p)return;
 if(!$("detail").open)returnFocus=document.activeElement;
 selection=p.id;
 $("detailType").textContent=shopsLabel(p);

 const locText=p.loc.map(([fl,unit,z])=>`<div class="loc"><span class="fTag">${esc(fl||"Zone")}</span><div><strong>${esc(p.facility?p.label:unit||"Lot not available")}</strong><span class="locNote">${p.facility&&!fl?"Levels served not verified":esc(titles[fl]||fl)}${z?" · "+esc(z==="Upper"?"Upper cinema & bowling area":z==="East"?"East side":z+" side"):""}</span></div></div>`).join("");
 const preserve=document.activeElement;
 $("detailMain").innerHTML=`<h2 id="detailTitle">${esc(p.name)}</h2><div class="locList">${locText}</div>
 ${p.facility?`<p class="detailPara">${esc(p.detail)}</p>`:`<p class="detailPara">Find ${p.loc.length>1?"these lots":"this lot"} on the mall’s official floor plan. The board doesn’t provide turn-by-turn directions.</p><div class="ratingBox"><div class="ratingHead">Google Maps rating</div><div class="ratingContent" id="ratingContent" role="status"></div></div>`}
 <div class="detailLinks">${sourceLink(p)}<button class="chip" data-open-3d="${p.id}">${ico("map",15)} Show floor in 3D</button><button class="chip" data-official-view>${ico("map",15)} View floor plans</button>
 ${p.facility?"":`<a class="chip" id="mapsResult" href="${mapURL(p)}" target="_blank" rel="noopener noreferrer">${ico("pin",15)} Find on Google Maps</a>`}
 <button class="chip" data-detail-save="${p.id}" aria-pressed="${saved.has(p.id)}">${ico("heart",15,saved.has(p.id))}${saved.has(p.id)?"Saved":"Save"}</button>
 <button class="chip" data-share="${p.id}">${ico("link",15)} Share</button></div>`;
 if(!$("detail").open)$("detail").showModal();
 if(push)try{history.replaceState(null,"",linkUrl(p.id));}catch{}
 ratingVersion++;
 if(!p.facility)fetchRating(p,ratingVersion);
 else if(preserve===$("detail"))$("closeDetail").focus();
}
async function share(id){
 const url=linkUrl(id);
 try{
  if(navigator.share)await navigator.share({title:rows.get(id).name+" · Mid Valley Megamall",url});
  else{await navigator.clipboard.writeText(url);notify("Place link copied");}
 }catch(err){
  if(err.name!=="AbortError")window.prompt("Copy a link to this place:",url);
 }
}
function readHash(){const p=rows.get(new URLSearchParams(location.hash.slice(1)).get("place"));if(p)showDetail(p,false);}
function refocus(){if(returnFocus?.isConnected)returnFocus.focus();else $("search").focus();}


let gKey="",mapsPromise=null,mapsLoadKey="";
function mapURL(p,placeId){
 const loc=chosenLoc(p);
 const q=[p.name,loc[1],"Mid Valley Megamall", "Kuala Lumpur"].filter(Boolean).join(", ");
 const args=new URLSearchParams({api:"1",query:q});
 if(placeId)args.set("query_place_id",placeId);
 return "https://www.google.com/maps/search/?"+args.toString();
}
function loadPlaces(){
  if(!gKey)throw new Error("unconfigured");
  if(mapsPromise)return mapsPromise;
  mapsLoadKey=gKey;
  mapsPromise=new Promise((ok,no)=>{
    const fail=()=>no(new Error("google-api"));
    const timeout=setTimeout(fail,16000);
    window.gm_authFailure=()=>{clearTimeout(timeout);fail();mapsPromise=Promise.reject(new Error("google-auth"));mapsPromise.catch(()=>{});};
    window.mallwayPlacesReady=async()=>{
      try{ok(await window.google.maps.importLibrary("places"));}
      catch{fail();}
      finally{clearTimeout(timeout);}
    };
    const script=document.createElement("script");
    script.src="https://maps.googleapis.com/maps/api/js?"+new URLSearchParams({key:gKey,callback:"mallwayPlacesReady",v:"weekly",loading:"async"});
    script.async=true;script.referrerPolicy="strict-origin-when-cross-origin";
    script.onerror=()=>{clearTimeout(timeout);fail();};document.head.append(script);
  });
  return mapsPromise;
}
const googleNames={goldenscreencinemas:["gsc","gscmidvalley"],nalethenasilemakcompany:["nale"],madamkwans:["madamkwan"],mujiwuyinliangpin:["muji"]};
function isBranch(p,c){
  const address=fold(c.formattedAddress),shown=fold(c.displayName),name=norm(shown),exactMall=/\bmid[\s-]*valley[\s-]*megamall\b/;
  if(!exactMall.test(address)&&!exactMall.test(shown))return false;
  if(/\b(?:the gardens|southkey|johor|mid valley southpoint|northpoint|kl eco city|lingkaran southkey|kota bharu)\b/.test(address+" "+shown))return false;
  const known=[brand(p),...(googleNames[brand(p)]||[])].filter(Boolean);
  const endings=["","midvalley","midvalleymegamall","midvalleykl","midvalleymegamallkl","midvalleymegamallkualalumpur","midvalleykualalumpur"];
  if(!known.some(pn=>endings.some(t=>name===pn+t)))return false;
  const prefix="(?:lgc?k?|[gfst](?:\\([ew]\\))?k?|[snc]p[12](?:\\([ek]\\)|k)?|at)";
  const re=new RegExp("\\b("+prefix+")[ -]((?:[a-z]{1,2})?\\d{1,4}[a-z]{0,2})(?![a-z0-9])","gi");
  const mine=[];
  for(const [,unit] of p.loc)for(const m of unit.matchAll(re)){
    mine.push(norm(m[0]));
    const following=unit.slice(m.index+m[0].length);
    const more=following.match(/^\s*(?:[–—-]\s*|&\s*)(\d{1,4}[a-z]{0,2})\b/i);
    if(more){
      mine.push(norm(m[1]+more[1]));
      const a=Number(m[2]),b=Number(more[1]);
      if(following.trim().startsWith("-")&&Number.isInteger(a)&&b>a&&b-a<=8)
        for(let i=a+1;i<b;i++)mine.push(norm(m[1]+String(i).padStart(m[2].length,"0")));
    }
  }
  const addressLotPart=address.split(/mid[\s-]*valley[\s-]*megamall/i)[0];
  const googleUnits=[...addressLotPart.matchAll(re)].map(x=>norm(x[0]));
  const knowsUnit=googleUnits.some(lot=>mine.includes(lot));
  if(repeated.has(brand(p))&&!knowsUnit)return false;
  if(googleUnits.length>0&&mine.length&&!knowsUnit)return false;
  return true;
}
async function fetchRating(p,version){
  const box=$("ratingContent");
  const alive=()=>version===ratingVersion&&selection===p.id&&$("detail").open;
  if(!gKey){box.innerHTML=`Live ratings aren’t enabled for this demo. <button class="linkButton" data-configure>Setup</button>, or check Google Maps below.`;return;}
  box.textContent="Checking the Mid Valley Megamall branch…";
  try{
    const {Place}=await loadPlaces();if(!alive())return;
    const loc=chosenLoc(p);
    const {places}=await Place.searchByText({
      textQuery:`${p.name} ${loc[1]||""}, Mid Valley Megamall, Kuala Lumpur, Malaysia`,
      fields:["id","displayName","formattedAddress","rating","userRatingCount","attributions"],
      maxResultCount:5,language:"en",region:"my"
    });
    if(!alive())return;
    const matching=places.filter(c=>isBranch(p,c));
    if(matching.length!==1){box.textContent="Google rating unavailable. The mall branch couldn’t be matched confidently.";return;}
    const c=matching[0];
    $("mapsResult").href=mapURL(p,c.id);
    const credits=(c.attributions||[]).filter(a=>a.provider).map(a=>a.providerURI?`<a href="${safe(a.providerURI)}" target="_blank" rel="noopener noreferrer">${esc(a.provider)}</a>`:esc(a.provider)).join(", ");
    const attr=`<div class="small">Source: <a href="${mapURL(p,c.id)}" target="_blank" rel="noopener noreferrer">Google Maps</a>${credits?" · "+credits:""}</div>`;
    if(!Number.isFinite(c.rating)||!Number.isFinite(c.userRatingCount)||c.userRatingCount<=0){box.innerHTML="No rating shown for this matched Google Maps listing."+attr;return;}
    box.innerHTML=`<strong>${c.rating.toFixed(1)} / 5</strong> · ${new Intl.NumberFormat("en-MY").format(c.userRatingCount)} ${c.userRatingCount===1?"rating":"ratings"}${attr}`;
  }catch{
    if(alive())box.textContent="Google rating unavailable right now. You can still check the mall branch on Google Maps.";
  }
}
function openConfig(){
 $("key").value="";
 $("configStatus").textContent=gKey?"Ratings are enabled in this tab.":"Live ratings are not enabled.";
 $("config").showModal();
}
function changeKey(e){
 e.preventDefault();
 const act=e.submitter?.value;
 if(act==="cancel"||!act){$("config").close();return;}
 if(act==="enable"){
   const k=$("key").value.trim();
   if(!/^[A-Za-z0-9_.-]{20,110}$/.test(k)){$("configStatus").textContent="Enter a valid browser key.";return;}
   if(mapsLoadKey&&k!==mapsLoadKey){$("configStatus").textContent="Reload this page to use a different browser key.";return;}
   gKey=k;
 }else{gKey="";ratingVersion++;}
 $("key").value="";$("config").close();
 if(selection&&!rows.get(selection).facility)fetchRating(rows.get(selection),++ratingVersion);
 else notify(gKey?"Ratings enabled for this tab":"Ratings disabled");
}
function showOfficialMap(){
 const frame=$("officialFrame");
 if(!frame.getAttribute("src"))frame.src=boot.urls.maps;
 $("mapDialog").showModal();
}
for(const el of document.querySelectorAll("[data-ico]"))el.innerHTML=ico(el.dataset.ico,el.classList.contains("leadIcon")?22:16);
$("category").innerHTML='<option value="all">All categories</option>'+Object.entries(cats).sort((a,b)=>a[1].localeCompare(b[1])).map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join("");
$("searchForm").addEventListener("submit",e=>{
 e.preventDefault();if(visible.length===1)showDetail(visible[0]);else $("rootTitle").focus();
});
$("search").addEventListener("input",e=>{
 state.query=e.target.value;state.limit=24;
 if(state.mode!=="all"&&state.mode!=="food"&&state.mode!=="saved"){state.mode="all";state.floor="all";state.zone="";redraw({floors:true});return;}
 redraw();
});
$("clearSearch").addEventListener("click",()=>{resetQuery();redraw();$("search").focus();});
$("reset").addEventListener("click",()=>{state.mode="all";state.floor="all";state.cat="all";state.zone="";resetQuery();redraw({floors:true});$("rootTitle").focus();});
$("floors").addEventListener("click",e=>{const b=e.target.closest("[data-floor]");if(b)setFloor(b.dataset.floor,true);});
$("quickRow").addEventListener("click",e=>{const b=e.target.closest("[data-mode]");if(b)mode(b.dataset.mode);});
$("savedBtn").addEventListener("click",()=>mode("saved"));
$("category").addEventListener("change",e=>{state.cat=e.target.value;state.limit=24;drawList();});
$("more").addEventListener("click",()=>{const i=state.limit;state.limit+=24;drawList();$("results").children[i]?.querySelector("[data-open]")?.focus();});
$("closeDetail").addEventListener("click",()=>$("detail").close());
$("detail").addEventListener("close",()=>{
 selection=null;detailMapFloor="";ratingVersion++;
 if(location.hash.startsWith("#place="))try{history.replaceState(null,"",location.pathname+location.search);}catch{}
 const rating=$("ratingContent");if(rating)rating.textContent="";
 refocus();
});
$("ratingConfig").addEventListener("click",openConfig);
$("configForm").addEventListener("submit",changeKey);
$("closeMap").addEventListener("click",()=>$("mapDialog").close());
$("mapDialog").addEventListener("close",()=>$("officialFrame").removeAttribute("src"));
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-open],[data-fav],[data-detail-save],[data-share],[data-configure],[data-zone],[data-official-view],[data-open-3d]");
 if(!b)return;
 if(b.dataset.open)showDetail(rows.get(b.dataset.open));
 else if(b.dataset.fav)save(b.dataset.fav,b);
 else if(b.dataset.detailSave)save(b.dataset.detailSave);
 else if(b.dataset.share)share(b.dataset.share);
 else if(b.hasAttribute("data-configure"))openConfig();
 else if(b.hasAttribute("data-official-view"))showOfficialMap();
 else if(b.dataset.open3d){
    const r=rows.get(b.dataset.open3d),floor=detailMapFloor&&selectMatches(r,detailMapFloor)?detailMapFloor:chosenLoc(r)[0]||"G";
    $("detail").close();
    window.dispatchEvent(new CustomEvent("mallway:three-open",{detail:{id:r.id,floor}}));
 }
 else if(b.dataset.zone){
   state.mode="zone";state.zone=b.dataset.zone;state.cat="all";resetQuery();redraw();
 }
});
document.addEventListener("keydown",e=>{
 if(e.key==="/"&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.target.matches("input,select,textarea")&&!document.querySelector("dialog[open]")){
  e.preventDefault();($("mapLotQuery")||$("search")).focus();
 }
});
window.addEventListener("hashchange",readHash);
window.addEventListener("mallway:three-detail",e=>{detailMapFloor=e.detail.floor||"";showDetail(rows.get(e.detail.id));});
window.addEventListener("mallway:three-browse",e=>{
  state.mode="all";state.cat="all";resetQuery();
  setFloor(e.detail.floor);
  $("rootTitle").focus({preventScroll:true});$("board").scrollIntoView({block:"start"});
});
window.addEventListener("mallway:shared-query",event=>{
  const {query="",floor,reset=false}=event.detail;
  if(reset){state.mode="all";state.cat="all";state.zone="";state.floor=floor||"all";}
  state.query=query;state.limit=24;$("search").value=query;
  redraw({floors:true});
});
redraw({floors:true});readHash();

})();
