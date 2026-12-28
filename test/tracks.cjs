'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js');
const {structure:g,venues}=require('../src/tracks.js');
const [bay,mid,pier,summit,fuji,shore]=venues;
assert.deepEqual(venues.map(v=>v.events.length),[4,4,8,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4]);
const keys=venues.flatMap(v=>v.events.map(e=>e.key));
assert.equal(new Set(keys).size,80);
assert.deepEqual(keys.slice(0,3),['sprint','drag','drift']);
assert.equal(mid.events[1].length,804.672);
for(let s=0;s<=805;s++)assert.equal(mid.events[1].route.curve(s),0);
assert.equal(shore.route.length,3840);
assert.equal(shore.events[1].length,720);
assert.equal(shore.events[2].goal,5200);
assert.equal(shore.events[0].route,shore.events[2].route);
assert.equal(new NS.Race(2,'sprint','shore').ai.length,3);
assert.equal(new NS.Race(2,'drag','shore').ai.length,1);
assert.equal(new NS.Race(2,'drift','shore').ai.length,0);
for(let s=0;s<=720;s++)assert.equal(shore.events[1].route.curve(s),0);
const sections=new Set();
for(let s=0;s<shore.route.length;s++){
 const a=shore.route.at(s),b=shore.route.at(s+1);
 sections.add(shore.district(s));
 assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)-1)<.001);
 assert.ok(Math.abs(b.y-a.y)<.055&&a.y>1);
 assert.ok(Math.abs(a.a)<.9)
}
assert.equal(sections.size,6);
assert.equal(fuji.route.length,4160);
assert.equal(fuji.route.height(0),1520);
assert.equal(fuji.events[1].length,600);
assert.equal(fuji.route.hairpins.length,6);
assert.equal(new NS.Race(2,'sprint','fuji').ai.length,1);
for(let i=1;i<=fuji.route.length;i++){
 const a=fuji.route.at(i-1),b=fuji.route.at(i);
 assert.ok(a.y>b.y&&a.y-b.y<.13);
 assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)-1)<.001);
 if(i<=600)assert.equal(fuji.events[1].route.curve(i),0)
}
for(const [a,b,angle] of fuji.route.hairpins){
 assert.ok(Math.abs(fuji.route.heading(b)-fuji.route.heading(a)-angle)<1e-6)
}
assert.equal(summit.events[1].length,1000);
assert.equal(summit.route.length,3640);
assert.equal(Math.round(-summit.route.height(3640)),146);
let bends=0;
for(let i=1;i<=3640;i++){
 assert.ok(summit.route.height(i)<summit.route.height(i-1));
 if(summit.route.curve(i)&&!summit.route.curve(i-1))bends++;
 if(i<=1000)assert.equal(summit.events[1].route.curve(i),0)
}
assert.equal(bends,17);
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
for(const e of pier.events.filter(e=>!e.afterHours)){
 assert.equal(e.route,g);
 for(const other of pier.events)if(other!==e)assert.notDeepEqual(e.gates,other.gates);
 if(e.apex){
  assert.ok(e.goal>pier.events[1].goal);
  assert.ok(e.gates.some(gate=>gate.width<3.6));
  const index=e.gates.findIndex(gate=>gate.bonus),gate=e.gates[index];
  assert.equal(e.gates.filter(g=>g.bonus).length,e.id==='razor'?19:16);
  for(let test of ['grip','slide','clip']){
   const r=new NS.Race(2,e.id,pier.id);
   r.s=gate.s;r.gateIndex=index;r.x=test==='clip'?gate.left:gate.center;
   r.slide=test==='grip'?0:.65;r.v=18;r.gates();r.gates();
   assert.equal(r.bonuses,test==='slide'?1:0);
   assert.equal(r.pending,test==='slide'?100:0);
   assert.equal(r.points,0)
  }
 }
 assert.equal(e.gates.length,302);
 for(const gate of e.gates)assert.ok(gate.left>-8.26&&gate.right<8.26&&gate.width>=(e.apex?3.4:4));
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
  const x=e.gates?.[r.gateIndex+(e.apex?1:2)]?.center||0;
  const turn=r.route.curve(r.s+(r.garage?5:r.fuji?9:13))*r.v*r.v;
  const guide=turn*(e.apex?.19:r.fuji?.16:r.garage?.26:.31)+(x-r.x)*(r.garage?2.5:1.6)-r.vx*(r.garage?.58:.15);
  if(r.drag&&r.rpm>=(late?.989:.87))r.shift();
  r.tick(1/120,{gas:true,left:guide<-.23,right:guide>.23,slide:r.solo,boost:r.v>32&&Math.abs(r.route.curve(r.s+40))<.003});
  assert.ok(Number.isFinite(r.s+r.t+r.points+r.x+r.v));
  assert.ok(Math.abs(r.x)<=(r.garage?8.26:r.fuji?4.17:6.4));
 }
 assert.ok(r.done&&r.s===e.length);
 if(r.garage)assert.equal(r.gateIndex,e.gates.length);
 return r
}
const paved=venues.filter(v=>!v.secret),count=paved.flatMap(v=>v.events).length;
for(const m of NS.models){
 const save=NS.blank();
 for(const v of paved)for(const e of v.events){
  const r=drive(m,v,e);
  assert.ok(r.won,m.nick+' '+e.key+' '+r.points);
  assert.ok(NS.reward(save,r).record);assert.ok(!NS.reward(save,r).record);
  assert.equal(save.records[e.key].value,r.value??(r.solo?r.points:r.t));
  assert.equal(save.wins[e.key],1);
 }
 assert.equal(save.finishes,count);assert.equal(save.chapter,9);assert.deepEqual(save.owned,[2,3,4,5]);
 assert.equal(save.keys,NS.models.filter(m=>!m.secret).length-save.owned.length);
 assert.equal(Object.keys(save.records).length,count);
}
assert.equal(drive(NS.models[2],mid,mid.events[1],true).won,false);
assert.equal(drive(NS.models[2],summit,summit.events[1],true).won,false);
assert.equal(drive(NS.models[2],shore,shore.events[1],true).won,false);
assert.equal(drive(NS.models[2],fuji,fuji.events[1],true).won,false);
console.log('Passed all '+NS.models.length*count+' car/event simulations, record isolation, drag timing, shared deck geometry, penalties and re-entry.');
