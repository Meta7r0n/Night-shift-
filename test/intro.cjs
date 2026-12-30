'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),NS=require('../src/engine');
const labels=new Set(),shots=[],glyphs=[],mark={style:{},lastChild:{nodeType:3,data:'Lobster Labz',replaceWith(){}}},button={style:{},clientWidth:390,clientHeight:844,querySelector:()=>mark};
const ignore=()=>{},gradient=()=>({addColorStop:ignore});
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,fillText(text){labels.add(text)}},{get:(o,k)=>o[k]??ignore});
const canvas=(width,height)=>({width,height,getContext:()=>ctx});
let pending,ended=0,poses=0;
const create=vm.runInNewContext(fs.readFileSync('src/intro.js','utf8')+';createIntro',{
 NS,Flyover:require('../src/flyover'),document:{addEventListener:ignore,createElement:()=>({style:{},setAttribute:ignore,append(el){glyphs.push(el)}})},console,devicePixelRatio:2,
 requestAnimationFrame(fn){pending=fn;return 1},cancelAnimationFrame(){pending=null},
 City:{init:ignore,render(r,o){
  assert.ok(o.opening&&Number.isFinite(o.fly.s)&&!r.venue.secret);
  for(const m of [r.model,...r.ai.map(a=>NS.models[a.id])])assert.equal(m.make,'Nissan');
  shots.push({up:o.fly.up,special:r.model.custom?.decal==="labz",v:r.venue.id,s:r.s,car:!o.sceneryOnly&&r.model.file,slide:r.slide,duel:r.ai.length})
 }},
 Chassis:{canvas,halo:ignore,showroom(el,m){assert.equal(m.file,'r34');poses++}}
});
const reel=create(button,canvas(1,1),canvas(800,500),()=>{ended++;reel.stop()});
for(const dt of [16,150]){
 shots.length=0;labels.clear();poses=0;reel.play(false);
 let t=0;
 while(pending&&t<30000){t+=dt;pending(t);if(t>600&&t<2400)assert.equal(mark.style.opacity,1);
  if(t>1000&&t<1400){
   assert.equal(glyphs[0].style.opacity,1);
   assert.equal(glyphs.at(-1).style.opacity,0)
  }
  if(t>2200&&t<2600)assert.equal(glyphs.at(-1).style.opacity,1);
  if(t<6050)assert.equal(shots.length,0)
 }
 assert.ok(t>=28900&&t<29400);assert.equal(poses,16);
 assert.deepEqual([...new Set(shots.map(a=>a.v))],NS.venues.filter(v=>!v.secret).map(v=>v.id));
 for(const id of new Set(shots.map(a=>a.v))){
  const frames=shots.filter(a=>a.v===id);
  const lift=frames.at(-1).up-frames[0].up;
  if(id==="bay")assert.ok(lift < -3);
  if(id==="shore")assert.ok(lift > 6);
  if(id==="mid")assert.equal(lift,0);
  if(id==="desert")assert.ok(lift>0 && lift<1);
  assert.ok(frames.at(-1).s-frames[0].s>30,id);
  if(['pier','summit','denver'].includes(id))assert.ok(frames.some(a=>Math.abs(a.slide)>.7));
  if(['bay','mid','shore','desert'].includes(id))assert.ok(frames.every(a=>a.duel))
 }
 assert.deepEqual([...new Set(shots.map(a=>a.car))],['kpgc10','kpgc110','dr30','r31',false,'r32','r33','r34','ztune']);
 assert.ok(labels.has('THE GARAGE'));
 button.clientWidth=1440;button.clientHeight=900
}
reel.play(false);pending(10);reel.stop();assert.equal(pending,null);assert.equal(ended,2);
console.log('Intro timing, nine venues, R34, garage, replay and cancellation passed');
// Complete every regular and secret event, then individually remove each goal.
const saves=require('../src/saves'),s=NS.blank(),C=NS.Career;
s.legacyTrials={};s.pierMedals={};
assert.equal(NS.mastery(s).count,0);
s.film=2;assert.equal(NS.opening(s,0).film,0);
s.owned.push(0,1);s.film=1;assert.equal(NS.opening(s,1).film,1);
s.owned.push(3,4,5);s.film=2;
const car=NS.models[2];
assert.ok(!C.fit(s,car,'decal',4));
s.chapter=2;assert.ok(C.fit(s,car,'decal',4));assert.ok(!C.fit(s,car,'livery',1));
s.chapter=6;assert.ok(C.fit(s,car,'livery',1));
s.star=2;s.active=4;
for(const v of NS.venues){
 if(v.secret)s.owned.push(v.car);
 for(const e of v.events){
  if(v.secret)s.records[e.key]={car:v.car,value:e.medals[2]};
  else{
   s.wins[e.key]=1;
   if(v.id==='pier')s.pierMedals[e.id]=3;
   else if(e.mode==='drift')s.records[e.key]={car:2,value:C.tiers(e)[2]}
  }
 }
}
assert.equal(NS.mastery(s).count,80);
for(const v of NS.venues)for(const e of v.events){
 const copy=structuredClone(s);
 if(v.secret)copy.records[e.key].value=e.medals[1];
 else if(v.id==='pier')copy.pierMedals[e.id]=2;
 else if(e.mode==='drift')copy.records[e.key].value--;
 else delete copy.wins[e.key];
 assert.equal(NS.mastery(copy).count,79,e.key);
 assert.equal(NS.opening(copy,0).star,null,e.key)
}
assert.equal(NS.mastery({...s,practicePier:['duel']}).complete,false);
const saved=saves.driver('Player one',s).save;
assert.equal(saved.film,2);
assert.equal(NS.opening(saved,1).star,null);
assert.equal(NS.opening(saved,2).star,null);
for(let film=0;film<3;film++){
 shots.length=0;labels.clear();
 const options=NS.opening({...saved,film},0);
 assert.equal(options.star.custom.livery,'labz');
 assert.equal(options.star.custom.decal,'labz');
 reel.play(false,options);
 for(let i=1;pending&&i<300;i++)pending(i*120);
 assert.equal(shots[0].special,true);
 assert.equal(shots.at(-1).special,true);
 assert.ok(labels.has('PLAYER 01    /    R32'));
 assert.equal(s.active,4)
}
console.log('Three films, Player 1 build, slot isolation, all 80 completion gates and Labz unlocks passed');
