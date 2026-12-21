'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js');
const {Race,impreza,discover,reward}=NS;
const rally=NS.venues.find(v=>v.id==='rally');
const woods=NS.venues.find(v=>v.id==='woods');
const save={...NS.blank(),owned:[2,3],keys:4,records:{drift:{value:6791,car:2}}};
assert.equal(impreza.id,23);
assert.equal(NS.unlock(save,impreza.id),false);
assert.equal(save.keys,4);
assert.ok(rally.secret&&rally.events.length===4);
const dt=1/120;
function approach(mode,steer){
 const r=new Race(2,mode,'woods');
 assert.ok(!r.ai.some(a=>a.id===impreza.id));
 for(let i=0;i<120*60&&!r.spur&&r.s<610;i++){
  const force=r.route.curve(r.s+11)*r.v*r.v*.32-r.x*1.6-r.vx*.19;
  const fork=r.s>=woods.turnout.start-16&&steer;
  r.tick(dt,{gas:true,left:!fork&&force<-.5,right:fork||force>.5})
 }
 return r
}
for(const mode of ['drift','sprint']){
 const pass=approach(mode,false);
 assert.ok(!pass.spur&&pass.s>=610);
 const r=approach(mode,true);
 assert.ok(r.spur&&!r.parked);
 assert.equal(discover(save,r),false);
 assert.ok(!save.owned.includes(impreza.id)||mode==='sprint');
 for(let i=0;i<120*15&&!r.parked;i++)r.tick(dt,r.yard?{gas:true,right:r.yard.a<.212,left:r.yard.a>.236}:{});
 assert.ok(r.parked&&!r.done);
 assert.equal(reward(save,r).key,false);
 assert.equal(discover(save,r),mode==='drift');
 assert.equal(discover(save,r),false)
}
assert.equal(approach('drag',true).spur,undefined);
assert.deepEqual(save.owned,[2,3,23]);
assert.equal(save.active,23);assert.equal(save.venue,'rally');
assert.equal(save.finishes,0);assert.equal(save.keys,4);
assert.equal(save.records.drift.value,6791);
const restored=JSON.parse(JSON.stringify(save));
assert.ok(restored.owned.includes(23));
const gearbox=new Race(23,'fern','rally');
for(let i=0;i<120*6;i++)gearbox.tick(dt,{});
assert.equal(gearbox.v,14);assert.equal(gearbox.gear,1);
gearbox.shift();gearbox.shift();assert.equal(gearbox.gear,2);
for(let i=0;i<120;i++)gearbox.tick(dt,{});
assert.ok(gearbox.v>14);gearbox.shift(-1);assert.equal(gearbox.gear,2);
for(let i=0;i<160;i++)gearbox.tick(dt,{brake:true});
gearbox.shift(-1);assert.equal(gearbox.gear,1);
// Apply the same time trial checks to both independent campaigns.
for(const venue of [rally,NS.venues.find(v=>v.id==='trophy')]){
 const progress=JSON.parse(JSON.stringify(restored));
 function drive(e,manual){
 const r=new Race(venue.car,e.id,venue.id);
 let high=0,drifts=0,lands=0,peak=0,down=0;
 for(let i=0;i<120*400&&!r.done;i++){
  const ahead=r.route.curve(r.s+9),turn=ahead*r.v*r.v;
  const guide=turn*.22-r.x*1.86-r.vx*.69;
  const slide=Math.abs(turn)>12;
  const braking=Math.abs(r.route.curve(r.s+24))>.031&&r.v>23;
  if(manual&&r.shiftLock<=0){
   if(r.lowGear){r.shift(-1);down++}
   else if(!braking&&r.rpm>=.88)r.shift()
  }
  r.tick(dt,{brake:braking&&manual,slide,left:guide<-.48,right:guide>.48});
  lands+=+r.cues.includes('land');r.cues.length=0;
  high=Math.max(high,r.gear);peak=Math.max(peak,r.air);
  if(Math.abs(r.slide)>.35)drifts++;
  assert.ok(Number.isFinite(r.x+r.v+r.air+r.t+r.s)&&r.air>=0&&r.s<=e.length);
  assert.ok(r.lap>=1&&r.lap<=e.laps);
 }
 assert.ok(r.done&&!r.won&&r.ai.length===0);
 assert.equal(r.splits.length,e.laps);
 assert.ok(Math.abs(r.splits.reduce((a,b)=>a+b)-r.t)<1e-7);
 assert.equal(lands,r.jumps);
 if(manual){
  assert.ok(peak>.4&&high>=3&&drifts>0);
  assert.equal(lands,e.route.jumps.length*e.laps);
  console.log(e.label,NS.time(r.t),high+' gears',down+' downshifts',lands+' landings')
 }
 return r
}
let last=0;
for(const e of venue.events){
 const q=e.route;
 assert.ok(e.length>last);last=e.length;
 assert.equal(q.lap*e.laps,e.length);
 for(let s=0;s<q.lap;s++){
  const a=q.at(s),b=q.at(s+1),c=q.at(s+q.lap);
  assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)-1)<.004);
  assert.ok(Math.abs(c.x-a.x)+Math.abs(c.z-a.z)+Math.abs(c.y-a.y)<.001);
  assert.ok(Math.abs(b.a-a.a)<.06)
 }
 const fast=drive(e,true),slow=drive(e,false);
 assert.ok(fast.t<slow.t);
 assert.deepEqual([reward(progress,fast).record,progress.keys],[true,4]);
 assert.deepEqual([reward(progress,slow).record,progress.keys],[false,4]);
 assert.equal(progress.records[e.key].value,fast.t);
 assert.equal(progress.records[e.key].lap,Math.min(...fast.splits,...slow.splits));
 assert.equal(progress.wins[e.key],undefined)
}
assert.equal(progress.keys,4);assert.equal(progress.finishes,8);
}
console.log('Passed secret route, no duplicate or key unlock, manual gearbox, sealed loops, landings, splits and time trials.');
