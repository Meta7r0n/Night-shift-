'use strict';
const assert=require('node:assert/strict'),NS=require('../src/engine.js');
const desert=NS.venues.find(v=>v.id==='desert'),trophy=NS.venues.find(v=>v.id==='trophy');
const truck=NS.models[desert.rewardCar];
assert.ok(trophy.secret&&truck.secret&&truck.file==='brat'&&trophy.car===truck.id);
assert.equal(truck.gears,6);
const dt=1/120;
function approach(id,mode,turn,venue=desert){
 const r=new NS.Race(id,mode,venue.id);
 assert.ok(!r.ai.some(a=>NS.models[a.id].secret));
 for(let i=0;i<120*75&&!r.spur&&!r.done&&r.s<venue.turnout.end+10;i++){
  const guide=r.route.curve(r.s+11)*r.v*r.v*.32-r.x*1.6-r.vx*.19;
  const exit=turn&&r.s>=venue.turnout.start-14;
  if(r.drag&&r.rpm>.87)r.shift();
  r.tick(dt,{gas:true,left:!exit&&guide<-.5,right:exit||guide>.5})
 }
 return r
}
for(const m of NS.models)for(const mode of ['drift','sprint']){
 const pass=approach(m.id,mode,false);
 assert.ok(!pass.spur&&pass.s>=1300);
 const r=approach(m.id,mode,true);
 assert.ok(r.spur&&!r.parked);
 assert.ok(!NS.discover(NS.blank(),r));
 assert.equal(r.ai.length,0)
}
assert.ok(!approach(2,'drag',true).spur);
for(const order of [['desert','woods'],['woods','desert']]){
 let save={...NS.blank(),keys:3,records:{drag:{value:14.4,car:2}}};
 for(const id of order){
  const v=NS.venues.find(v=>v.id===id);
  assert.ok(!NS.unlock(save,v.rewardCar));
  const r=approach(save.active,'sprint',true,v);
  for(let i=0;i<120*16&&!r.parked;i++)r.tick(dt,r.yard?{gas:true,left:r.yard.a>r.yard.goals[0].x*.032+.01,right:r.yard.a<r.yard.goals[0].x*.032-.01}:{});
  assert.ok(r.parked&&!r.done);
  assert.ok(NS.discover(save,r));assert.ok(!NS.discover(save,r));
  save=JSON.parse(JSON.stringify(save));
  assert.equal(save.active,v.rewardCar);assert.equal(save.venue,v.trials);
  assert.equal(save.keys,3);assert.equal(save.records.drag.value,14.4)
 }
 assert.deepEqual(save.owned.sort(),[2,23,24])
}
console.log('Passed all highway approaches, bypasses and both save orders.');
