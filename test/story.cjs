'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js'),C=NS.Career,S=require('../src/saves.js');
global.NS=NS;global.Career=C;
const Story=require('../src/story.js');
const areas=C.chapters.map(c=>NS.venues.find(v=>v.id===c.venue));
const s=NS.blank();NS.migrate(s);
assert.deepEqual(Story.pending(s),[0]);
for(const [i,v] of areas.entries()){
 for(const e of v.events)s.wins[e.key]=1;
 for(const [j,e] of v.events.entries()){
  delete s.wins[e.key];
  s.records[e.key]={car:2,value:1};
  assert.equal(C.stage(s),i,e.key);
  s.wins[e.key]=1
 }
 C.settle(s);
 assert.equal(Story.available(s).length,Math.min(27,4+i*3))
}
assert.equal(C.completion(s),100);
s.scenes=511;assert.deepEqual(Story.pending(s),Array.from({length:18},(_,i)=>i+9));
s.scenes=2**27-1;assert.deepEqual(Story.pending(s),[]);
assert.equal(S.parse(JSON.stringify({format:'nightshift-driver',version:1,driver:S.driver('Test',s)})).save.scenes,s.scenes);
for(const [n,[title,time,id,pos]] of Story.scenes.entries()){
 const v=areas[Math.floor(n/3)],e=v.events.find(e=>e.id===id);
 assert.ok(e&&pos>=0&&pos<e.length,title)
}
for(const id of Object.keys(NS.league)){
 for(const m of NS.models){
  const r=new NS.Race(m.id,'loop',id);
  assert.ok(r.ai.includes(r.rival));assert.equal(r.rival.id,NS.league[id].car);
  assert.equal(new Set(r.ai.map(a=>a.id)).size,r.ai.length)
 }
}
delete s.wins['pier/needle'];const bal=s.credits;
NS.migrate(s);assert.equal(C.stage(s),2);assert.equal(s.chapter,9);
s.wins['pier/needle']=1;C.settle(s);assert.equal(s.credits,bal);
for(const e of areas[2].events){
 const save=NS.blank();NS.migrate(save);
 function pass(tier){
  const r=new NS.Race(2,e.id,'pier',save);
  Object.assign(r,{done:true,won:true,t:64,points:Math.round(e.goal*[1,1.15,1.3][tier]),splits:[15,15,19]});
  if(e.id==='roof')r.value=[60,55,50][tier];
  if(e.id==='pulse')r.deadline=r.t+[1,12,22][tier];
  if(e.id==='duel')r.ai[0].s=r.target-[1,10,25][tier];
  return NS.reward(save,r).career
 }
 for(const [i,amount] of [250,750,2000].entries()){
  const pay=pass(i);assert.equal(pay.rank,i+1,e.id);assert.equal(pay.extra,amount)
 }
 assert.equal(pass(2).extra,0);assert.equal(pass(0).extra,0);
 save.scenes=7;
 const loaded=S.parse(JSON.stringify({format:'nightshift-driver',version:1,driver:S.driver('Test',save)})).save;
 assert.equal(loaded.scenes,7);assert.equal(loaded.pierMedals[e.id],3)
}
console.log('Passed 40 individual gate checks, scene milestones, prior rewards, 24 medal thresholds and save restoration.');
