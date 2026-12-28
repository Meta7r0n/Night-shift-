'use strict';
// Track space is measured along the centre line, in metres. Right is positive.
const Routes=(()=>{
 const {sin,cos,PI}=Math, clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
 const bayBends=[[434,639,.76],[690,943,-1.14],[1010,1150,.56],[1170,1350,.76],[1420,1620,-.84],[1705,1850,-.53],[1880,2030,.59],[2090,2240,-.68],[2245,2400,.7]];
 const midBends=[[152,325,-.86],[364,580,1.31],[638,774,-.61],[835,957,.54],[1050,1260,-1.33],[1300,1440,.73],[1510,1710,.92],[1760,1930,-1.04],[1970,2116,.65],[2140,2260,-.64],[2300,2490,-.82],[2540,2740,1.17],[2810,2940,.53],[2950,3060,-.52]];
 function road(length,bends,height){
  function heading(s){
   let angle=0;
   for(const [a,b,t] of bends){
    if(s<=a)break;
    if(s>=b)angle+=t;
    else {angle+=t*(.5-.5*cos((s-a)/(b-a)*PI));break}
   }
   return angle
  }
  function curve(s){
   for(const [a,b,t] of bends){
    if(s<a)return 0;
    if(s<b)return .5*PI*t/(b-a)*sin((s-a)*PI/(b-a))
   }return 0
  }
  const samples=[];let x=0,z=-80;
  for(let s=-80;s<length+740;s+=2){
   const a=heading(s);samples.push({x,z,y:height(s),a,cos:cos(a),sin:sin(a)});
   x+=2*sin(heading(s+1));z+=2*cos(heading(s+1))
  }
  function at(s){
   let t=Math.min(samples.length-1.01,Math.max(0,(s+80)*.5)),i=t|0,p=samples[i],n=samples[i+1];t-=i;
   return {x:mix(p.x,n.x,t),z:mix(p.z,n.z,t),y:mix(p.y,n.y,t),a:mix(p.a,n.a,t),cos:mix(p.cos,n.cos,t),sin:mix(p.sin,n.sin,t)}
  }
  return {at,curve,heading,height,length}
 }
 const bay=road(2580,bayBends,s=>2.6*sin(s*.0065)+1.55*sin(s*.014-1.8)+.65*sin(s*.022));
 const mid=road(3180,midBends,s=>1.6*sin(s*.008)+.94*sin(s*.017)-2.6*sin(s*.004));
 const strip=road(804.672,[],s=>.24*sin(s*.012));
 // The upper pass winds down to the city. Its straight viaduct has its own profile.
 const summitBends=[
  [132,296,.91],[332,512,-1.56],[550,680,.81],[702,834,-.86],
  [886,1082,1.77],[1138,1290,-1.18],[1320,1460,-.79],[1504,1652,1.36],
  [1912,2052,.87],[2088,2270,-1.82],[2312,2432,.7],[2460,2588,.88],
  [2620,2808,-1.78],[2840,2960,.73],[2988,3112,-.85],[3152,3336,1.68],[3384,3516,-.83]
 ];
 const summit=road(3640,summitBends,s=>-.04*s+2.05*sin(s*PI/260)+.54*sin(s*PI/130));
 const viaduct=road(1000,[],s=>.95*sin(s*PI/500));
 // Fuji Skyline runs above the lake. Alternating hairpins turn the road
 // back along the mountainside, with rock and valley exchanging sides.
 const fujiBends=[
  [132,252,.78],[278,416,-1.09],[464,612,2.58],[680,808,-.94],
  [842,962,.77],[1016,1156,-2.64],[1196,1328,.88],[1356,1472,-.72],
  [1544,1676,2.54],[1712,1836,-1.13],[1864,1984,1.04],[2056,2192,-2.62],
  [2260,2384,.93],[2412,2544,-.87],[2576,2696,.73],[2752,2892,2.49],
  [2952,3088,-1.05],[3120,3232,.64],[3288,3420,-2.69],[3480,3608,1.07],
  [3640,3776,-.98],[3816,3976,.81]
 ];
 const fuji=road(4160,fujiBends,s=>1520-.068*s+2.38*sin(s*PI/260)+.85*sin(s*PI/130));
 fuji.hairpins=fujiBends.filter(b=>Math.abs(b[2])>2);
 const crest=road(600,[],s=>1520-.005*s+.38*sin(s*PI/300));
 // The coast hugs the Pacific on the right. Long arcs bracket two
 // switchbacks at the cove. The raised causeway is straight at its crest.
 const coastBends=[
  [72,269,-.57],[330,534,.94],[566,729,-.79],[781,908,.64],
  [960,1100,-.76],[1182,1380,1.1],[1408,1575,-.79],
  [1964,2168,.91],[2196,2356,-1.15],[2380,2518,.96],[2550,2698,-.86],
  [2724,2892,.91],[2948,3172,-1.35],[3220,3414,1.01],[3456,3594,-.57],[3616,3740,.37]
 ];
 const rise=(s,a,b)=>.5-.5*cos(PI*clamp((s-a)/(b-a)));
 const coast=road(3840,coastBends,s=>2.1+.53*sin(s*.009)+.32*cos(s*.017)+
  5.7*(rise(s,1480,1710)-rise(s,1860,2090))+3.5*(rise(s,2860,3070)-rise(s,3140,3380)));
 const promenade=road(720,[],s=>2.1+.35*cos(s*.009));
 const districts=[[0,'Sunset Strand'],[760,'Lantern Pier'],[1560,'Breakwater'],[2010,'Coral Cove'],[2920,'Beacon Point'],[3390,'Ocean Park']];
 const district=s=>districts.reduce((name,[at,next])=>s>=at?next:name,districts[0][1]);
 // A single stadium plan stacked four times. Each transfer descends 4.8 m.
 const lap=320,rad=64/PI,depth=4.8,finish=3*lap+264;
 const local=s=>((s%lap)+lap)%lap;
 function level(s){return 4-Math.min(3,Math.max(0,Math.floor(s/lap)))}
 function ramp(s){return s>=272&&s<960&&local(s)>=272}
 function height(s){
  if(s<=0)return 0;
  const t=ramp(s)?(local(s)-272)/48:0;
  return -(4-level(s)+t*t*(3-2*t))*depth
 }
 function heading(s){
  const u=local(s);
  return Math.floor(s/lap)*2*PI+PI*(clamp((u-48)/64)+clamp((u-208)/64))
 }
 function curve(s){const u=local(s);return u>=48&&u<112||u>=208&&u<272?1/rad:0}
 function at(s){
  const a=heading(s),u=local(s),c=cos(a),d=sin(a);
  let x,z;
  if(u<48||u>=272){x=0;z=u<48?u:u-lap}
  else if(u<112){x=rad*(1-c);z=48+rad*d}
  else if(u<208){x=rad*2;z=160-u}
  else{x=rad*(1-c);z=-48+rad*d}
  return {x,z,y:height(s),cos:c,sin:d,a}
 }
 const structure={at,heading,curve,height,level,ramp,lap,length:finish,local};
 // Editable gate stations, lane offset and half width. The deck is invariant.
 const patterns={
  flow:[[0,0,5.5],[40,0,5.3],[72,1.6,5.4],[104,-.3,5.4],[132,-2.7,4.8],[172,2.7,4.7],[204,-1,5.1],[236,1.5,5.5],[264,-.5,5.4],[284,0,4.5],[320,0,5.5]],
  // Offset pinches at turn exits, with room for a long, late apex.
  needle:[[0,0,4],[40,2.9,3.95],[76,1,4.1],[108,-1.25,3.94],[140,-3.7,3.45],
   [180,3.45,3.55],[208,1.5,3.9],[240,-.82,4],[268,-1.12,3.95],[296,1.9,3.6],[320,0,4]],
  // Faster transitions through the straights, with a final change on each ramp.
  razor:[[0,0,3.8],[22,-3.4,3.55],[48,2.25,3.74],[76,.7,4.08],[104,-1.25,3.85],
   [130,3.1,3.45],[156,-3.25,3.4],[184,3.1,3.45],[212,-2.4,3.65],[244,1.12,4.06],
   [270,-1.28,3.94],[296,2.6,3.45],[320,0,3.8]],
  switch:[[0,0,4.4],[24,-3.5,4.25],[52,2.3,4.5],[88,-1.3,4.9],[116,2.6,4.7],[144,-3.6,4.2],[176,3.6,4.2],[204,-2.7,4.5],[236,1.4,4.9],[272,-1.7,4.5],[296,1.4,4.3],[320,0,4.4]]
 };
 function layout(pattern,apex=[],route=structure){
  const gates=[];
  for(let s=12;s<route.length-4;s+=4){
   const u=local(s),i=pattern.findIndex(p=>p[0]>=u)||1;
   const a=pattern[i-1],b=pattern[i],t=.5-.5*cos(PI*(u-a[0])/(b[0]-a[0]));
   const center=mix(a[1],b[1],t)*(route.level(s)%2?-1:1),width=mix(a[2],b[2],t);
   gates.push({s,center,width,bonus:apex.includes(u),left:center-width,right:center+width})
  }
  return gates
 }
 // Keep the existing footprint. The reverse run begins on the P1 straight.
 const roof={...structure,length:lap*3,level:()=>4,ramp:()=>false,height:()=>0,
  at:s=>({...at(s),y:0}),roof:true};
 const start=1168;
 const ascent={local,lap,up:true,length:start,level:s=>level(start-s)-(ramp(start-s)?1:0),height:s=>height(start-s),
  ramp:s=>ramp(start-s),curve:s=>-curve(start-s),heading:s=>heading(start-s)+PI,
  at(s){const p=at(start-s);return {...p,a:p.a+PI,sin:-p.sin,cos:-p.cos}}};
 const afterHours=[
  {id:'roof',mode:'circuit',icon:'flag',label:'Roof Circuit',route:roof,laps:3,limit:60,
   meta:'3 laps · 960 m',target:'Beat 1:00',copy:'Race three laps on the roof. Each cone penalty adds one second.',
   line:[[0,0,5],[48,2,4.4],[96,1,4.6],[136,-3,4],[170,3,4],[208,-1,4.5],[248,2,4.5],[288,-2,4.2],[320,0,5]]},
  {id:'pulse',mode:'relay',icon:'flag',label:'Neon Relay',route:structure,budget:30,extension:4,
   meta:'Countdown · 1.22 km',target:'Reach P1 in time',copy:'Start with 30 seconds. Pass cleanly through cyan gates for four extra seconds each.',
   line:[[0,0,5],[40,-2.8,4],[80,1.8,5],[120,2.9,4],[152,-2,4.2],[200,2.7,4],[240,-1.4,5],[280,-3,4],[320,0,5]]},
  {id:'rise',mode:'drift',icon:'drift',label:'Backspin',route:ascent,goal:4000,apex:[40,112,168,216],
   meta:'Uphill drift · 1.17 km',target:'Bank 4,000 pts',copy:'Climb from P1 to the roof. Slide through blue gates for 100 bonus points.',
   line:[[0,0,5],[40,-1.8,4.4],[80,2.8,4.4],[112,-2.6,4],[168,-1,4.5],[216,2,4],[256,-2,4.2],[296,2,4.5],[320,0,5]]},
  {id:'duel',mode:'duel',icon:'drag',label:'Last Ferry',route:structure,
   meta:'Head-to-head · 1.22 km',target:'Finish first',copy:'Your rival starts 10 m ahead. Pass on the straights and hold the lead to P1.',
   line:[[0,0,6.5],[48,-.8,6.5],[88,1.3,6.3],[132,0,6.8],[196,-1,6.4],[240,1.2,6.4],[280,0,6],[320,0,6.5]]}
 ].map(({line,...e})=>{
  const gates=layout(line,e.apex,e.route);
  if(e.mode==='relay')for(const gate of gates)gate.clock=gate.s%80===40;
  return {...e,gates,clocks:gates.filter(g=>g.clock).length,afterHours:true,length:e.route.length}
 });
 const events=[
  {id:'sprint',label:'Sprint',icon:'flag',length:2580,meta:'2.58 km  ·  4 drivers',copy:'Beat three rivals to the harbor. Drift through bends to refill nitrous.',target:'Finish first'},
  {id:'drag',label:'Drag',icon:'drag',length:402.336,meta:'¼ mile  ·  Duel',copy:'Hold the gas from the countdown. Shift in the green to beat your rival.',target:'Win the duel'},
  {id:'drift',label:'Drift',icon:'drift',length:2580,meta:'2.58 km  ·  Solo',copy:'Steer and hold Drift. Straighten out to bank points before you hit a wall.',target:'Bank 3,000 pts',goal:3000}
 ];
 // The overgrown logging turnout is shared by the two open-road events.
 const forest=road(3280,[
  [94,224,.68],[250,396,-.85],[608,756,.98],[788,948,-1.36],
  [1008,1140,.74],[1152,1276,-.82],[1324,1472,1.67],[1512,1628,-.88],
  [1860,2004,-1.12],[2032,2176,1.02],[2208,2364,-1.63],[2400,2544,1.31],
  [2580,2712,-.72],[2744,2860,.91],[2884,3016,-1.05],[3040,3168,.65]
 ],s=>3.3*sin(s*.006)+.72*sin(s*.022)+4*rise(s,1280,1596)-5*rise(s,1820,2210));
 // The rail, gravel and physics all use these same stations.
 const turnout={start:402,end:604,threshold:6.56,markers:[420,496,570],
  open(s){return s>=this.start&&s<this.end}
 };
 const spur=road(144,[[6,52,.67],[60,102,-.49]],s=>.29*sin(s*.046));
 const park=road(640,[],s=>.26*sin(s*.016));
 const districtAt=s=>s<410?'Prairie Creek':s<956?'Old Mill':s<1600?'Cathedral Grove':s<1850?'Elk River':s<2590?'Fern Canyon':'North Ridge';
 // Repeat a half course after a 180 degree rotation. Opposite displacements
 // cancel exactly and the seam is on a straight, even under the chase camera.
 function circuit(id,label,laps,half,halfBends,jumps,copy,tier){
  const lap=half*2,total=lap*laps;
  const turns=halfBends.map(([a,b,t])=>[a,b,t*PI]);
  const bends=turns.concat(turns.map(([a,b,t])=>[a+half,b+half,t]));
  const local=s=>(s%lap+lap)%lap;
  const bumps=s=>.052*sin(2*PI*s*39/lap)+.024*sin(2*PI*s*77/lap);
  const loop=road(lap,bends,s=>{
   const u=local(s);
   let y=(1.15+tier*.4)*sin(2*PI*u/lap)+.56*sin(6*PI*u/lap);
   for(const j of jumps)y+=1.15*(rise(u,j-18,j+2)-rise(u,j+2,j+18));
   return y
  });
  const heading=s=>loop.heading(local(s))+Math.floor(s/lap)*2*PI;
  const route={length:total,lap,local,heading,bumps,bends,jumps,
   at(s){const p=loop.at(local(s));p.a=heading(s);return p},
   curve:s=>loop.curve(local(s)),height:s=>loop.height(local(s))};
  const calls=bends.map(([a,b,t])=>({at:a,end:b,dir:t>0?'Right':'Left',gear:Math.abs(t)/(b-a)>.024?2:3}));
  for(const j of jumps)calls.push({at:j,end:j+5,dir:'Jump'});
  calls.sort((a,b)=>a.at-b.at);
  return {id,label,mode:'rally',icon:'flag',laps,tier,length:total,route,calls,
   meta:lap+' m × '+laps+' laps',copy,target:['Easy','Sport','Hard','Expert'][tier-1]}
 }
 const trials=[
  circuit('fern','Fern Loop',2,360,[[86,194,.46],[218,324,.54]],[50],
   'Learn the gears on wide bends. Stay straight over the crest.',1),
  circuit('creek','Creek Run',2,440,[[62,138,.41],[174,234,-.19],[282,400,.78]],[258,694],
   'Brake before the creek hairpins. Downshift for the exit.',2),
  circuit('timber','Timberline',3,480,[[90,178,.71],[208,288,-.41],[330,428,.70]],[52,310,526],
   'Link the switchbacks. Land straight and set up for the next turn.',3),
  circuit('crown','Lost Crown',3,560,[[74,158,.79],[182,250,-.42],[282,346,.28],[366,410,-.19],[432,512,.54]],[42,266,602,822],
   'Short braking zones, blind crests and narrow double reversals.',4)
 ];
 // A long straight out of the wash leaves room to spot the old pump signs.
 const mojave=road(4400,[
  [150,326,.65],[374,542,-1.09],[580,792,1.27],[840,986,-.78],
  [1352,1540,-1.15],[1580,1750,.98],[1800,1944,.81],[2010,2170,-1.38],
  [2240,2370,.69],[2418,2588,-.89],[2620,2820,1.24],[2970,3100,-.93],
  [3150,3270,.76],[3310,3470,-1.18],[3520,3680,1.29],[3800,3980,-1.06],[4020,4210,.83]
 ],s=>2.25*sin(s*.007)+.55*sin(.02*s)+8*rise(s,1660,2140)-7*rise(s,2700,3150));
 const pumps={...turnout,start:1040,end:1300,markers:[1048,1152,1256]};
 const stationRoad=road(144,[[6,58,.58],[60,96,-.37]],s=>.24*sin(.046*s));
 const salt=road(900,[],s=>.2*sin(.011*s));
 const desertDistrict=s=>s<560?'Neon Palms':s<1340?'Coyote Wash':s<2120?'Black Mesa':s<2960?'Mirage Inn':s<3700?'Copper Pass':'Salt Flats';
 const trophy=[
  circuit('dust','Dust Bowl',2,512,[[144,288,.49],[324,464,.51]],[90,582],
   'Open the taps on the flats. Line up the truck before each jump.',1),
  circuit('lake','Dry Lake',2,608,[[96,210,.52],[250,346,-.25],[432,566,.73]],[64,390,810],
   'Clear the double ridges and brake for the long turn at the lake bed.',2),
  circuit('wash','Copper Wash',3,672,[[128,234,.67],[282,364,-.38],[408,496,.26],[526,616,.45]],[76,388,734,1058],
   'Slide through the wash. Downshift on landing for the next switchback.',3),
  circuit('spine','Razorback',3,736,[[106,196,.78],[234,304,-.37],[368,442,.35],[480,546,-.35],[584,682,.59]],[66,330,562,804,1066,1298],
   'Six jumps per lap. Set up wide before the blind hairpins.',4)
 ];
 const venues=[
  {id:'bay',name:'Bayside Express',short:'Bayside',area:'Harbor route',route:bay,events},
  {id:'mid',name:'Midtown Run',short:'Midtown',area:'Central district',route:mid,events:[
   {...events[0],length:3180,meta:'3.18 km  ·  4 drivers',copy:'Cut through the neon district and beat three rivals under the elevated line.'},
   {...events[1],length:strip.length,route:strip,meta:'½ mile  ·  Duel',copy:'Launch down Central Avenue. Shift in the green and hold top gear to the line.'},
   {...events[2],length:3180,meta:'3.18 km  ·  Solo',goal:4500,target:'Bank 4,500 pts',copy:'Link the station bends and bank your points before the next intersection.'}
  ]},
  {id:'pier',name:'Pier 9 Garage',short:'Pier 9',area:'Multi-level garage',route:structure,events:[
   {id:'flow',label:'Deck Flow',goal:2400,meta:'Drift  ·  1.22 km',copy:'Sweep from the roof to P1. Stay between the cones to keep your combo.'},
   {id:'switch',label:'Switchback',goal:3200,meta:'Drift  ·  1.22 km',copy:'Flick across the slalom and release Drift to bank.'},
   {id:'needle',label:'Needle Eye',goal:4200,meta:'Hard  ·  1.22 km',apex:[72,140,180,240],copy:'Late apexes and tight exits. Drift through blue gates for +100.'},
   {id:'razor',label:'Razor Line',goal:5200,meta:'Expert  ·  1.22 km',apex:[48,104,156,212,296],copy:'Snap through the slalom. Drift through blue gates for +100.'}
  ].map(e=>({...e,mode:'drift',icon:'drift',length:finish,gates:layout(patterns[e.id],e.apex),target:'Bank '+e.goal.toLocaleString('en-US')+' pts'})).concat(afterHours)},
  {id:'summit',name:'Summit Pass',short:'Summit',area:'Western mountains',route:summit,events:[
   {...events[0],length:summit.length,meta:'3.64 km  ·  4 drivers',copy:'Drop 146 m through the cedars. Save your nitrous for the red bridge.'},
   {...events[1],length:viaduct.length,route:viaduct,meta:'1 km  ·  Duel',copy:'Race across Ridge Viaduct. Hit the green zone and run flat out to the line.'},
   {...events[2],length:summit.length,meta:'3.64 km  ·  Solo',goal:6000,target:'Bank 6,000 pts',copy:'Link 17 bends on the descent. Bank before the tight turns below the bridge.'}
  ]},
  {id:'fuji',name:'Fuji Skyline',short:'Fuji',area:'Highlands  /  1,520 m',route:fuji,events:[
   {...events[0],length:fuji.length,meta:'4.16 km  ·  Duel',copy:'Chase one rival down six hairpins. Brake on the red bands and boost on exit.'},
   {...events[1],length:crest.length,route:crest,meta:'600 m  ·  Duel',copy:'Launch along the exposed ridge. Shift in the green before the lookout.'},
   {...events[2],length:fuji.length,meta:'4.16 km  ·  Solo',goal:8500,target:'Bank 8,500 pts',copy:'Link the cliffside bends. Release Drift to bank before the guardrail.'}
  ]},
  {id:'shore',name:'Shonan Coast',short:'Coast',area:'Pacific shore  /  Sunset',route:coast,district,events:[
   {...events[0],length:coast.length,meta:'3.84 km  ·  4 drivers',copy:'Pass the pier and save a shot of nitrous for the breakwater bridge.'},
   {...events[1],length:promenade.length,route:promenade,meta:'720 m  ·  Duel',copy:'Launch beside the boardwalk. Shift in the green and beat your rival to the pier.'},
   {...events[2],length:coast.length,meta:'3.84 km  ·  Solo',goal:5200,target:'Bank 5,200 pts',copy:'Link the S-bends at Coral Cove. Straighten out to bank before Beacon Point.'}
  ]},
  {id:'woods',name:'Coastal Redwoods',short:'Redwoods',area:'Old-growth highway',route:forest,district:districtAt,rewardCar:23,trials:'rally',turnout,spur,events:[
   {...events[0],length:forest.length,meta:'3.28 km  ·  4 drivers',copy:'Race the river road under the giants. Look for blue markers near Old Mill.'},
   {...events[1],length:park.length,route:park,meta:'640 m  ·  Duel',copy:'Launch on the logging straight. Time each shift through the shafts of sunlight.'},
   {...events[2],length:forest.length,meta:'3.28 km  ·  Solo',goal:5600,target:'Bank 5,600 pts',copy:'Link the bends through Fern Canyon. Watch the brush on the right at Old Mill.'}
  ]},
  {id:'rally',name:'Redwoods Rally',short:'Rally',area:'Dirt time trials',secret:true,car:23,origin:'woods',events:trials},
  {id:'desert',name:'Mojave Midnight',short:'Desert',area:'Desert highway',route:mojave,district:desertDistrict,rewardCar:24,trials:'trophy',turnout:pumps,spur:stationRoad,events:[
   {...events[0],length:mojave.length,meta:'4.40 km  ·  4 drivers',copy:'Race past the neon inns to the salt flats. Watch for old fuel signs at Coyote Wash.'},
   {...events[1],length:salt.length,route:salt,meta:'900 m  ·  Duel',copy:'Run the salt flat straight under the moon. Shift in the green to pull ahead.'},
   {...events[2],length:mojave.length,meta:'4.40 km  ·  Solo',goal:6200,target:'Bank 6,200 pts',copy:'Link the Copper Pass bends. Those tire tracks on the right lead somewhere.'}
  ]},
  {id:'trophy',name:'Desert Trophy',short:'Trophy',area:'Truck time trials',secret:true,car:24,origin:'desert',events:trophy}
 ];
 (typeof module!=="undefined"?require("./underground.js"):Underground).add(venues,road,turnout);
 // Bend angles are in degrees. The second half rotates the road 180°
 // so the displacement cancels and the last straight meets the first.
 // Lengths align with the scenery and road sampling grids.
 const courses={
  bay:['Harbor Ring',800,3,[[128,342,94],[390,502,-25],[536,742,111]],'Carry speed over the bridge and brake for the dockside sweeper.'],
  mid:['Station Loop',720,2,[[86,244,-82],[286,400,35],[424,532,-55],[552,690,-78]],'Thread the elevated line and power out of the station bends.'],
  summit:['Cedar Run',880,19,[[80,254,82],[266,440,-61],[462,628,105],[660,830,54]],'Climb through the cedars and brake before the descent.'],
  fuji:['Crater Rim',960,26,[[100,344,-153],[386,552,80],[602,836,-107]],'Brake early for the ridge hairpins. Beat one rival to the line.'],
  shore:['Breakwater',896,5,[[150,334,76],[364,466,-31],[502,634,46],[650,816,89]],'Link the seaside esses and save boost for the waterfront.'],
  woods:['Grove Loop',816,7,[[78,222,-61],[236,372,52],[396,580,-105],[596,750,-66]],'Set up wide for the tightening turns under the canopy.'],
  desert:['Mirage Bowl',1056,8,[[214,422,110],[462,652,-55],[710,944,125]],'Use the long moonlit straights to pass before the double apex.'],
  denver:['Ice Crown',640,12,[[74,192,57],[210,308,-38],[332,476,107],[494,602,54]],'Ease off over the ice. Chase the pack on packed snow.']
 };
 for(const v of venues){
  if(!Object.hasOwn(courses,v.id))continue;
  const [label,half,relief,arcs,copy]=courses[v.id];
  const lap=half*2,laps=3,length=lap*laps,local=s=>((s%lap)+lap)%lap;
  const turn=arcs.reduce((n,b)=>n+b[2],0)*PI/180;
  const bends=[0,half].flatMap(offset=>arcs.map(([a,b,d])=>[a+offset,b+offset,d*PI/180]));
  const height=s=>{
   const x=2*PI*s/lap;
   return (v.id==='fuji'?1520:v.id==='denver'?3600:0)+relief*(.8*sin(x)+.2*sin(3*x))
  };
  const path=road(lap,bends,height);
  const heading=s=>path.heading(local(s))+Math.floor(s/lap)*turn*2;
  const route={lap,local,length,height,heading,curve:s=>path.curve(local(s)),
   at(s){const p=path.at(local(s));p.a=heading(s);return p}
  };
  if(v.id==='denver')route.ice=s=>{const d=local(s);return d>=195&&d<258||d>=770&&d<840||d>=1110&&d<1190};
  v.events.push({id:'loop',mode:'sprint',loop:true,laps,route,label,icon:'flag',length,copy,
   meta:'3 laps · '+(length/1000).toFixed(2)+' km',target:'Finish first'})
 }
 for(const venue of venues)for(const e of venue.events){
  e.key=(venue.id==='bay'?'':venue.id+'/')+e.id;e.mode=e.mode||e.id;e.route=e.route||venue.route
 }
 return {venues,bay,events,layout,structure}
})();
if(typeof module!=='undefined')module.exports=Routes;
