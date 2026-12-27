'use strict';
const assert=require('node:assert/strict');
const NS=require('../src/engine.js');
function run(id,tier,smart){
 const v=NS.venues.find(v=>v.id===id),e=v.events[tier-1],r=new NS.Race(v.car,e.id,id);
 let peak=0,min=Infinity,max=0;
 for(let i=0;i<24000&&!r.done;i++){
  const a=r.ai[0];
  let f=r.route.curve(r.s+11)*r.v*r.v*(r.fuji?.17:.29)-r.x*1.7-r.vx*.5;
  let safe=99;
  if(r.manual){
   if(r.lowGear&&smart)r.shift(-1);else if(r.rpm>.86)r.shift();
   if(smart)for(let j=0;j<85;j+=5)safe=Math.min(safe,Math.sqrt(24/Math.abs(r.route.curve(r.s+j))+j*25))
  }else{
   f+=a.x*1.6;
   peak=Math.max(peak,a.v);min=Math.min(min,a.s-r.s);max=Math.max(max,a.s-r.s)
  }
  r.tick(1/120,{gas:true,left:f<-.4,right:f>.4,brake:r.v>safe})
 }
 assert.ok(r.done);
 if(!smart)return r;
 if(r.manual){
  assert.ok(r.clean===4&&!r.failed&&!r.penalty);
  assert.ok(r.route.height(r.target)-r.route.height(0)>r.target*.12)
 }else{
  assert.ok(min>=6&&max<=e.goal&&peak*3.6>200);
  assert.ok(!r.penalty&&r.value<=100)
 }
 assert.equal(NS.medal(e,r.value),3,e.label+' '+r.value);
 console.log(e.label,r.value.toFixed(2),r.manual?"s":"pts",r.manual?'clean':Math.round(peak*3.6)+' km/h lead')
}
for(const id of ['hill','pursuit'])for(let i=1;i<=4;i++)run(id,i,true);
const late=run('hill',4,false);
assert.equal(late.failed,'Missed split 4');
const s=NS.blank();NS.reward(s,late);assert.equal(s.credits,1200);assert.equal(s.finishes,0);
const climb=new NS.Race(28,'run1','hill');
climb.contact(1,.8);assert.equal(climb.penalty,2.5);
