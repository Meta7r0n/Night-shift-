'use strict';
// Chapter rewards and purchases live in the same save as records and keys.
// IDs in builds refer to slots in append-only catalogs, never display names.
const Career=(()=>{
 const chapters=[
  ['bay','sprint','Beat the harbor crew','Twin stripes'],
  ['mid','drag','Win the station duel','R33 · Bronze mesh',3],
  ['pier','flow','Bank 2,400 points','Stage 2 parts · 07 roundel'],
  ['summit','drift','Bank 6,000 points','Ice lamps · Midnight pearl'],
  ['fuji','sprint','Outrun the ridge driver','R34 · GT wing',4],
  ['shore','drag','Win on the boardwalk','Stage 3 parts'],
  ['woods','sprint','Lead through the trees','White rally rims'],
  ['desert','drift','Bank 6,200 points','Sunset pearl'],
  ['denver','divide','Bank 6,500 points','R35 · Works livery',5]
 ].map(([venue,run,goal,reward,car],i)=>({venue,run,goal,reward,car,bonus:600+i*100,key:venue==='bay'?run:venue+'/'+run}));
 const stock={id:'stock',name:'Factory',price:0,gate:0};
 const part=(id,name,price,gate=0,rgb,pearl=false)=>({id,name,price,gate,rgb,pearl});
 const catalog={
  paint:[stock,part('red','Signal red',200,0,[220,33,42]),part('white','Glacier',200,0,[227,233,239]),
   part('jade','Deep jade',250,0,[13,147,126]),part('graphite','Graphite',250,0,[55,61,75]),
   part('violet','Midnight pearl',900,4,[85,53,175],true),part('sunset','Sunset pearl',1250,8,[247,94,34],true)],
  decal:[stock,part('stripe','Twin stripes',0,1),part('number','07 roundel',450,3),part('works','Nightshift Works',0,9)],
  rim:[stock,part('black','Black five-spoke',350),part('mesh','Bronze mesh',550,2),part('rally','White rally',0,7)],
  lights:[stock,part('amber','Amber',200),part('ice','Ice',350,4)],
  wing:[stock,part('lip','Boot lip',400),part('gt','GT wing',1100,5)]
 };
 const upgrades={
  engine:['ECU map','Sport cams','Race engine'],
  exhaust:['Single outlet','Dual outlet','Quad outlet'],
  tires:['Street sport','Performance','Competition'],
  brakes:['Sport pads','Slotted discs','Big brake kit'],
  suspension:['Sport springs','Coilovers','Race dampers']
 };
 for(const [slot,names] of Object.entries(upgrades)){
  const factor=slot==='engine'?1.4:slot==='exhaust'?.8:1;
  catalog[slot]=[stock,...names.map((name,i)=>part(i+1,name,Math.round([500,1000,1800][i]*factor),[0,3,6][i]))]
 }
 const effects={
  engine:{speed:.5,accel:.4},exhaust:{accel:.25,speed:.15},tires:{grip:.6,offroad:.45},
  brakes:{braking:.65},suspension:{shocks:.65,stability:.4},wing:{stability:.4}
 };
 const eligible=m=>!!m&&!m.secret&&m.parent===undefined;
 // Story progress follows the first unfinished card. chapter is the high
 // water mark for purchased parts and previously paid chapter rewards.
 function races(i){
  const routes=typeof module==='undefined'?Routes:require('./tracks.js');
  return routes.venues.find(v=>v.id===chapters[i].venue).events
 }
 const metals=['Unranked','Bronze','Silver','Gold'];
 const purses=[0,250,1000,3000];
 function tiers(e){
  if(e.mode==='drift')return [e.goal,Math.ceil(e.goal*1.15),Math.ceil(e.goal*1.3)];
  if(e.id==='roof')return [e.limit,55,50];
  if(e.id==='pulse')return [0,12,22];
  return [0,10,25]
 }
 function grade(r){
  if(!r.won)return 0;
  const e=r.event,t=tiers(e);
  if(e.id==='roof')return r.value<=t[2]?3:r.value<=t[1]?2:1;
  const value=r.solo?r.points:e.id==='pulse'?r.deadline-r.t:r.target-r.ai[0].s;
  return value>=t[2]?3:value>=t[1]?2:1
 }
 function goals(s,i){
  return races(i).map(e=>{
   const done=!!s.wins[e.key],rank=i===2&&done?s.pierMedals?.[e.id]||1:0;
   let label=e.target;
   if(i===2){
    const t=tiers(e),unit=e.id==='pulse'?'s left':e.id==='duel'?'m lead':e.id==='roof'?'s':' pts';
    label=(e.id==='pulse'?'Reach P1 in time':e.target)+' · '+(rank===3?'Gold secured':(rank===2?'Gold ':'Silver ')+t[Math.max(1,rank)]+unit)
   }
   return {id:e.id,label,done,rank}
  })
 }
 function stage(s){
  const i=chapters.findIndex((_,i)=>races(i).some(e=>!s.wins[e.key]));
  return i<0?chapters.length:i
 }
 function completion(s){
  const list=chapters.flatMap((_,i)=>races(i));
  return Math.floor(100*list.filter(e=>s.wins[e.key]).length/list.length)
 }
 function settle(s,legacy=false){
  s.builds??={};s.credits??=1200;s.chapter??=0;
  const cleared=[],cars=[];
  let bonus=0;
  while(s.chapter<chapters.length&&(legacy?s.wins[chapters[s.chapter].key]:s.chapter<stage(s))){
   const ch=chapters[s.chapter++];
   cleared.push(ch);bonus+=ch.bonus;
   if(ch.car!==undefined){
    if(s.owned.includes(ch.car))bonus+=500;
    else {cars.push(ch.car);s.owned.push(ch.car)}
   }
  }
  s.credits+=bonus;
  return {cleared,cars,bonus}
 }
 function pay(s,r,medal,firstWin,firstFinish){
  const result=settle(s);
  const purse=r.venue.secret?200+medal*150:250+(r.won?350:0)+(firstWin?250:0);
  let rank=0,extra=0,kind='';
  if(r.venue.id==='pier'&&r.won){
   rank=grade(r);
   s.pierMedals??={};
   const best=s.pierMedals[r.event.id]||(firstWin?0:1);
   extra=Math.max(0,purses[rank]-purses[best]);
   s.pierMedals[r.event.id]=Math.max(rank,best);
   kind='medal'
  }else if(firstWin&&r.event.loop){extra=750;kind='cup'}
  else if(firstWin&&({bay:'drag',mid:'drift',summit:'sprint',fuji:'drag',shore:'drift',woods:'drag',desert:'drag',denver:'black'})[r.venue.id]===r.event.id){
   extra=350;kind='side'
  }
  const credits=extra+purse+(firstFinish?150:0);
  s.credits+=credits;
  return {...result,extra,rank,kind,earned:credits+result.bonus}
 }
 function status(s,m,slot,i){
  const item=catalog[slot]?.[i];
  if(!eligible(m)||!s.owned.includes(m.id)||!item||!Number.isInteger(i))return null;
  const b=s.builds[m.id],owned=n=>!n||b?.bought.includes(slot+'/'+n);
  const price=owned(i)?0:item.price;
  let reason='';
  if(s.chapter<item.gate)reason='Clear Ch. '+item.gate+' · '+chapters[item.gate-1].venue.toUpperCase();
  else if(upgrades[slot]&&i>1&&!owned(i-1))reason='Buy Stage '+(i-1)+' first';
  else if(price>s.credits)reason='Need '+(price-s.credits).toLocaleString('en-US')+' more CR';
  return {price,reason,installed:(b?.fit[slot]||0)===i}
 }
 function fit(s,m,slot,i){
  const quote=status(s,m,slot,i);
  if(!quote||quote.reason||quote.installed)return false;
  const b=s.builds[m.id]??={bought:[],fit:{}};
  if(i&&!b.bought.includes(slot+'/'+i))b.bought.push(slot+'/'+i);
  b.fit[slot]=i;s.credits-=quote.price;
  return true
 }
 function model(s,m,preview={}){
  if(!s||!eligible(m)||!s.owned.includes(m.id))return m;
  const slots={...s.builds?.[m.id]?.fit,...preview};
  if(!Object.values(slots).some(Boolean))return m;
  const car={...m};
  const paint=catalog.paint[slots.paint||0];
  car.rgb=paint.rgb||m.rgb;
  car.custom={pearl:paint.pearl||false,exhaust:slots.exhaust||0};
  for(const slot of ['rim','lights','wing','decal'])car.custom[slot]=catalog[slot][slots[slot]||0].id;
  for(const [slot,effect] of Object.entries(effects)){
   for(const [k,n] of Object.entries(effect))car[k]=Math.round((car[k]+n*(slots[slot]||0))*100)/100
  }
  car.vmax=m.vmax+3.5*(car.speed-m.speed);
  car.torque=m.torque+.067*(car.accel-m.accel);
  return car
 }
 return {chapters,goals,stage,metals,purses,completion,catalog,effects,upgrades,eligible,settle,pay,status,fit,model}
})();
if(typeof module!=='undefined')module.exports=Career;
