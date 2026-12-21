'use strict';
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {models}=require('../src/engine.js');
const Finish=require('../src/finish.js');
const hashes=new Set();
// Nominal length, body width (without mirrors), roof height, axle spacing.
// Check the finished vertices including wheel arches, aero and exhausts so a
// trim change cannot silently alter the proportions. Values in millimetres.
const dimensions=[
 [4330,1665,1370,2570],[4460,1695,1380,2610],[4545,1755,1340,2615],
 [4675,1780,1360,2720],[4600,1780,1360,2665],[4710,1895,1370,2780],
 [4545,1755,1340,2615],[4675,1830,1330,2720],[4600,1810,1340,2665],
 [4700,1895,1370,2780],
 [4400,1670,1535,2535],[4100,1495,1435,2390],[4460,1625,1380,2610],
 [4600,1625,1370,2615],[4595,1665,1360,2615],[4660,1690,1365,2615],
 [4580,1695,1340,2615],[4650,1695,1385,2535],[4595,1665,1335,2615],
 [4660,1690,1340,2615],[4545,1755,1280,2615],[4600,1745,1355,2615],
 [4600,1625,1425,2615],[4365,1770,1390,2520],[4560,2030,1730,2600],
 [4625,1770,1300,2610],[4280,1620,1495,2455],[3695,1535,1420,2285],[4450,1690,1295,2465],[4465,1740,1425,2540],[4424,1620,1415,2456],[4415,1740,1425,2540],[4650,1890,1270,2750],[4370,1690,1470,2470],[3930,1480,1390,2420],[4370,1690,1340,2470],[4350,1690,1395,2520],[4200,1880,1250,2550],[4340,1690,1395,2520],[4300,1600,1400,2455],[4405,1730,1410,2525],[5010,2000,1200,2840]
];
function checkBody(g,name){
 let front=-Infinity,back=Infinity,top=-Infinity,bottom=Infinity,left=Infinity,right=-Infinity;
 const axles=new Set(),V=g.V;
 for(let j=0;j<V.length;j+=7){
  const x=V[j],y=V[j+1],z=V[j+2];
  front=Math.max(front,z);back=Math.min(back,z);
  top=Math.max(top,y);bottom=Math.min(bottom,y);
  if(y<.8){left=Math.min(left,x);right=Math.max(right,x)}
  if(V[j+6])axles.add(V[j+6]);
 }
 const wheels=[...axles].sort((a,b)=>a-b);
 assert.equal(wheels.length,2,name+' axle count');
 assert.ok(Math.abs(bottom)<.001,name+' tyre contact');
 const actual=[front-back,right-left,top-bottom,wheels[1]-wheels[0]].map(n=>n*1000);
 const labels=['length','width','height','wheelbase'];
 dimensions[g.id].forEach((mm,i)=>{
  assert.ok(Math.abs(actual[i]-mm)<1,name+' '+labels[i]+': '+actual[i]+' expected '+mm+' mm');
 });
 assert.equal(g.lamps.length,2,name+' headlamp pair');
 for(const pair of [g.lights,g.lamps]){
  assert.ok(pair.flat().every(Number.isFinite));
  assert.ok(Math.abs(pair.reduce((a,b)=>a+b[0],0))<.001,name+' lamp symmetry');
 }
}
function render(m,geo,level,angle,night,brake=false,spin=0,sun=false){
 const p={angle,level,night,brake,spin,sun,grade:sun?.07:0,ox:0,oy:night?1.79:1.76,oz:night?7.19:9.24,pivot:night?1.6:geo.L/2,
  cx:430,cy:267,f:night?585:755,ss:1,s:18};
 const result=Finish.draw(m,p);
 assert.ok(result&&result.w>50&&result.h>60);
 let opaque=0;
 for(const px of result.rgba)if(px>>>24)opaque++;
 assert.ok(opaque>result.w*result.h*.26,m.nick+' has too little visible bodywork');
 assert.ok(opaque<result.w*result.h*.99,m.nick+' overflow');
 return crypto.createHash('sha256').update(result.rgba).digest('hex')
}
for(const m of models){
 let last=0;
 for(const level of [0,1,2]){
  const g=Finish.model(m.id,level);
  assert.equal(g.g,m.family);
  assert.ok(g.V.every(Number.isFinite));
  checkBody(g,m.nick+' level '+level);
  assert.ok(g.T.length%4===0&&g.V.length%7===0);
  for(let k=0;k<g.T.length;k++)assert.ok(g.T[k]<(k%4===3?20:g.V.length/7));
  assert.equal(g.lights.length,4);
  assert.ok(m.id===41?g.pipes.length===0:g.pipes.length>=1);
  assert.ok(g.T.length>last);last=g.T.length;
  assert.equal(g.parts.at(-1).to,g.T.length);
  assert.equal(g.parts.at(-1).hi,g.V.length);
  if(level===2){
   for(let i=0;i<12;i++){
    let digest=render(m,g,level,i*Math.PI/6,false);
    assert.ok(!hashes.has(digest),'Duplicate garage view for '+m.nick);hashes.add(digest)
   }
  }else{
   for(const angle of [-.72,0,.72])render(m,g,level,angle,true);
   const day=render(m,g,level,0,false,false,0,true);
   if(m.secret&&m.id<=31)assert.notEqual(day,render({...m,gold:'Test'},g,level,0,false,false,0,true),'Gold livery visible at speed');
   assert.notEqual(day,render(m,g,level,0,false,true,0,true),'Daytime brake lamps');
   assert.notEqual(day,render(m,g,level,0,false),'Daytime paint and pitch');
   if(level===1){
    assert.notEqual(render(m,g,1,0,true),render(m,g,1,0,true,true),'Brake lights');
    assert.notEqual(render(m,g,1,.56,true),render(m,g,1,.56,true,false,.55),'Wheel rotation')
   }
  }
 }
 console.log(m.nick,last/4,'triangles at garage detail')
}
console.log('Passed dimensions, geometry, rotation, visible pixels, lighting and wheel checks for '+models.length+' cars.');
