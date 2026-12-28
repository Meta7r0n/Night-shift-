'use strict';
const assert=require('node:assert/strict'),NS=require('../src/engine.js');
const save=NS.blank();NS.migrate(save);
save.owned.push(4);save.active=4;save.venue='pier';save.builds[4]={fit:{paint:1,engine:1}};
const before=JSON.stringify(save);
const dt=1/120;
for(const id of NS.demoCars)for(const route of NS.demoRoutes){
 const v=NS.venues.find(v=>v.id===route),original=v.turnout;
 const r=NS.testDrive(id,route,save);
 assert.equal(r.model.custom,undefined);
 assert.equal(r.model.id,id);assert.equal(r.ai.length,0);
 assert.equal(r.venue.turnout,null);
 for(let i=0;i<24000&&!r.done;i++){
  const x=r.route.curve(r.s+12)*r.v*r.v*.3-r.x*1.6-r.vx*.2;
  r.tick(dt,{gas:true,left:x<-.25,right:x>.25})
 }
 assert.ok(r.done&&r.peak>30&&!r.spur);
 assert.equal(NS.reward(save,r).record,false);
 assert.equal(NS.discover(save,r),false);
 assert.equal(JSON.stringify(save),before);
 assert.ok(original&&original===v.turnout)
}
assert.throws(()=>NS.testDrive(99,'shore'),RangeError);
assert.throws(()=>NS.testDrive(2,'rally'),RangeError);
const drag=new NS.Race(2,'drag'),auto=new NS.Race(2,'drag','bay',{...save,assist:true});
for(let i=0;i<1800;i++){drag.tick(dt,{gas:true});auto.tick(dt,{gas:true})}
assert.equal(drag.gear,1);assert.ok(auto.gear>1&&auto.perfect>0);
const a=new NS.Race(2,'sprint'),b=new NS.Race(2,'sprint');
a.setControls({pace:'relaxed',steering:'soft'});b.setControls({pace:'expert',steering:'sharp'});
a.t=b.t=1;a.tick(dt,{right:true});b.tick(dt,{right:true});
assert.ok(a.ai[0].s<b.ai[0].s&&a.steer<b.steer);
const rally=new NS.Race(23,NS.venues.find(v=>v.id==='rally').events[0].id,'rally');
rally.t=1;rally.v=13;rally.rpm=.9;rally.setControls({assist:true});rally.tick(dt,{});assert.equal(rally.gear,2);
rally.shiftLock=0;rally.v=3;rally.tick(dt,{});assert.equal(rally.gear,1);
console.log('Passed 15 test drives, career isolation, rival pace, steering, drag and rally shift assist.');
