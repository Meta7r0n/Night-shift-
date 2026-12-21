'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js'),T=require('../src/trials.js');
const dt=1/120,venue=id=>NS.venues.find(v=>v.id===id);
const steer=r=>r.route.curve(r.s+11)*r.v*r.v*(r.fuji?.17:r.snow?.2:.29)-r.x*1.7-r.vx*.5;
const save=NS.blank();
assert.equal(new Set(NS.venues.flatMap(v=>v.events.map(e=>e.key))).size,68);
for(const q of NS.sites){
 const v=venue(q.origin),e=v.events.find(e=>e.mode==='drift'),r=new NS.Race(2,e.id,v.id);
 for(let i=0;i<18000&&!r.done&&!r.spur&&r.s<q.end;i++){
  const f=steer(r),go=r.s>q.start-12;
  r.tick(dt,{gas:true,left:!go&&f<-.4,right:go||f>.4})
 }
 assert.ok(r.spur,q.origin);
 for(let i=0;i<2400&&!r.yard;i++)r.tick(dt,{});
 assert.ok(r.yard?.discovery);
 assert.equal(NS.discover(save,r),false);
 for(let i=0;i<160;i++)r.tick(dt,{brake:true});
 assert.ok(r.yard.z<0);
 for(let i=0;i<2400&&!r.parked;i++){
  const y=r.yard,err=Math.atan2(y.goals[0].x-y.x,y.goals[0].z-y.z)-y.a;
  r.tick(dt,{gas:true,right:err>.08,left:err<-.08})
 }
 assert.ok(NS.discover(save,r),q.name);
 assert.equal(NS.discover(save,r),false);
 assert.equal(NS.reward(save,r).record,false)
}
assert.equal(save.keys,0);
assert.equal(save.owned.length,10);
for(const v of NS.venues.filter(v=>v.secret)){
 if(['rally','trophy'].includes(v.id))continue; // Dedicated lap suites
 for(const e of v.events){
  const id=v.id,r=new NS.Race(v.car,e.id,id);
  if(r.yard){
   const y=r.yard;r.t=1;
   for(const p of y.goals){
    assert.ok(!y.blocks.some(b=>Math.abs(p.x-b.x)<b.w*.5+1.4&&Math.abs(p.z-b.z)<b.d*.5+1.4));
    y.x=p.x;y.z=p.z;r.tick(dt,{})
   }
   assert.equal(r.clean,y.goals.length);
   y.x=y.home.x;y.z=y.home.z;r.tick(dt,{})
  }else{
   let cue=null;
   for(let i=0;i<26000&&!r.done;i++){
    const f=steer(r);
    if(r.manual){if(r.lowGear)r.shift(-1);else if(r.rpm>.86)r.shift()}
    if(id==='stop'&&r.beam!=null&&cue==null&&r.target-e.box*.5-r.s<T.stopCue(r.v))cue=r.t;
    r.tick(dt,{gas:true,left:f<-.4,right:f>.4,slide:r.snow,brake:(cue!=null&&r.t-cue>=.27)||(id==='pursuit'&&r.ai[0].s-r.s<12)||(id==='tide'&&r.v>e.goal),boost:r.ev})
   }
  }
  assert.ok(r.done&&!r.failed,id+' '+e.label+' '+r.failed);
  assert.ok(NS.medal(e,r.value??r.t)>=1,id+' '+e.label+' '+r.value);
  if(id==='frost')assert.equal(r.clean,e.goal);
  if(id==='stop'){
   const late=new NS.Race(v.car,e.id,id);
   for(let i=0;i<3600&&!late.done;i++)late.tick(dt,{});
   assert.ok(late.failed);assert.equal(NS.reward(save,late).record,false);
  }
 }
}
for(const e of venue('denver').events){
 const r=new NS.Race(2,e.id,'denver');
 for(let i=0;i<26000&&!r.done;i++){
  const f=steer(r);
  r.tick(dt,{gas:true,left:f<-.4,right:f>.4,slide:true})
 }
 assert.ok(r.won,e.id+' '+r.points)
}
const all=NS.sites.flatMap(s=>venue(s.id).events);
assert.equal(all.length,36);
for(const e of all)save.records[e.key]={value:e.medals[0]===Infinity?999:e.medals[0]};
const last=all.at(-1);
delete save.records[last.key];
assert.equal(NS.progress(save).cleared,8);
assert.ok(!save.owned.includes(41));
save.records[last.key]={value:last.medals[0]};
assert.deepEqual(NS.progress(save).awards,[41]);
for(const e of all)save.records[e.key].value=e.medals[1];
assert.deepEqual(NS.progress(save).awards,NS.sites.map(s=>s.prize));
assert.deepEqual(save.liveries,[]);
for(const e of all)save.records[e.key].value=e.medals[2];
assert.deepEqual(NS.progress(save).awards,[]);
assert.deepEqual(save.liveries,NS.sites.map(s=>s.car));
assert.deepEqual(NS.progress(JSON.parse(JSON.stringify(save))).awards,[]);
console.log('Verified nine drivable discoveries, Denver targets, trial scoring, all medal rewards and save reload.');
