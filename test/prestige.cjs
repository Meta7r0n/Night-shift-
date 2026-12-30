'use strict';
const assert=require('node:assert/strict'),NS=require('../src/engine'),D=require('../src/saves'),C=NS.Career;
const s=D.driver('Player 1').save,m=NS.models[2];
assert.ok(!C.fit(s,m,'paint',7));
assert.ok(!C.fit(s,m,'paint',9));
s.pierMedals={};
for(const v of NS.venues)if(!v.secret)for(const e of v.events){
 s.wins[e.key]=1;
 if(v.id==='pier')s.pierMedals[e.id]=1
}
C.settle(s);
assert.ok(C.fit(s,m,'paint',7)&&C.fit(s,m,'paint',8)&&C.fit(s,m,'lights',3));
assert.ok(!C.fit(s,m,'paint',9));
s.owned=NS.models.map(m=>m.id);
s.credits=1000000;
for(const v of NS.venues)for(const e of v.events){
 if(v.secret)s.records[e.key]={car:v.car,value:e.medals[2]};
 else if(v.id==='pier')s.pierMedals[e.id]=3;
 else if(e.mode==='drift')s.records[e.key]={car:2,value:C.tiers(e)[2]}
}
assert.deepEqual(C.medalBook(s),{count:58,total:58,complete:true});
for(const v of NS.venues)for(const e of v.events){
 if(!v.secret&&v.id!=='pier'&&e.mode!=='drift')continue;
 const copy=structuredClone(s);
 if(v.id==='pier')copy.pierMedals[e.id]=2;
 else delete copy.records[e.key];
 assert.equal(C.medalBook(copy).count,57,e.key);
 assert.ok(!C.fit(copy,m,'paint',9))
}
delete s.wins.sprint;
assert.ok(C.fit(s,m,'paint',9));
const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
let book=D.open(storage);
book.save(s);
assert.throws(()=>book.restartCareer(2));
s.wins.sprint=1;
book.save(s);
for(const model of [...NS.editions,...NS.models.filter(m=>m.secret)])assert.throws(()=>book.restartCareer(model.id));
for(const model of NS.lineage){
 const id=model.id;
 for(let i=1;i<=3;i++)assert.ok(C.fit(s,model,'engine',i));
 book.save(s);
 book.restartCareer(id);
 book=D.open(storage);const p=book.current.save;
 assert.equal(p.prestige,1);
 assert.deepEqual(p.owned,[id]);assert.equal(p.active,id);
 assert.deepEqual(p.builds,{[id]:s.builds[id]});
 assert.equal(C.stage(p),0);assert.equal(NS.mastery(p).count,0);
 assert.equal(p.credits,1200);assert.equal(p.keys,0);
 assert.ok(C.fit(p,model,'engine',0)&&C.fit(p,model,'engine',3));
 const a=new NS.Race(id,'sprint','bay',p),b=new NS.Race(id,'sprint','bay',s);
 for(let i=0;i<600;i++)for(const race of [a,b])race.tick(1/120,{gas:true});
 assert.ok(a.ai[0].s>b.ai[0].s);
 assert.equal(D.parse(book.export(0)).save.prestige,1);
 p.keys=1;if(id!==2)assert.ok(NS.unlock(p,2));
 book.replace(0,book.slots[0].backup);
 assert.ok(NS.mastery(book.current.save).complete)
}
const prior=book.current;
storage.setItem=()=>{throw Error('quota')};
assert.throws(()=>book.restartCareer(2));
assert.deepEqual(book.current,prior);
console.log('Story pack, all 58 gold checks, every Lineage carryover, faster AI, recovery and write failure passed');
