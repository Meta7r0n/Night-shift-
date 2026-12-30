'use strict';
// The camera moves independently of the race clock, grid and standings.
const Flyover=(()=>{
 const duration=r=>r.venue.secret?9.6:7.5;
 const unit=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x);
 function eligible(r,retry,still){
  return !r.demo&&!retry&&!still
 }
 const pierNotes={
  flow:['Deck transfer','Stay between the cones'],
  switch:['Slalom','Release drift to bank'],
  needle:['Late apex','Slide through blue gates'],
  razor:['Quick changes','Blue gates add 100 points'],
  roof:['Roof hairpin','Each cone costs a second'],
  pulse:['Clock gates','Cyan gates add four seconds'],
  rise:['Uphill ramp','Climb from P1 to the roof'],
  duel:['Passing lane','Overtake on the straights']
 };
 const streets={
  summit:[1580,'Akane Bridge','Brake before the downhill turns'],
  fuji:[690,'Mountain bends','Brake early and use a late apex'],
  shore:[1480,'Breakwater','Save speed for the bridge'],
  woods:[1540,'Forest crossing','Watch the bends under the canopy'],
  desert:[1850,'Midnight run','Look past the headlights'],
  denver:[135,'Snow line','Start sliding before the turn']
 };
 function sweep(s,u,span=65,high=false){
  const p=ease(u);
  return {s:s+span*u,up:high?5-3.6*p:.6-.9*p,side:(high?-1:1)*(1.6-3*p),drop:high?.08-.055*p:0,back:0}
 }
 function street(r,index,u){
  const [station,title,hint]=streets[r.region];
  if(index===0)return {camera:sweep(r.drag?46:r.event.loop?54:r.target*.09,u,79,true)};
  if(r.drag)return {camera:sweep(r.target-116,u,94),label:'Finish line',detail:'Shift in the green to win the duel'};
  if(r.event.loop)return {camera:sweep(r.region==='denver'?143:r.route.lap*.32,u),label:r.event.label,detail:r.event.copy};
  return {camera:sweep(station,u),label:title,detail:r.solo?'Link drifts. Straighten out to bank.':hint}
 }
 function target(e){
  const [bronze,,gold]=e.medals,sec=n=>Number(n.toFixed(2))+' s';
  if(e.mode==='stop')return 'Gold · Stop within '+Number(gold.toFixed(2))+' m of center';
  if(e.mode==='tide')return 'Gold · Total timing error ≤ '+sec(gold);
  if(e.mode==='frost')return 'Bronze · '+bronze+' gates     Gold · '+gold+' gates';
  if(e.mode==='pursuit')return 'Bronze · '+bronze+' pts     Gold · '+gold+' pts';
  return (Number.isFinite(bronze)?'Bronze · '+sec(bronze):'Finish for bronze')+'     Gold · '+sec(gold)
 }
 function trial(r,index,u){
  const e=r.event,m=r.mode,checks=r.checks,first=index===0;
  if(index===2)return {label:e.label,detail:target(e)};
  let camera,focus,tip,objective;
  if(r.yard){
   const gym=m==='gym',y=r.yard;
   camera=sweep(0,u,0);
   camera.lot={overview:first,p:ease(u)};
   objective=gym?'Take '+y.goals.length+' gates in order':'Collect '+y.goals.length+' pink drops in any order';
   focus=gym?'Stop bay':'Depot';
   tip=gym?'Stop inside the bay. Each cone adds 2 s.':'Return here after the last delivery.'
  }else if(m==='stop'){
   camera=first?sweep(e.gate-64,u,51,true):sweep(r.target-e.box-41,u,38);
   objective='Shift up. Cross the beam at '+e.goal+' km/h or faster.';
   focus=e.box+' m stop box';tip='Brake after the beam. Stop on the white stripe.'
  }else if(m==='pursuit'){
   camera=sweep(first?35:r.target*.45,u,first?68:46,first);
   camera.lead=first?22-10*u:12;
   objective='Stay 6–'+e.goal+' m behind the lead car.';
   focus='Match the line';tip='Gap 60 pts · Line 40 pts · Contact −5';
  }else if(m==='era'){
   camera=first?sweep(70,u,94,true):sweep(r.target-119,u,95);
   objective=e.label+' · Boost down the straights';
   focus='Time attack';tip='Brake to recharge. Set the fastest time.'
  }else if(r.rally){
   const jump=r.route.jumps[0];
   camera=first?sweep(r.route.lap*.38,u,59,true):sweep(Math.max(1,jump-45),u,Math.min(40,jump-5));
   objective=e.meta+' · Shift for the turns';
   focus=r.trophy?'Jump line':'Forest jumps';tip='Line up straight before takeoff. Land on the track.'
  }else{
   const i=first?0:1,g=checks[i];
   camera=sweep(g.s-54,u,47,first);
   if(m==='hill'){
    objective='Beat all four split deadlines. Downshift for climbs.';
    focus='Split '+(i+1);tip='Beat each deadline. Walls add 2.5 s.'
   }else if(m==='tide'){
    objective='Match four gate times. Sand slows you down.';
    focus='Time gate '+(i+1);tip='Cross on schedule. Early and late both count.'
   }else{
    objective='Drift through '+checks.length+' blue gates in the turn direction.';
    focus=g.side>0?'Drift right':'Drift left';tip='Hold the slide between the blue posts.'
   }
  }
  return {camera,label:first?r.venue.name:focus,detail:first?objective:tip}
 }
 function shot(r,t){
  const phase=t*3/duration(r),index=Math.min(2,Math.floor(phase)),u=unit(phase-index),p=ease(u);
  let camera=index===0?
   {s:(r.drag?93:343)+110*u,up:9-6*p,side:-3.2+4*p,drop:.13-.08*p,back:0}:
   index===1?
   {s:(r.drag?302:1220)+86*u,up:.45-.85*p,side:2.4-3.6*p,drop:0,back:0}:
   {s:0,up:3.5*(1-p),side:2*(1-p),drop:.06*(1-p),back:9*(1-p)};
  let note;
  if(r.venue.id==='mid'){
   note=r.drag?['Central Avenue','Shift in the green']:r.event.loop?['Station Loop','Hold the inside line']:r.solo?['Night market','Link the station bends']:['Station East','Set up for the right turn'];
   const start=r.drag?690:r.solo?1214:340;
   if(index===0)camera={s:60+105*u,up:6-4*p,side:3.6-5*p,drop:.095-.05*p,back:0};
   if(index===1)camera={s:start+93*u,up:.7-1.1*p,side:-2+3.5*p,drop:.01,back:0}
  }
  if(r.garage){
   note=pierNotes[r.event.id];
   // Stay below the concrete deck on the reverse ascent and indoor shots.
   const up=r.route.up;
   if(index===0)camera={s:(up?70:14)+43*u,up:(up?.8:4.5)*(1-p),side:1.6-2.8*p,drop:.06*(1-p),back:0};
   if(index===1){
    const start={flow:239,switch:434,needle:365,razor:456,roof:168,pulse:336,rise:180,duel:423}[r.event.id];
    camera={s:start+44*u,up:.35-.85*p,side:-1.25+2.5*p,drop:0,back:0}
   }
   if(index===2&&up)camera.up=.75*(1-p)
  }
  const label=index===0?r.venue.name:index===1?(note?.[0]??(r.drag?'Finish line':'Tunnel entry')):r.event.label;
  const detail=index===0?r.event.label+'  /  '+r.event.meta:index===1?
   note?.[1]??(r.drag?'Shift in the green':r.event.loop?'Watch the lap line':r.event.id==='drift'?'Straighten out to bank points':'Brake for the left bend'):r.event.target;
  const override=r.venue.secret?trial(r,index,u):streets[r.region]&&index<2?street(r,index,u):{};
  return {index,camera,label,detail,...override,fade:unit(Math.min(u*8,(1-u)*9)),shade:Math.max(0,1-u*9,index===2?0:1-(1-u)*10)}
 }
 return {duration,eligible,shot}
})();
if(typeof module!=='undefined')module.exports=Flyover;
