'use strict';
const assert=require('node:assert/strict'),NS=require('../src/engine.js'),F=require('../src/flyover.js');
let count=0,trials=0;
for(const v of NS.venues)for(const e of v.events){
 const r=new NS.Race(v.car??2,e.id,v.id),length=F.duration(r);
 count++;
 assert.ok(F.eligible(r,false,false));
 assert.ok(!F.eligible(r,true,false)&&!F.eligible(r,false,true));
 assert.equal(length,v.secret?9.6:7.5);
 const snapshot=()=>JSON.stringify([r.t,r.s,r.ai,r.yard,r.checks,r.gateIndex,r.lap,r.cues]);
 const before=snapshot();
 for(let i=0;i<=length*60;i++){
  const {camera,index,fade,shade,label,detail}=F.shot(r,i/60);
  assert.ok(label&&detail&&!/undefined|Infinity|NaN/.test(label+detail),e.key);
  const {lot,...values}=camera;
  assert.ok(Object.values(values).every(Number.isFinite),e.key);
  if(lot)assert.ok(lot.p>=0&&lot.p<=1);
  assert.ok(camera.s>=0&&camera.s<(e.loop||r.rally?r.route.lap:r.target),e.key);
  assert.ok(fade>=0&&fade<=1&&shade>=0&&shade<=1);
  if(index===2)assert.equal(camera.s,0)
 }
 const middle=F.shot(r,length/2),last=F.shot(r,length);
 if(v.id==='bay')assert.equal(middle.label,r.drag?'Finish line':'Tunnel entry');
 if(v.secret){
  trials++;
  assert.match(last.detail,/Gold/);
  assert.ok(last.detail.includes(String(Number(e.medals[2].toFixed(2)))));
  if(r.checks.length)assert.ok(Math.abs(middle.camera.s-r.checks[1].s)<45);
  if(r.rally)assert.ok(Math.abs(middle.camera.s-r.route.jumps[0])<32);
  if(r.yard)assert.ok(F.shot(r,1).camera.lot.overview&&!middle.camera.lot.overview);
  if(r.mode==='pursuit')assert.ok(middle.camera.lead<=e.goal&&middle.camera.lead>=6)
 }else assert.equal(last.detail,e.target);
 assert.ok(Object.values(last.camera).every(x=>x===0));
 assert.equal(snapshot(),before)
}
for(const id of NS.demoRoutes)assert.ok(!F.eligible(NS.testDrive(2,id,{}),false,false));
console.log(count,'events including',trials,'trials passed timing, goal, camera, isolation and bypass checks');
