'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js'),C=NS.Career,S=require('../src/saves.js');
const main=NS.venues.filter(v=>!v.secret);
const loops=main.filter(v=>v.id!=='pier');
assert.equal(main.length,9);assert.equal(loops.length,8);
for(const v of NS.venues){
 const n=v.events.filter(e=>e.loop).length;
 assert.equal(n,loops.includes(v)?1:0);
 if(!n)continue;
 const r=new NS.Race(2,'loop',v.id),p=r.route,L=p.lap;
 assert.equal(r.venue.turnout,null);assert.ok(v.turnout);
 assert.equal(r.event.laps,3);assert.equal(3*L,r.target);assert.ok(r.ai.length);
 for(const s of [0,L,2*L,3*L]){
  const a=p.at(s-.01),b=p.at(s+.01);
  assert.ok(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)<.022);
  assert.ok(Math.abs(b.a-a.a)<.001);
  assert.ok(Math.abs(p.curve(s-.01)-p.curve(s+.01))<.0001)
 }
 for(let s=0;s<L;s+=10){
  const a=p.at(s),b=p.at(s+L);
  assert.ok(Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)<.001);
  if(r.snow)assert.equal(p.ice(s),p.ice(s+L));
  for(let t=s+50;t<Math.min(L,s+L-50);t+=10){
   const q=p.at(t);assert.ok(Math.hypot(q.x-a.x,q.z-a.z)>20,v.id+' intersection')
  }
 }
 const save=NS.blank();NS.migrate(save);
 for(let i=1;i<=3;i++){
  r.s=L*i-.2;r.t=30*i;r.v=42;r.tick(1/120,{gas:true});
  assert.equal(r.splits.length,i);assert.equal(r.lap,Math.min(i+1,3));
  assert.equal(r.done,i===3);if(i<3)assert.equal(NS.reward(save,r).record,false)
 }
 assert.ok(Math.abs(r.splits.reduce((a,b)=>a+b,0)-r.t)<1e-6);
 const result=NS.reward(save,r);assert.equal(result.career.extra,750);
 assert.equal(save.records[r.event.key].lap,Math.min(...r.splits));
 const retry=new NS.Race(2,'loop',v.id);
 Object.assign(retry,{done:true,won:true,t:105,splits:[20,40,45]});
 assert.equal(NS.reward(save,retry).career.extra,0);
 assert.equal(save.records[r.event.key].lap,20);assert.equal(save.records[r.event.key].value,r.t)
}
let s=NS.blank();s.playMs=0;NS.migrate(s);
function finish(i,j,won){
 const g=C.goals(s,i)[j],r=new NS.Race(2,g.id,C.chapters[i].venue,s);
 Object.assign(r,{done:true,won,t:60,points:9000,splits:[18,20,22]});
 return NS.reward(s,r).career
}
assert.equal(C.completion(s),0);
for(let i=0;i<10;i++){
 assert.equal(s.chapter,i);
 const goals=C.goals(s,i);
 assert.deepEqual(goals.map(g=>g.id),main.find(v=>v.id===C.chapters[i].venue).events.filter(e=>!!e.afterHours===(i===9)).map(e=>e.id));
 for(let j=1;j<goals.length;j++)finish(i,j,true);
 finish(i,0,false);
 assert.equal(s.chapter,i);assert.ok(C.completion(s)<100);
 const pay=finish(i,0,true);assert.equal(pay.cleared.length,1);assert.equal(s.chapter,i+1);
 assert.equal(finish(i,0,true).extra,0);
 const exported=JSON.stringify({format:'nightshift-driver',version:1,driver:S.driver('Test',s)});
 assert.deepEqual(S.parse(exported).save,s)
}
assert.equal(C.completion(s),100);
assert.equal(s.owned.filter(id=>NS.models[id].secret).length,0);
const old=NS.blank();old.chapter=5;old.legacyTrials={};old.credits=195;
NS.migrate(old);assert.equal(old.chapter,5);assert.equal(old.credits,195);
console.log('Verified all 8 closed routes, timing seams, PBs, all 10 chapter gates, bonuses and save compatibility.');
