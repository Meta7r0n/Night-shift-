'use strict';
const assert=require('node:assert/strict');
const {Race,models,venues}=require('../src/engine.js');
const exit=venues.find(v=>v.id==='woods').turnout;
const dt=1/120;
function at(s,x,v,mode='drift',id=2){
 const r=new Race(id,mode,'woods');
 Object.assign(r,{t:8,s,x,v,gear:3,count:0});
 return r
}
const right={gas:true,right:true},straight={gas:true};
function run(r,n,k){
 for(let i=0;i<n&&!r.spur;i++)r.tick(dt,k);
 return r
}
let approaches=0;
for(const m of models){
 for(const stat of ['speed','accel','grip','braking','shocks','stability','offroad'])
  assert.ok(Number.isInteger(m[stat])&&m[stat]>0&&m[stat]<=10,m.file+': '+stat);
 assert.ok(m.engine&&m.layout&&m.note&&['AWD','RWD','FWD','4WD'].includes(m.drive));
 assert.equal(m.gears,new Race(m.id,'drag').limits.length);
 for(const mode of ['sprint','drift'])for(const v of [14,36,67,83]){
  for(const [s,x] of [[389,6.32],[exit.markers[0],0],[496,2.9],[570,6.2]]){
   const r=run(at(s,x,v,mode,m.id),240,{...right,slide:mode==='drift'});
   assert.ok(r.spur&&!r.cues.includes('bump'),[m.nick,s,x,v,mode]);
   assert.equal(r.cues.filter(c=>c==='rustle').length,1);
   const speed=r.v,yaw=r.yaw;
   r.tick(dt,{});
   assert.ok(Math.abs(r.v-speed)<1.4&&Math.abs(r.yaw-yaw)<.05);
   approaches++
  }
 }
}
for(const mode of ['drift','sprint']){
 // A fast outward slide crosses after the finger is released.
 const r=at(464,6.19,42,mode);r.vx=6;r.steer=.65;r.shock=.48;r.cd=.26;r.wall=1;r.pop=.09;
 r.tick(dt,right);assert.ok(!r.spur);
 run(r,12,straight);assert.ok(r.spur);
 for(let i=0;i<1400&&!r.parked;i++){
  r.tick(dt,r.yard?{gas:true,right:r.yard.a<.212,left:r.yard.a>.236}:{});assert.equal(r.shock,0);assert.equal(r.pop,0);
  assert.ok(!r.cues.includes('bump'))
 }
 assert.ok(r.parked);
 // No accidental discovery from lateral momentum, left input or old taps.
 const coast=at(467,6.34,40,mode);coast.vx=8;
 run(coast,100,straight);
 assert.ok(!coast.spur&&coast.x<=6.37&&!coast.cues.includes('bump'));
 const cancel=at(478,6.34,45,mode);cancel.vx=6;
 cancel.tick(dt,right);run(cancel,12,{gas:true,left:true});
 assert.ok(!cancel.spur&&!cancel.cues.includes('bump'));
 const other=at(478,-6.36,40,mode);other.vx=-5;
 other.tick(dt,right);assert.ok(other.cues.includes('bump'));
 const far=at(exit.end+2,6.36,40,mode);far.vx=4;
 far.tick(dt,right);assert.ok(far.cues.includes('bump')&&!far.spur)
}
assert.equal(models[4].gears,6);
assert.equal(models[8].gears,6);
assert.equal(models[23].drive,'AWD');
assert.equal(models[16].drive,'RWD');
// Isolate each tuning value with the same starting car and inputs.
function setup(changes,init={},input={},steps=36){
 const r=Object.assign(at(470,0,32),init);
 r.model={...r.model,...changes};
 return run(r,steps,input)
}
const stop=braking=>setup({braking},{},{brake:true}).v;
const slide=stability=>setup({stability},{vx:5}).x;
const rough=offroad=>setup({offroad},{x:6.32}).v;
const impact=shocks=>{const r=setup({shocks});r.contact(1,.85);return r.shock};
assert.ok(stop(10)<stop(4)&&slide(10)<slide(4)&&rough(10)>rough(3)&&impact(10)<impact(4));
console.log(approaches+' entries passed across '+models.length+' cars. Verified shoulder, steering release, cancellation, wall recovery and tuning.');
