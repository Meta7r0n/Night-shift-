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
 function layout(pattern,apex=[]){
  const gates=[];
  for(let s=12;s<finish-4;s+=4){
   const u=local(s),i=pattern.findIndex(p=>p[0]>=u)||1;
   const a=pattern[i-1],b=pattern[i],t=.5-.5*cos(PI*(u-a[0])/(b[0]-a[0]));
   const center=mix(a[1],b[1],t)*(level(s)%2?-1:1),width=mix(a[2],b[2],t);
   gates.push({s,center,width,bonus:apex.includes(u),left:center-width,right:center+width})
  }
  return gates
 }
 const events=[
  {id:'sprint',label:'Sprint',icon:'flag',length:2580,meta:'2.58 km  ·  4 drivers',copy:'Beat three rivals to the harbor. Drift through bends to refill nitrous.',target:'Finish first'},
  {id:'drag',label:'Drag',icon:'drag',length:402.336,meta:'¼ mile  ·  Duel',copy:'Hold the gas from the countdown. Shift in the green to beat your rival.',target:'Win the duel'},
  {id:'drift',label:'Drift',icon:'drift',length:2580,meta:'2.58 km  ·  Solo',copy:'Steer and hold Drift. Straighten out to bank points before you hit a wall.',target:'Bank 3,000 pts',goal:3000}
 ];
 const venues=[
  {id:'bay',name:'Bayside Express',short:'Bayside',area:'Harbor route',route:bay,events},
  {id:'mid',name:'Midtown Run',short:'Midtown',area:'Central district',route:mid,events:[
   {...events[0],length:3180,meta:'3.18 km  ·  4 drivers',copy:'Cut through the neon district and beat three rivals under the elevated line.'},
   {...events[1],length:strip.length,route:strip,meta:'½ mile  ·  Duel',copy:'Launch down Central Avenue. Shift in the green and hold top gear to the line.'},
   {...events[2],length:3180,meta:'3.18 km  ·  Solo',goal:4500,target:'Bank 4,500 pts',copy:'Link the station bends and bank your points before the next intersection.'}
  ]},
  {id:'pier',name:'Pier 9 Garage',short:'Pier 9',area:'Underground drift',route:structure,events:[
   {id:'flow',label:'Deck Flow',goal:2400,meta:'Drift  ·  1.22 km',copy:'Sweep from the roof to P1. Stay between the cones to keep your combo.'},
   {id:'switch',label:'Switchback',goal:3200,meta:'Drift  ·  1.22 km',copy:'Flick across the slalom and release Drift to bank.'},
   {id:'needle',label:'Needle Eye',goal:4200,meta:'Hard  ·  1.22 km',apex:[72,140,180,240],copy:'Late apexes and tight exits. Drift through blue gates for +100.'},
   {id:'razor',label:'Razor Line',goal:5200,meta:'Expert  ·  1.22 km',apex:[48,104,156,212,296],copy:'Snap through the slalom. Drift through blue gates for +100.'}
  ].map(e=>({...e,mode:'drift',icon:'drift',length:finish,gates:layout(patterns[e.id],e.apex),target:'Bank '+e.goal.toLocaleString('en-US')+' pts'}))},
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
  ]}
 ];
 for(const venue of venues)for(const e of venue.events){
  e.key=(venue.id==='bay'?'':venue.id+'/')+e.id;e.mode=e.mode||e.id;e.route=e.route||venue.route
 }
 return {venues,bay,events,layout,structure}
})();
if(typeof module!=='undefined')module.exports=Routes;
