'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js'),C=NS.Career,S=require('../src/saves.js');
global.NS=NS;global.Career=C;
const Story=require('../src/story.js');
const areas=C.chapters.map(c=>NS.venues.find(v=>v.id===c.venue));
const s=NS.blank();NS.migrate(s);
assert.deepEqual(Story.pending(s),[0]);
for(const [i,v] of areas.entries()){
 const races=v.events.filter(e=>!!e.afterHours===(i===9));
 for(const e of races)s.wins[e.key]=1;
 for(const [j,e] of races.entries()){
  delete s.wins[e.key];
  s.records[e.key]={car:2,value:1};
  assert.equal(C.stage(s),i,e.key);
  s.wins[e.key]=1
 }
 C.settle(s);
 assert.equal(Story.available(s).length,Math.min(30,4+i*3))
}
assert.equal(C.completion(s),100);
s.scenes=511;assert.deepEqual(Story.pending(s),Array.from({length:21},(_,i)=>i+9));
s.scenes=2**30-1;assert.deepEqual(Story.pending(s),[]);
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
NS.migrate(s);assert.equal(C.stage(s),2);assert.equal(s.chapter,10);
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
// Pre-invitation results count as practice even when loading a previous build.
const early=NS.blank();NS.migrate(early);
const after=areas[2].events.filter(e=>e.afterHours);
function winNight(driver,e){
 const race=new NS.Race(2,e.id,'pier',driver);
 Object.assign(race,{done:true,won:true,t:49,points:8000,splits:[16,16,17]});
 if(e.id==='roof')race.value=49;
 if(e.id==='pulse')race.deadline=80;
 if(e.id==='duel')race.ai[0].s=race.target-30;
 return NS.reward(driver,race).career
}
for(const e of after)assert.equal(winNight(early,e).rank,3);
assert.equal(C.completion(early),0);
const roundtrip=d=>S.parse(JSON.stringify({format:'nightshift-driver',version:1,driver:S.driver('Test',d)})).save;
const legacy=structuredClone(early);delete legacy.practicePier;
assert.deepEqual(roundtrip(legacy).practicePier,early.practicePier);
for(let i=0;i<9;i++){
 for(const e of areas[i].events.filter(e=>!e.afterHours))early.wins[e.key]=1;
 C.settle(early);assert.equal(C.stage(early),i+1)
}
early.scenes=2**26-1;
let tokyo=roundtrip(early);
assert.equal(C.completion(tokyo),90);
assert.deepEqual(Story.pending(tokyo),[26,27]);
assert.ok(C.goals(tokyo,9).every(g=>g.rank===3&&!g.done));
for(const [j,e] of after.entries()){
 const pay=winNight(tokyo,e);
 assert.equal(pay.extra,0);
 assert.equal(pay.bonus,j===3?1500:0);
 tokyo=roundtrip(tokyo);
 assert.equal(C.stage(tokyo),j===3?10:9);
 assert.equal(Story.available(tokyo).includes(29),j===3)
}
assert.equal(C.completion(tokyo),100);
assert.equal(winNight(tokyo,after[3]).bonus,0);
console.log('Practice medals, Denver invitation, Tokyo stamps, reloads and final reward passed.');
assert.ok(!C.creditsUnlocked(tokyo),"Drift Series has no gold medals yet");
for(const e of areas[2].events.filter(e=>!e.afterHours)){
 assert.equal(winNight(tokyo,e).rank,3);
 early.pierMedals[e.id]=3
}
assert.ok(C.creditsUnlocked(tokyo));
assert.ok(!C.creditsUnlocked(early),'All gold but missing return stamps');
const late=roundtrip(tokyo);
for(const e of areas[2].events){
 late.pierMedals[e.id]=2;
 assert.ok(!C.creditsUnlocked(late),e.id);
 late.pierMedals[e.id]=3
}
delete late.pierMedals.duel;
assert.ok(!C.creditsUnlocked(late));
winNight(late,after[3]);
assert.ok(C.creditsUnlocked(late));
late.creditsSeen=true;
assert.equal(roundtrip(late).creditsSeen,true);
assert.ok(!C.creditsUnlocked(NS.blank()));
console.log('End credits require all 40 stamps and 8 golds. Late gold and replay saves passed.');
