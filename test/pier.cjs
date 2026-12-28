'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js');
const race=id=>new NS.Race(2,id,'pier');
const dt=1/120;
const {venue}=race('roof');
const events=venue.events.filter(e=>e.afterHours);
assert.deepEqual(events.map(e=>e.key),['pier/roof','pier/pulse','pier/rise','pier/duel']);
for(const e of events){
 const r=race(e.id);
 assert.equal(r.ai.length,e.id==='duel'?1:0);
 assert.ok(e.gates.every(g=>g.left>-8.26&&g.right<8.26&&g.s<r.target));
 for(const other of venue.events)if(other!==e)assert.notDeepEqual(e.gates,other.gates);
 // No false P2 service exit in the new events.
 r.t=5;r.s=venue.turnout.start+10;r.x=8.9;r.vx=3;r.v=16;
 r.tick(dt,{gas:true,right:true});assert.ok(!r.spur&&r.x<=8.26)
}
const up=race('rise').route,roof=race('roof').route;
assert.deepEqual([0,300,600,950].map(up.level),[1,2,3,4]);
assert.ok(Math.abs(up.height(0)+14.4)<1e-8);
assert.equal(Math.abs(up.height(up.length)),0);
for(let s=0;s<up.length;s++){
 const a=up.at(s),b=up.at(s+1);
 assert.ok(b.y>=a.y&&b.y-a.y<.16);
 assert.ok((b.x-a.x)*a.sin+(b.z-a.z)*a.cos>.99);
 assert.ok(up.curve(s)<=0)
}
for(let s=0;s<roof.length;s++){
 assert.equal(roof.level(s),4);assert.equal(roof.at(s).y,0);assert.ok(!roof.ramp(s))
}
function circuit(seconds){
 const r=race('roof');
 r.s=11;r.x=r.event.gates[0].left;r.gates();r.gates();assert.equal(r.penalty,1);
 for(let i=1;i<=3;i++){
  r.s=i*320-.05;r.v=20;r.x=0;r.t=i*seconds/3;
  r.gateIndex=r.event.gates.findIndex(g=>g.s>r.s);
  if(r.gateIndex<0)r.gateIndex=r.event.gates.length;
  r.tick(dt,{gas:true})
 }
 assert.equal(r.splits.length,3);assert.equal(r.value,r.t+1);
 assert.ok(Math.abs(r.splits.reduce((a,b)=>a+b)-r.value)<1e-6);
 return r
}
const save=NS.blank(),fast=circuit(57),late=circuit(59.5);
assert.ok(fast.won&&!late.won);
NS.reward(save,fast);NS.reward(save,late);
assert.equal(save.records['pier/roof'].value,fast.value);
assert.equal(save.records['pier/roof'].lap,Math.min(...fast.splits));
assert.equal(save.wins['pier/roof'],1);
for(const clean of [true,false]){
 const r=race('pulse'),i=r.event.gates.findIndex(g=>g.clock),gate=r.event.gates[i];
 assert.equal(r.event.clocks,15);
 r.gateIndex=i;r.s=gate.s;r.x=clean?gate.center:gate.left;r.gates();r.gates();
 assert.equal(r.deadline,clean?34:30);assert.equal(r.extensions,clean?1:0);
 r.t=r.deadline-dt/2;r.tick(dt,{});
 assert.ok(r.done&&r.failed&&!r.won);
 const before=JSON.stringify(save);
 NS.reward(save,r);assert.equal(JSON.stringify(save),before)
}
const chase=race('duel');
assert.equal(chase.ai[0].s,10);
for(let i=0;i<90*120;i++)chase.tick(dt,{});
assert.ok(chase.ai[0].finished);
chase.s=chase.target-.01;chase.v=16;chase.gateIndex=chase.event.gates.length;
chase.tick(dt,{gas:true});
assert.ok(chase.done&&!chase.won&&chase.place===2);
console.log('Pier 9 After Hours passed geometry, lap times, penalties, clock, service exit, rival and reward checks.');
