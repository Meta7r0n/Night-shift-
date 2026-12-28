'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js'),C=NS.Career,Finish=require('../src/finish.js');
const s=NS.blank(),m=NS.models[2],fit=(k,i)=>C.fit(s,m,k,i);
const reload=x=>JSON.parse(JSON.stringify(x));
assert.equal(s.credits,1200);
assert.deepEqual(NS.models.filter(C.eligible).map(m=>m.id).sort(),NS.lineage.map(m=>m.id).sort());
for(const a of NS.models)if(a!==m)assert.equal(C.fit(s,a,'paint',1),false);
assert.equal(fit('engine',2),false);
assert.equal(fit('decal',1),false);
assert.equal(fit('paint',5),false);
assert.equal(fit('paint',99),false);
assert.equal(C.model(s,m,{paint:5}).custom.pearl,true);
assert.strictEqual(C.model(s,m),m);
assert.ok(fit('rim',1));
for(const k of ['speed','accel','vmax','torque','stability','shocks','grip','braking'])assert.equal(C.model(s,m)[k],m[k]);
assert.ok(fit('engine',1));assert.equal(fit('engine',1),false);
assert.equal(s.credits,150);assert.equal(fit('paint',2),false);
assert.ok(fit('engine',0));assert.ok(fit('engine',1));assert.equal(s.credits,150);
const result=(i,won=true)=>{
 const ch=C.chapters[i],r=new NS.Race(2,ch.run,ch.venue,s);
 Object.assign(r,{t:67,done:true,won,points:9999});return r
};
// Bank both support finishes before exercising the signature wins.
for(let i=0;i<C.chapters.length;i++){
 const ch=C.chapters[i];
 for(const {id} of C.goals(s,i).slice(0,2)){
  const event=NS.venues.find(v=>v.id===ch.venue).events.find(e=>e.id===id);
  s.records[event.key]={car:2,value:100}
 }
}
let race=result(1);
assert.ok(NS.reward(s,race).career.earned>0);
assert.equal(s.chapter,0);
const once=reload(s);
NS.reward(s,race);assert.deepEqual(s,once);
NS.reward(s,result(0,false));assert.equal(s.chapter,0);
assert.deepEqual(NS.reward(s,result(0)).career.cars,[3]);
assert.equal(s.chapter,2);assert.ok(fit('decal',1));
assert.strictEqual(C.model(s,NS.models[3]),NS.models[3]);
for(let i=2;i<9;i++)NS.reward(s,result(i));
assert.equal(s.chapter,9);assert.deepEqual(s.owned,[2,3,4,5]);
const old=reload(s);
NS.migrate(s);assert.deepEqual(old,s);
assert.equal(NS.reward(s,result(8)).career.earned,600);
for(const failed of [{failed:'Missed split'},{spur:true},{done:false}]){
 const before=reload(s);NS.reward(s,Object.assign(result(0),failed));assert.deepEqual(s,before)
}
const vintage={owned:[2,3,28,29],keys:3,wins:{sprint:1,'mid/drag':1},records:{'hill/run1':{value:31,car:28},'pursuit/run4':{value:81,car:29},drag:{value:9,car:2}}};
NS.migrate(vintage);assert.equal(vintage.chapter,2);assert.equal(vintage.credits,3000);
assert.equal(vintage.records.drag.value,9);assert.equal(vintage.legacyTrials['hill/run1'].value,31);
assert.equal(NS.rank(vintage,new NS.Race(29,'run4','pursuit').event),3);
const before=reload(vintage);NS.migrate(vintage);assert.deepEqual(vintage,before);
for(const a of NS.models.filter(a=>!C.eligible(a))){
 const all={...s,owned:[a.id]};
 assert.equal(C.fit(all,a,'engine',1),false);assert.strictEqual(C.model(all,a,{paint:1}),a)
}
s.credits=50000;
assert.equal(fit('engine',3),false);
for(const k of Object.keys(C.upgrades))for(let i=1;i<=3;i++)if(k!=='engine'||i>1)assert.ok(fit(k,i));
assert.ok(fit('wing',2));assert.ok(fit('paint',5));
const tuned=new NS.Race(2,'sprint','bay',reload(s)),stock=new NS.Race(2,'sprint');
for(const k of ['speed','accel','vmax','torque','grip','braking','shocks','stability','offroad'])assert.ok(tuned.model[k]>stock.model[k],k);
stock.ai=[];tuned.ai=[]; // Compare launches in clean air.
for(let i=0;i<840;i++)for(const r of [stock,tuned])r.tick(1/120,{gas:true});
assert.ok(tuned.v>stock.v);
assert.equal(stock.model.custom,undefined);
const render=(a,angle)=>Finish.draw(a,{angle,level:2,oy:1.6,oz:9.2,pivot:2,cx:370,cy:270,f:750,ss:1,s:12}).rgba.slice();
for(const [slot,angle] of Object.entries({rim:1.4,wing:.55,paint:1.2,lights:2.65,exhaust:.55,decal:1.4})){
 const factory=render(m,angle);
 for(let i=1;i<C.catalog[slot].length;i++){
  const pixels=render(C.model(NS.blank(),m,{[slot]:i}),angle);
  assert.ok(!pixels.every((v,j)=>factory[j]===v),slot+' '+i)
 }
 assert.deepEqual(render(m,angle),factory)
}
console.log('Career migration, credits, stage prerequisites, car restrictions, race physics, visual options and stock restoration passed.');
