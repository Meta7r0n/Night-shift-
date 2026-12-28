'use strict';
const assert=require('node:assert/strict'),NS=require('../src/engine.js'),D=require('../src/saves.js');
const clone=x=>JSON.parse(JSON.stringify(x));
function memory(entries={}){
 const db=new Map(Object.entries(entries));
 return {getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
}
// Upgrade an old save once. Preserve the exact original, including older trial records.
const v1={owned:[2,3,28,29],keys:3,active:28,wins:{sprint:1,'mid/drag':1},
 records:{'hill/run1':{value:31,car:28},'pursuit/run4':{value:81,car:29},drag:{value:9,car:2}}};
const old=memory({[D.legacy]:JSON.stringify(v1)}),m=D.open(old).current;
assert.equal(m.save.chapter,2);assert.equal(m.save.credits,3000);
assert.equal(m.save.legacyTrials['hill/run1'].value,31);
assert.deepEqual(m,D.open(old).current);assert.equal(old.getItem(D.legacy),JSON.stringify(v1));
// Current single-career data, including builds, unlocks, options and personal bests.
const s=NS.blank();NS.migrate(s);
for(const ch of NS.Career.chapters){
 for(const g of NS.Career.goals(s,s.chapter).slice(0,2)){
  const ev=NS.venues.find(v=>v.id===ch.venue).events.find(e=>e.id===g.id);
  s.records[ev.key]={car:2,value:92,lap:28}
 }
 const race=new NS.Race(2,ch.run,ch.venue,s);
 Object.assign(race,{t:52,done:true,won:true,points:8200});
 NS.reward(s,race)
}
for(const slot of Object.keys(NS.Career.catalog))assert.ok(NS.Career.fit(s,NS.models[2],slot,1));
for(const site of NS.sites){
 const v=NS.venues.find(v=>v.trials===site.id);
 assert.ok(NS.discover(s,{parked:true,spur:true,venue:v}));
 for(const event of NS.venues.find(v=>v.id===site.id).events)
  s.records[event.key]={car:site.car,value:event.medals[2],lap:14}
}
NS.progress(s);assert.ok(s.owned.includes(41));assert.equal(s.liveries.length,9);
Object.assign(s,{quality:'low',steering:'sharp',assist:true,map:true,auto:false,musicVol:15,cam:1});
const db=memory({[D.legacy]:JSON.stringify(s)});
let book=D.open(db);
assert.equal(book.local,true);assert.equal(book.active,0);assert.equal(book.slots.length,3);
assert.deepEqual(book.current.save,{...s,playMs:0});assert.equal(book.slots[1],null);
book.rename(0,'  Pilot  ');assert.equal(book.current.name,'Pilot');
assert.throws(()=>book.rename(0,' '));
const running=clone(book.current.save);book.save(running,true);
running.credits-=50;running.playMs=45001;book.save(running);
const file=book.export(0);
book.replace(1,D.driver('Second'));assert.deepEqual(book.current.save.owned,[2]);
assert.equal(book.current.save.map,undefined);
book.replace(2,D.parse(file));assert.equal(book.active,2);
assert.deepEqual(book.current.save,running);
book.rename(2,'Third');book.save({...running,credits:33});
book=D.open(db);assert.equal(book.active,2);assert.equal(book.current.name,'Third');
book.load(0);assert.deepEqual(book.current.save,running);assert.equal(book.current.name,'Pilot');
assert.equal(book.slots[0].backup.save.credits,s.credits);
book.replace(0,book.slots[0].backup);assert.equal(book.current.save.credits,s.credits);
book.replace(0,book.slots[0].backup);assert.deepEqual(book.current.save,running);
assert.equal(book.slots[2].current.save.credits,33);
assert.equal(book.slots[1].current.save.credits,1200);
const fresh=D.open(memory());fresh.replace(2,D.parse(file));assert.deepEqual(fresh.current.save,running);
const before=db.getItem(D.key);
for(const bad of ['','null','[3]','{}','{',' '.repeat(D.maxBytes+1)])assert.throws(()=>D.parse(bad));
for(const bad of [{owned:[]},{active:100},{keys:-1},{playMs:null},{chapter:12},{wins:{sprint:'1'}},
 {records:{sprint:{car:99,value:2}}},{builds:{2:{bought:[],fit:{engine:77}}}},
 {builds:{2:{bought:['constructor/1'],fit:{}}}},{map:'false'},{hud:'ab'},{musicVol:121}]){
 const f=JSON.parse(file);Object.assign(f.driver.save,bad);
 assert.throws(()=>D.parse(JSON.stringify(f)))
}
assert.throws(()=>D.parse(JSON.stringify({...JSON.parse(file),version:99})));
assert.equal(db.getItem(D.key),before);
db.setItem(D.key,'damaged');book=D.open(db);assert.match(book.notice,/Recovered/);
assert.deepEqual(book.current.save,running);assert.equal(db.getItem(D.key),before);
const stale=D.open(db);book.rename(1,'Newer');
assert.equal(stale.changed(),true);stale.rename(1,'Older');assert.equal(stale.local,false);
assert.equal(D.open(db).slots[1].current.name,'Newer');
const blocked=memory({[D.key]:'x',[D.mirror]:'y'});assert.equal(D.open(blocked).local,false);
assert.equal(blocked.getItem(D.key),'x');assert.equal(blocked.getItem(D.mirror),'y');
const unavailable=D.open({getItem(){throw Error('Storage disabled')}});
assert.equal(unavailable.local,false);
const quota=memory();const temp=D.open(quota);quota.setItem=()=>{throw Error('Quota')};
temp.rename(0,'Session');assert.equal(temp.local,false);
assert.equal(D.parse(temp.export(0)).name,'Session');
assert.equal(D.open(quota).current.name,'Driver 1');
console.log('Passed save migrations, 3 slots, 9 chapters and secrets, garage builds, checkpoint undo, file transfer, validation, recovery, quota and stale tab checks.');
