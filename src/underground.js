'use strict';
// Append-only car IDs. These are Nightshift builds with arcade ratings and gearing.
const Underground=(()=>{
 const cars=[
  ['svx','SVX','Alcyone SVX',1993,0xd9dedd,10,9,9,'Flat-six','AWD',5,10,9,6,5,'Long, low and stable. Cross the timing beam under power, then commit to the brakes.'],
  ['leone','Leone','Leone Turbo 4×4',1984,0x627f9e,7,8,8,'Turbo flat-four','AWD',5,7,7,8,8,'The market crew’s wagon. Use its grip to cut between stalls and plan a route home.'],
  ['justy','Justy','Justy',1989,0x247677,6,8,9,'Inline-three','AWD',5,8,8,7,7,'A tiny hatch for the tightest service corridors. Tap the handbrake to pivot around a pillar.'],
  ['xt','XT','XT Turbo',1986,0x782c3e,9,9,8,'Turbo flat-four','AWD',5,8,8,7,7,'The wedge from Cedar Ridge. Stay in the power band by downshifting before a steep exit.'],
  ['rar','RA-R','Spec C RA-R',2006,0xffca14,9,10,10,'Turbo flat-four','AWD',6,10,9,7,8,'A mountain pursuit build. Leave room for the lead driver to brake on blind entries.'],
  ['targa','BRAT','BRAT Targa',1985,0x16aa91,7,8,8,'Flat-four','4WD',5,7,7,9,9,'A beach patrol pickup. Build speed on pavement and budget extra time for the sand.'],
  ['ice','STI','WRX STI',2004,0x1564db,9,10,10,'Turbo flat-four','AWD',6,9,9,9,9,'Winter tires and a raised snow setup. Start rotating before the ice and unwind the wheel early.'],
  ['b11s','B11S','B11S',2003,0xe9eff7,10,10,9,'Twin-turbo flat-six','AWD',6,10,10,6,4,'A concept fastback from the harbor test fleet. Keep it straight under heavy braking.'],
  ['loyale','Loyale','Loyale Turbo',1989,0x335584,8,9,8,'Turbo flat-four','4WD',5,8,8,9,9,'The night dispatcher’s wagon. Soaks up broken pavement and settles quickly after a slide.'],
  ['ff1','FF-1','FF-1 1100',1971,0xf0e9d7,6,7,8,'Flat-four','FWD',5,7,6,7,5,'A featherweight vintage sedan. Lift before turning and pull the nose out with the front wheels.'],
  ['rx2','RX/II','RX/II',1988,0xeceff1,8,9,9,'Turbo flat-four','AWD',5,8,9,8,8,'A white mountain coupé. Link the corners to conserve momentum on climbs.'],
  ['p1','P1','Impreza P1',2000,0x005be1,10,10,10,'Turbo flat-four','AWD',5,9,9,8,8,'A short, sharp mountain weapon. Lean on the front axle for late changes of direction.'],
  ['b9','B9','B9 Scrambler',2003,0x56b8ea,9,9,9,'Hybrid boxer','AWD',6,9,9,8,8,'An open coastal concept. Smooth inputs keep speed steady on alternating surfaces.'],
  ['ra','STI RA','WRX STI RA',1995,0xffffff,9,10,9,'Turbo flat-four','AWD',5,9,8,9,9,'A white four-door with a roof vent and gold wheels. Brake early on loose surfaces.'],
  ['brumby','BRAT I','BRAT Gen I',1978,0xf9eee2,7,8,7,'Flat-four','4WD',5,7,7,10,10,'The original utility shape behind the trophy build. Its soft suspension rewards a clean landing.'],
  ['s202','S202','STI S202',2002,0xff8614,10,10,9,'Turbo flat-four','AWD',6,10,9,7,8,'A light, quick-turning special from the snowcat crew. Drift briefly and countersteer before the apex.'],
  ['era','E-RA','STI E-RA',2022,0xeceff6,10,10,10,'Electric','AWD',1,10,10,5,3,'An electric prototype with instant torque. Brake to recover charge. Hold boost to spend it on straights.']
 ].map(([file,code,nick,year,hex,speed,accel,grip,layout,drive,gears,braking,stability,shocks,offroad,note],i)=>({
   id:25+i,file,code,nick,year,rgb:[hex>>16,hex>>8&255,hex&255],speed,accel,grip,layout,drive,gears,braking,stability,shocks,offroad,note,
   family:25+i,make:'Subaru',secret:true,engine:file==='era'?'Battery electric':'Nightshift build',title:nick,trim:nick,abbr:code,vmax:file==='era'?92:49+speed*2.9,torque:file==='era'?1.48:.74+accel*.033
 }));
 const sites=[
 // origin, trial, garage, marker, color, opening, car, silver, theme
 ['bay','stop','Container 13','FREIGHT 13','#ffc15b',112,254,25,32,'Speed Stop'],
 ['mid','market','Night Market','DELIVERY','#ff5898',464,644,26,33,'Midnight Delivery'],
 ['pier','gym','P2 Maintenance','P2 SERVICE','#4fe7f7',752,846,27,34,'Service Gymkhana'],
 ['summit','hill','Cedar Ridge','CEDAR','#ff6250',1672,1888,28,35,'Ridge Climb'],
 ['fuji','pursuit','Lakeside Paddock','LAKE','#52cfff',3452,3634,29,36,'Tandem Pursuit'],
 ['shore','tide','Lifeguard Station','RESCUE','#ff904f',1016,1192,30,37,'Tidal Rally'],
 ['woods','rally','Mill 22','22','#75d3ff',402,604,23,38,'Redwoods Rally'],
 ['desert','trophy','Oasis Fuel','GAS','#ffad41',1040,1300,24,39,'Desert Trophy'],
 ['denver','frost','Snowcat Depot','CAT 04','#ff812d',668,884,31,40,'Ice Line']
 ].map(([origin,id,name,marker,color,start,end,car,prize,title])=>({origin,id,name,marker,color,start,end,car,prize,title}));
 function add(venues,road,turnout){
  const v=id=>venues.find(x=>x.id===id);
  const turns=[[110,236,.85],[258,414,-2.54],[445,530,1.06],[546,646,-1.29],[912,1042,2.76],[1060,1152,-1.35],[1176,1278,.99],[1312,1444,-2.83],[1480,1614,2.55],[1648,1740,-1.15],[1762,1846,1.15],[1892,2024,-2.71],[2056,2184,2.76],[2200,2320,-1.56],[2350,2434,.94],[2460,2588,-2.8],[2616,2738,2.47],[2770,2876,-1.42],[2904,3052,2.11],[3072,3176,-1.24]];
  const peak=road(3300,turns,s=>3580-.056*s+1.5*Math.sin(s*.019)+.46*Math.sin(s*.041));
  peak.hairpins=turns.filter(a=>Math.abs(a[2])>2.3);
  peak.ice=s=>[[316,384],[936,1004],[1352,1424],[1690,1760],[1912,2004],[2500,2580],[2930,2996]].some(([a,b])=>s>=a&&s<=b);
  venues.push({id:'denver',name:'Denver Peak',short:'Denver',area:'Snow drift',route:peak,events:[
    ['Powder Run',1240,1800,'Learn the slide on packed snow. Watch the orange snowcat signs on the right.'],
    ['Black Ice',2232,3800,'Cross the ice with the wheel unwinding. Bank before each reversal.'],
    ['Divide Drop',3300,6500,'Eight hairpins from the summit. Brake early and link the final switchbacks.']
  ].map(([label,length,goal,copy],i)=>({id:['powder','black','divide'][i],label,length,goal,copy,mode:'drift',icon:'drift',meta:(length/1000).toFixed(2)+' km · Snow',target:'Bank '+goal+' pts'}))});
  const labels={
   stop:['Cold Start','Freight Lane','Customs Check','Dead Stop'],
   market:['First Order','Last Call','Rush Hour','Night Shift'],
   gym:['Slalom','Pillar Spin','Figure Eight','Reverse Grid'],
   hill:['Tree Line','Red Bridge','High Gear','Ridgeline'],
   pursuit:['Slipstream','Shadow','Brake Lights','Mirror Line'],
   tide:['Boardwalk','Low Tide','Rip Current','High Water'],
   frost:['First Tracks','Ice Shelf','Whiteout','Cold Snap']
  };
  // Alternating switchbacks separated by short shelves. Gradient is the
  // derivative of the road elevation, shared by gravity and the pace display.
  const bends=[[108,265,-.9],[312,434,2.43],[526,667,-2.55],[719,825,.84],
   [881,1001,2.56],[1090,1208,-2.66],[1240,1385,.66],
   [1570,1684,-2.56],[1746,1857,2.65],[1900,2030,-.81],[2065,2175,-2.53],[2244,2350,2.64],
   [2410,2526,-2.68],[2564,2662,2.59],[2740,2908,-1.18],[2960,3066,2.7],
   [3120,3220,-2.74],[3288,3396,2.6],[3440,3540,-2.57]];
  const climb=road(3640,bends,s=>620+.127*s+4.5*(1-Math.cos(s*.014))+1.08*Math.sin(s*.038));
  climb.grade=s=>.127+.063*Math.sin(s*.014)+.04104*Math.cos(s*.038);
  climb.hairpins=bends.filter(([a,b,t])=>Math.abs(t)>2);
  for(const site of sites){
   const {origin,id,car,start,end,title}=site,base=v(origin);
   Object.assign(base,{site,rewardCar:car,trials:id});
   if(!base.turnout){
    base.turnout={...turnout,start,end,threshold:origin==='pier'?8.48:origin==='fuji'?4.4:6.56};
    base.spur=road(60,[],()=>0)
   }
   if(v(id)){
    v(id).site=site;
    v(id).events.forEach((e,i)=>{
     const gold=(id==='rally'?[48,58,94,112]:[58,68,111,132])[i];
     e.medals=[Infinity,gold*1.28,gold]
    });continue
   }
   const events=labels[id].map((label,i)=>{
    const tier=i+1;
    let route=base.route,length=[660,1160,1680,2220][i],medals,copy,goal,gate,box,meta;
    if(id==='stop'){
     goal=[100,140,180,200][i];gate=[100,164,248,344][i];box=[36,28,22,16][i];
     length=gate+[66,94,127,153][i]+box;route=road(length,[],()=>0);
     medals=[Infinity,box*.31,box*.12];meta=goal+' km/h · '+box+' m box';
     copy='Shift up, clear the beam at speed and brake to a stop at the center stripe.'
    }else if(id==='hill'){
     route=climb;length=[840,1536,2376,3640][i];goal=[38,59,88,126][i];medals=[goal,[30,50,77,116][i],[25,43,68,106][i]];meta='Q / E · +'+Math.round(climb.height(length)-620)+' m';
     copy='Brake before each hairpin. Drop a gear for the steep exit and beat every split. Walls add 2.5 s.'
    }else if(id==='market'||id==='gym'){
     goal=(id==='market'?4:5)+i;meta=id==='market'?goal+' drops':goal+' gates';
     const g=(id==='market'?[32,38,43,50]:[21,28,36,40])[i];medals=[Infinity,g*1.5,g];
     copy=id==='market'?'Collect every pink drop in any order. Return to the depot.':'Follow numbered gates. Avoid cones (+2 s) and stop in the bay.'
    }else if(id==='pursuit'){
     length=[850,1460,2260,3220][i];goal=[42,36,31,26][i];meta='Gap 6–'+goal+' m';
     medals=[35+i*4,62+i*4,86];copy='Hold gas. Match the gap (60 pts) and line (40 pts). Contact costs 5.'
    }else if(id==='tide'){
     goal=[26,29,31,33][i];meta='4 time checks';medals=[Infinity,14-i*1.5,6-i*.6];
     copy='Cross each gate on schedule. Early and late seconds add up. Sand slows you down.'
    }else{
     length=[620,1210,1810,2620][i];goal=3+i*2;meta=goal+' drift gates';medals=[Math.ceil(goal*.5),goal-1,goal];
     copy='Slide through the blue gates. Match the turn and keep the car between the posts.'
    }
    return {id:'run'+tier,mode:id,label,tier,meta,route,length,copy,medals,goal,gate,box,icon:id==='stop'?'drag':['gym','frost'].includes(id)?'drift':'flag',target:'Earn bronze',high:id==='frost'||id==='pursuit'}
   });
   venues.push({id,origin,car,area:site.name,short:['Stop','Market','Gym','Climb','Chase','Tide',0,0,'Ice'][sites.indexOf(site)],name:title,secret:true,site,events})
  }
  venues.push({id:'era',secret:true,car:41,name:'Project E-RA',short:'E-RA',area:'Electric records',origin:'bay',events:['bay','mid','shore','fuji'].map((origin,i)=>{
   const target=[47,59,72,98][i];
   return {id:origin,origin,mode:'era',icon:'flag',label:v(origin).short+' EV',tier:i+1,length:v(origin).route.length,route:v(origin).route,meta:'Battery attack',target:'Set a time',medals:[Infinity,target*1.22,target],copy:'Boost on straights. Brake to recover charge before the next turn.'}
  })})
 }
 const medal=(e,n)=>!e.medals||!Number.isFinite(n)?0:e.medals.filter(t=>e.high?n>=t:n<=t).length;
 const rank=(save,e)=>Math.max(save.legacyTrials?.[e.key]?.medal||0,medal(e,save.records[e.key]?.value));
 function progress(save,venues){
  const awards=[],liveries=save.liveries??=[],add=id=>{if(!save.owned.includes(id)){save.owned.push(id);awards.push(id)}};
  let cleared=0;
  for(const s of sites){
   if(!save.owned.includes(s.car))continue;
   const best=Math.min(...venues.find(v=>v.id===s.id).events.map(e=>rank(save,e)));
   if(best)cleared++;
   if(best>=2)add(s.prize);
   if(best===3&&!liveries.includes(s.car))liveries.push(s.car)
  }
  if(cleared===sites.length)add(41);
  return {cleared,awards}
 }
 return {cars,sites,add,medal,rank,progress}
})();
if(typeof module!=='undefined')module.exports=Underground;
