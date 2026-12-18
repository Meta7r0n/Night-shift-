'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js');
const {structure:g,venues}=require('../src/tracks.js');
const [bay,mid,pier]=venues;
assert.deepEqual(venues.map(v=>v.events.length),[3,3,2]);
const keys=venues.flatMap(v=>v.events.map(e=>e.key));
assert.equal(new Set(keys).size,8);
assert.deepEqual(keys.slice(0,3),['sprint','drag','drift']);
assert.equal(mid.events[1].length,804.672);
for(let s=0;s<=805;s++)assert.equal(mid.events[1].route.curve(s),0);
assert.notDeepEqual(bay.route.at(550),mid.route.at(550));
for(let i=0;i<=g.length;i++){
 const a=g.at(i),b=g.at(i+1),c=g.at(i+g.lap);
 assert.ok(Math.abs(a.x-c.x)+Math.abs(a.z-c.z)<1e-8);
 assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-1)<.001);
 assert.ok(b.y<=a.y&&a.y-b.y<.151);
 if(i+g.lap<=g.length)assert.ok(Math.abs(a.y-c.y-4.8)<1e-8);
}
assert.deepEqual([0,320,640,960].map(g.level),[4,3,2,1]);
assert.deepEqual([0,320,640,960].map(s=>Math.round(g.height(s)*10)),[0,-48,-96,-144]);
assert.equal(pier.events[0].route,pier.events[1].route);
assert.notDeepEqual(pier.events[0].gates,pier.events[1].gates);
for(const e of pier.events){
 assert.equal(e.gates.length,302);
 for(const gate of e.gates)assert.ok(gate.left>-8.26&&gate.right<8.26&&gate.width>=4);
 const a=new NS.Race(2,e.id,pier.id);
 a.s=10;a.pending=124;a.x=e.gates[0].left;a.points=74;a.v=18;
 a.gates();a.gates();
 assert.equal(a.hits,1);assert.equal(a.knocked.size,1);assert.equal(a.pending,0);assert.equal(a.points,74);
 a.x=8.1;a.s+=4;a.gates();assert.ok(a.outside);
 a.x=e.gates[2].center;a.s+=4;a.gates();assert.ok(!a.outside&&a.clean===1);
 const fresh=new NS.Race(2,e.id,pier.id);assert.equal(fresh.knocked.size,0);
}
function drive(m,v,e,late=false){
 const r=new NS.Race(m.id,e.id,v.id);
 for(let j=0;j<120*135&&!r.done;j++){
  const x=e.gates?.[r.gateIndex+2]?.center||0;
  const turn=r.route.curve(r.s+(r.garage?5:13))*r.v*r.v;
  const guide=turn*(r.garage?.26:.31)+(x-r.x)*(r.garage?2.5:1.6)-r.vx*(r.garage?.58:.15);
  if(r.drag&&r.rpm>=(late?.989:.87))r.shift();
  r.tick(1/120,{gas:true,left:guide<-.23,right:guide>.23,slide:r.solo,boost:r.v>32&&Math.abs(r.route.curve(r.s+40))<.003});
  assert.ok(Number.isFinite(r.s+r.t+r.points+r.x+r.v));
  assert.ok(Math.abs(r.x)<=(r.garage?8.26:6.4));
 }
 assert.ok(r.done&&r.s===e.length);
 if(r.garage)assert.equal(r.gateIndex,e.gates.length);
 return r
}
for(const m of NS.models){
 const save=NS.blank();
 for(const v of venues)for(const e of v.events){
  const r=drive(m,v,e);
  assert.ok(r.won,m.nick+' '+e.key+' '+r.points);
  assert.ok(NS.reward(save,r).record);assert.ok(!NS.reward(save,r).record);
  assert.equal(save.records[e.key].value,r.solo?r.points:r.t);
  assert.equal(save.wins[e.key],1);
 }
 assert.equal(save.finishes,8);assert.equal(save.keys,8);
 assert.equal(Object.keys(save.records).length,8);
}
assert.equal(drive(NS.models[2],mid,mid.events[1],true).won,false);
console.log('Passed all 80 car/event simulations, record isolation, drag timing, shared deck geometry, penalties and re-entry.');
