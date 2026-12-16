/* Original group indexing derived from published Mid Valley Megamall floor-plan labels. No map artwork is copied. */
window.MALLWAY_LOTS=((facts,d)=>{
  const norm=v=>String(v??"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  const searchNorm=v=>String(v??"").toLowerCase().normalize("NFKD").replace(/\p{M}/gu,"").replace(/[^\p{L}\p{N}]/gu,"");
  // Mall lot IDs include letter suffixes and distinct kiosk, extension and parking prefixes.
  const token=/^(SP[12]K?|NP[12]K?|CP[12]K?|LGC|LGK|LG|GEK|GE|GJA|FJA|GK|FK|SK|TK|AT|[FGST])(\d{1,4})([A-Z]{0,2})$/;
  const show=(s)=>{
    const m=s.match(token);if(!m)return s;
    const [,prefix,num,suffix]=m;
    if(prefix==="GE"||prefix==="GEK")return "G(E)"+prefix.slice(2)+"-"+num+suffix;
    if(prefix==="FJA"||prefix==="GJA")return prefix[0]+"-JA"+num+suffix;
    const pn=prefix.match(/^([SNC]P[12])K$/);if(pn)return pn[1]+"K-"+num+suffix;
    return prefix+"-"+num+suffix;
  };
  function scan(s){
    let recent="",out=[];
    for(const part of String(s??"").toUpperCase().split(/\s*(?:&|[,/–—]|\s-\s)\s*/)){
      const v=norm(part);
      let m=v.match(token);
      if(!m&&recent)m=(recent+v).match(token);
      if(m){recent=m[1];out.push(m.slice(1));}
      // Some entries concatenate numeric endpoints, e.g. G-076-079.
      if(!m&&/-/.test(part)){
        const bits=part.split("-"),begin=norm(bits.slice(0,2).join("-")).match(token);
        if(begin&&bits.length===3&&/^\d{1,4}[A-Z]{0,2}$/.test(norm(bits[2]))){
          const end=(begin[1]+norm(bits[2])).match(token);
          if(end){recent=begin[1];out.push(begin.slice(1),end.slice(1));}
        }
      }
    }
    return out;
  }
  const parseList=s=>s.split(",").map(r=>r.split("–").map(x=>norm(x).match(token)?.slice(1))).filter(v=>v[0]&&v.every(Boolean));
  function isIn(k,span){
    if(k[0]!==span[0][0])return false;
    const a=span[0],b=span[1];
    if(!b)return Number(k[1])===Number(a[1])&&k[2]===a[2];
    if(k[0]!==b[0])return false;
    const value=x=>Number(x[1])*1000+(x[2]?x[2].charCodeAt(0)-64:0);
    // If a printed endpoint has no letter, don't exclude a suffix within that numbered block.
    const low=value(a)<=value(b)?a:b,high=low===a?b:a;
    return value(k)>=value(low)&&value(k)<=value(high)+(high[2]?0:999);
  }
  const all=facts.group.map(([id,floor,zone,lane,x,label,spec,anchors])=>({
    id,floor,zone,lane,x,label,printed:spec.split(",").map(x=>x.split("–").map(show).join(" to ")),
    tokens:parseList(spec),anchors:anchors?anchors.split("|"):[]
  }));
  const groups=Object.fromEntries(all.map(g=>[g.id,g]));
  const key=(id,f)=>id+"/"+f,mapping=new Map(),storeRows=d.shops;
  for(const g of all)g.shops=[];
  for(const s of storeRows)for(const [f,unit] of s[3]){
    const k=key(s[0],f),same=all.filter(g=>g.floor===f);
    const known=same.filter(g=>g.anchors.some(n=>searchNorm(n)===searchNorm(s[1])));
    const pieces=scan(unit);
    // T061–T069 is labelled on both the main and upper drawings. Don't assign its door to either group.
    const ambiguous=f==="3F"&&pieces.some(t=>t[0]==="T"&&Number(t[1])>=61&&Number(t[1])<=69);
    const entries=known.length?known:ambiguous?[]:same.filter(g=>pieces.some(x=>g.tokens.some(y=>isIn(x,y))));
    mapping.set(k,entries.map(e=>e.id));
    if(entries.length===1)entries[0].shops.push({id:s[0],name:s[1],unit});
  }
  for(const g of all){
    // Immediate neighbouring groups within the same printed corridor row, not claims of door adjacency.
    const lane=all.filter(x=>x.floor===g.floor&&x.lane===g.lane).sort((a,b)=>a.x-b.x);
    const i=lane.findIndex(x=>x===g);g.adjacent=[lane[i-1],lane[i+1]].filter(Boolean).map(x=>x.id);
    g.shops.sort((a,b)=>a.unit.localeCompare(b.unit,"en-MY",{numeric:true}));
  }
  return {groups,all,facts,ids:(id,f)=>mapping.get(key(id,f))||[],norm:searchNorm,units:scan};
})(
{
 "group": [
  [
   "g-s0",
   "G",
   "South",
   "back",
   0.11,
   "South end · H&M",
   "G078–G079",
   "H&M"
  ],
  [
   "g-s1",
   "G",
   "South",
   "back",
   0.27,
   "South Court, back row",
   "GE001–GE004,G080–G085",
   ""
  ],
  [
   "g-c0",
   "G",
   "Centre",
   "back",
   0.48,
   "West entrance side, back row",
   "GE005–GE009,GE010,G089–G091",
   "Zara & Zara Men"
  ],
  [
   "g-c1",
   "G",
   "Centre",
   "back",
   0.61,
   "Centre Court, back row",
   "GE011A,G001,G007,GE011B–GE016,G008–G015",
   ""
  ],
  [
   "g-n0",
   "G",
   "North",
   "back",
   0.82,
   "North Court · St Giles side",
   "GE017–GE020,G016–G021",
   ""
  ],
  [
   "g-s2",
   "G",
   "South",
   "front",
   0.15,
   "South Court, front row",
   "G070,G069A,G068–G069",
   "MUJI 無印良品"
  ],
  [
   "g-c2",
   "G",
   "Centre",
   "front",
   0.37,
   "Between South and Centre Courts",
   "G066–G063,G062–G059,G058,G053,G055,G054,G052,G051,G049–G050",
   ""
  ],
  [
   "g-e0",
   "G",
   "East",
   "east",
   0.49,
   "East Entrance · UNIQLO side",
   "GJA1C,G048,G047",
   "UNIQLO"
  ],
  [
   "g-n1",
   "G",
   "North",
   "front",
   0.73,
   "North and east side · AEON",
   "G041–G031,G042,G043,G043A,G046,AT3",
   "AEON (Women Fashion, Beauty & Accessories)"
  ],
  [
   "g-n2",
   "G",
   "North",
   "front",
   0.88,
   "North Court · Padini side",
   "G030–G028",
   ""
  ],
  [
   "f-s0",
   "1F",
   "South",
   "back",
   0.15,
   "South Court, end of back row",
   "F074–F072,F074A–F079",
   ""
  ],
  [
   "f-s1",
   "1F",
   "South",
   "back",
   0.32,
   "South Court toward Centre Court",
   "F080–F085,F086–F093",
   ""
  ],
  [
   "f-c0",
   "1F",
   "Centre",
   "back",
   0.54,
   "Centre Court · Gardens bridge side",
   "F001,F007",
   ""
  ],
  [
   "f-n0",
   "1F",
   "North",
   "back",
   0.72,
   "Centre toward North Court, back row",
   "F008–F016,F017–F026",
   ""
  ],
  [
   "f-n1",
   "1F",
   "North",
   "back",
   0.89,
   "North end, back row",
   "F027–F028A,F029C,F029B",
   ""
  ],
  [
   "f-s2",
   "1F",
   "South",
   "front",
   0.16,
   "South end, front row",
   "F072B–F070,F069G–F069E,F069D",
   "Metrojaya"
  ],
  [
   "f-s3",
   "1F",
   "South",
   "front",
   0.32,
   "South Court toward Centre, front row",
   "F069–F066,F065–F064,F069C–F069B",
   ""
  ],
  [
   "f-c1",
   "1F",
   "Centre",
   "front",
   0.48,
   "Centre Court, front row",
   "F063–F056,FJA2B,F054A,F053",
   ""
  ],
  [
   "f-e0",
   "1F",
   "East",
   "east",
   0.51,
   "East side · UNIQLO",
   "FJA2A,F052–F051,F048,F049,F050",
   "UNIQLO"
  ],
  [
   "f-n2",
   "1F",
   "North",
   "front",
   0.79,
   "Centre toward North Court, front row",
   "F045B–F033,F032–F029,AT3",
   "AEON (Men Fashion, Kids & Travel)"
  ],
  [
   "s-s0",
   "2F",
   "South",
   "back",
   0.13,
   "South end · bookshop side",
   "S066,S067–S069",
   "Popular Bookstore"
  ],
  [
   "s-s1",
   "2F",
   "South",
   "back",
   0.32,
   "South Court toward Centre, back row",
   "S070–S075,S076–S083,S084",
   ""
  ],
  [
   "s-n0",
   "2F",
   "North",
   "back",
   0.69,
   "Centre toward North, back row",
   "S005,S006–S013",
   ""
  ],
  [
   "s-n1",
   "2F",
   "North",
   "back",
   0.86,
   "North Court · Hooga side",
   "S014–S020,S021",
   "Hooga"
  ],
  [
   "s-s2",
   "2F",
   "South",
   "front",
   0.12,
   "South end · Toys“R”Us side",
   "S065A–S064,S063C",
   "Toys'R'Us"
  ],
  [
   "s-s3",
   "2F",
   "South",
   "front",
   0.33,
   "South Court, front row",
   "S063–S059,S058–S051,S050–S048",
   ""
  ],
  [
   "s-c0",
   "2F",
   "Centre",
   "front",
   0.47,
   "Centre Court, front row",
   "S047,S046",
   ""
  ],
  [
   "s-e0",
   "2F",
   "East",
   "east",
   0.51,
   "East side · AEON",
   "S040–S042,S043–S043B,S045A–S045,AT3",
   "AEON (Homes, Sports & Outdoor)"
  ],
  [
   "s-n2",
   "2F",
   "North",
   "front",
   0.79,
   "Centre toward North, front row",
   "S039–S027,S026–S024",
   ""
  ],
  [
   "t-s0",
   "3F",
   "South",
   "back",
   0.17,
   "South Court, back row",
   "T022–T025",
   ""
  ],
  [
   "t-s1",
   "3F",
   "South",
   "back",
   0.33,
   "South toward Centre, back row",
   "T024–T018",
   ""
  ],
  [
   "t-c0",
   "3F",
   "Centre",
   "back",
   0.52,
   "Centre Court, back row",
   "T015F–T015B",
   ""
  ],
  [
   "t-n0",
   "3F",
   "North",
   "back",
   0.72,
   "Centre toward North, back row",
   "T014–T014C,T014D–T014F",
   ""
  ],
  [
   "t-n1",
   "3F",
   "North",
   "back",
   0.86,
   "North Court · MR D.I.Y. Plus side",
   "T034,T031–T033A",
   "MR D.I.Y. Plus"
  ],
  [
   "t-s2",
   "3F",
   "South",
   "front",
   0.18,
   "South Court, front row",
   "T002A–T005B",
   ""
  ],
  [
   "t-s3",
   "3F",
   "South",
   "front",
   0.34,
   "South toward Centre, front row",
   "T006–T009,T007B,T010",
   ""
  ],
  [
   "t-c1",
   "3F",
   "Centre",
   "front",
   0.49,
   "Centre Court · exhibition centre side",
   "T017,T016",
   ""
  ],
  [
   "t-n2",
   "3F",
   "North",
   "front",
   0.74,
   "Centre toward North, front row",
   "T013E–T013F",
   ""
  ],
  [
   "t-u0",
   "3F",
   "Upper",
   "upper-s",
   0.1,
   "Upper cinema and bowling group",
   "T001,T002,T003,T041–T045A,TK020–TK021",
   "Golden Screen Cinemas|Supreme Bowl"
  ],
  [
   "t-u1",
   "3F",
   "Upper",
   "upper-s",
   0.32,
   "Upper cinema side, adjacent row",
   "T070–T072,T048–T053",
   ""
  ],
  [
   "t-u2",
   "3F",
   "Upper",
   "upper-n",
   0.77,
   "Upper north-side group",
   "T035A–T059,T060–T069",
   ""
  ],
  [
   "lg-s0",
   "LG",
   "South",
   "back",
   0.11,
   "South end, back row",
   "LG058A–LG060",
   ""
  ],
  [
   "lg-s1",
   "LG",
   "South",
   "back",
   0.29,
   "South toward Centre, back row",
   "LG061–LG069,LG070–LG077",
   ""
  ],
  [
   "lg-c0",
   "LG",
   "Centre",
   "link",
   0.5,
   "Gardens link · Makan Place",
   "LG084,LG076,LGK002",
   ""
  ],
  [
   "lg-n0",
   "LG",
   "North",
   "back",
   0.7,
   "Centre toward North, back row",
   "LG001–LG008,LG009–LG017",
   ""
  ],
  [
   "lg-s2",
   "LG",
   "South",
   "front",
   0.13,
   "South end, front row",
   "LG058–LG053,LG087",
   "Harvey Norman"
  ],
  [
   "lg-s3",
   "LG",
   "South",
   "front",
   0.32,
   "South toward Centre, front row",
   "LG051–LG048,LG046–LG044,LG047",
   ""
  ],
  [
   "lg-c1",
   "LG",
   "Centre",
   "front",
   0.53,
   "Centre Court, south of spur",
   "LG043,LG039A,LG095",
   ""
  ],
  [
   "lg-c2",
   "LG",
   "Centre",
   "east",
   0.52,
   "Centre spur · AEON BiG",
   "LG038B–LG038A,LG038–LG036,LG093–LG091,AT1",
   "AEON BiG"
  ],
  [
   "lg-n1",
   "LG",
   "North",
   "front",
   0.79,
   "Centre toward North, AEON side",
   "LG034–LG030,AT3",
   "AEON (Supermarket)"
  ],
  [
   "p1-a",
   "P1",
   "South",
   "parking",
   0.17,
   "Basement Zone A",
   "SP1001–SP1007",
   ""
  ],
  [
   "p1-c",
   "P1",
   "Centre",
   "parking",
   0.51,
   "Central parking shop block",
   "CP1001",
   ""
  ],
  [
   "p1-n",
   "P1",
   "North",
   "parking",
   0.84,
   "Basement Zone C",
   "NP1001–NP1006",
   ""
  ],
  [
   "p2-a",
   "P2",
   "South",
   "parking",
   0.2,
   "Basement Zone A",
   "SP2K001",
   ""
  ],
  [
   "p2-n",
   "P2",
   "North",
   "parking",
   0.8,
   "Basement Zone C",
   "NP2K001",
   ""
  ]
 ],
 "perks": [
  [
   "parking-a-1",
   "P1",
   "South",
   "Parking Zone A",
   "Basement Zone A is marked on the official P1 plan. Nearby shop block: SP1-001 to SP1-007."
  ],
  [
   "parking-c-1",
   "P1",
   "North",
   "Parking Zone C",
   "Basement Zone C is marked on the official P1 plan. Nearby shop block: NP1-001 to NP1-006."
  ],
  [
   "parking-a-2",
   "P2",
   "South",
   "Parking Zone A",
   "Basement Zone A is marked on the official P2 plan. Nearby shop block: SP2(K)-01."
  ],
  [
   "parking-c-2",
   "P2",
   "North",
   "Parking Zone C",
   "Basement Zone C is marked on the official P2 plan. Nearby shop block: NP2K-01."
  ],
  [
   "parking-g-1F",
   "1F",
   "South",
   "Upper parking · Zone G",
   "The 1F floor diagram labels upper parking Zone G along the South side. Do not infer which floors a connector serves."
  ],
  [
   "parking-h-1F",
   "1F",
   "North",
   "Upper parking · Zone H",
   "The 1F floor diagram labels upper parking Zone H along the North side. Do not infer which floors a connector serves."
  ],
  [
   "parking-g-2F",
   "2F",
   "South",
   "Upper parking · Zone G",
   "The 2F floor diagram labels upper parking Zone G along the South side. Do not infer which floors a connector serves."
  ],
  [
   "parking-h-2F",
   "2F",
   "North",
   "Upper parking · Zone H",
   "The 2F floor diagram labels upper parking Zone H along the North side. Do not infer which floors a connector serves."
  ],
  [
   "parking-g-3F",
   "3F",
   "South",
   "Upper parking · Zone G",
   "The 3F floor diagram labels upper parking Zone G along the South side. Do not infer which floors a connector serves."
  ],
  [
   "parking-h-3F",
   "3F",
   "North",
   "Upper parking · Zone H",
   "The 3F floor diagram labels upper parking Zone H along the North side. Do not infer which floors a connector serves."
  ]
 ],
 "notes": [
  [
   "West Entrance",
   "G",
   "Centre",
   "Mall map labels the West Entrance off the Centre Court spine."
  ],
  [
   "East Entrance",
   "G",
   "East",
   "The East Entrance is labelled beside the UNIQLO side of the branch."
  ],
  [
   "South Entrance",
   "G",
   "South",
   "Mall map labels the South Entrance on the South Court side."
  ],
  [
   "Gardens link",
   "1F",
   "Centre",
   "The 1F floor plan marks the pedestrian link toward The Gardens Mall at the Centre Court side."
  ],
  [
   "Gardens link",
   "2F",
   "Centre",
   "The 2F floor plan marks a link toward The Gardens Mall at the Centre Court side."
  ],
  [
   "Gardens link",
   "LG",
   "Centre",
   "The LG floor plan marks the link toward The Gardens Mall by the Makan Place side."
  ],
  [
   "Taxi / bus",
   "G",
   "South",
   "The official Ground Floor plan marks taxi and bus symbols at the South Entrance side. Check the mall’s transport page before travelling."
  ],
  [
   "EV charging",
   "P1",
   "South",
   "The official floor map marks EV charging in Zone A. The mall facilities page lists operators and parking details."
  ],
  [
   "EV charging",
   "P2",
   "South",
   "The official floor map marks EV charging in Zone A. The mall facilities page lists operators and parking details."
  ],
  [
   "Ladies parking",
   "P1",
   "South",
   "The mall parking page lists designated bays at P1 Zone A."
  ],
  [
   "Ladies parking",
   "P2",
   "",
   "The mall parking page lists designated bays at P2 Zone B. This detail is referenced, not plotted as Zone A."
  ],
  [
   "Parking validation",
   "P1",
   "",
   "The mall parking page lists validation kiosks on P1. Kiosk positions are not plotted."
  ]
 ]
},
window.MALLWAY_DATA);
