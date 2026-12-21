'use strict';
const assert = require('node:assert/strict');
const {Race,models,blank,reward,unlock,curve,at,time}=require('../src/engine.js');
function simulate(id,event,input){
 const r=new Race(id,event);
 for(let j=0;j<120*120&&!r.done;j++){
  r.tick(1/120,input(r));r.cues.length=0;
  assert.ok(Number.isFinite(r.v+r.s+r.x+r.rpm+r.slide+r.points));
  assert.ok(Math.abs(r.x)<=6.5&&r.v>=0);
 }
 assert.ok(r.done);assert.equal(r.s,r.target);
 console.log(models[id].nick,event,time(r.t),'place',r.place,'drift',r.points,'shifts',r.perfect);return r;
}
function drag(shiftPoint){return r=>{if(r.rpm>=shiftPoint)r.shift();return {gas:true}}}
function steering(r){
 const guide=curve(r.s+13)*r.v*r.v*.31-r.x*1.6-r.vx*.15;
 return {gas:true,left:guide<-1,right:guide>1,slide:r.solo,boost:r.v>32&&Math.abs(curve(r.s+40))<.003}
}
let slow=simulate(2,'drag',drag(.983)),s=blank();
assert.ok(!slow.won&&!unlock(s,1));
const next=[6,1,0,3,7,4,8,5,9,20,16,15,19,14,18,13,22,21,12,11,17,10];
for(const m of models){
 const drift=simulate(m.id,'drift',steering);assert.ok(drift.points>3000);
 const sprint=simulate(m.id,'sprint',steering);assert.ok(sprint.won);
 const duel=simulate(m.id,'drag',drag(.87));assert.ok((m.id===41||duel.perfect>=3)&&duel.won);
 if(m.id===2)assert.ok(duel.t<slow.t);
 const rep=reward(s,duel);assert.equal(reward(s,duel).key,false);
 if(next.length){
  assert.ok(rep.key);
  if(s.owned.length===1){assert.ok(!unlock(s,7));assert.ok(!unlock(s,9));assert.ok(!unlock(s,5));assert.ok(!unlock(s,0))}
  assert.ok(unlock(s,next.shift()));assert.equal(s.keys,0)
 }
}
assert.equal(s.owned.length,models.filter(m=>!m.secret).length);assert.equal(s.keys,0);assert.equal(s.wins.drag,models.length);
assert.ok(!reward(s,slow).record);
assert.ok(!simulate(2,'sprint',()=>({gas:true})).won);
const legacy={...blank(),owned:[2,1,0,3,4,5],keys:4};
for(let i=6;i<10;i++){assert.ok(unlock(legacy,i));assert.ok(!unlock(legacy,i))}
assert.equal(legacy.owned.length,10);
const {lineage,editions,prerequisite}=require('../src/engine.js');
assert.deepEqual(lineage.map(m=>m.id),[10,17,11,0,1,12,13,22,14,15,16,2,3,4,5]);
assert.deepEqual(editions.map(m=>[m.id,m.parent]),[[21,22],[18,14],[19,15],[6,2],[20,2],[7,3],[8,4],[9,5]]);
const previous=JSON.parse(JSON.stringify({...legacy,records:{drag:{value:11,car:6}}}));
assert.ok(reward(previous,simulate(9,'sprint',steering)).key);
assert.ok(!unlock(previous,21)&&!unlock(previous,19));
assert.ok(unlock(previous,15));
assert.equal(previous.records.drag.car,6);
assert.equal(models[previous.records.drag.car].nick,'R32 Nismo');
for(const m of models){
 if(m.secret){assert.equal(prerequisite(m.id),null);continue}
 const trail=new Set();let id=m.id;
 while(id!==2){assert.ok(!trail.has(id));trail.add(id);id=prerequisite(id)}
}
let a=new Race(2,'sprint');
function hold(k,t){for(let i=0;i<120*t;i++)a.tick(1/120,k)}
hold({},4);assert.equal(a.s,0);hold({gas:true},3);assert.ok(a.v>18);
let x=a.x,v=a.v,b=a.tank;hold({gas:true,right:true,boost:true},.45);
assert.ok(a.x>x&&a.v>v&&a.tank<b);
v=a.v;hold({brake:true},.9);assert.ok(a.v<v);
hold({gas:true,left:true,slide:true},.58);assert.ok(a.yaw<0&&a.pending>0);
hold({gas:true},.62);assert.ok(a.points>0);
for(let i=0;i<=2580;i++)assert.ok(Object.values(at(i)).every(Number.isFinite));
console.log('Passed all races, keys, records, steering, pedals, drift, shifts and boost.');
