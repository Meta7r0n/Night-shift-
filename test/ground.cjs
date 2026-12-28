'use strict';
// A road painted with two independent gradients makes a stretched
// texture detectable even when every pixel still has a valid color.
const assert=require('node:assert/strict');
const {raster,pyramid}=require('../src/ground.js');
const {venues}=require('../src/engine.js');
const data=new Uint8ClampedArray(768*1024*4);
for(let y=0,i=0;y<1024;y++)for(let x=0;x<768;x++){
 data[i++]=Math.floor(x/3);data[i++]=y&255;data[i++]=190;data[i++]=255
}
const levels=pyramid({data,width:768,height:1024});
const {sin,cos,abs}=Math;
let checked=0;
// Compare to an independent ray/plane intersection for every foreground
// sample. Force both signs of yaw, either near corner behind the camera,
// changes of road grade, a negative station and wraps of the gravel tile.
for(const [w,h] of [[360,611],[522,293]])for(const yaw of [-.42,-.25,0,.25,.42]){
 const dst=new Uint32Array(w*h),rgba=new Uint8Array(dst.buffer),f=Math.min(h*1.03,w*.83);
 const u=cos(yaw),v=sin(yaw),edge=4.74,cx=w/2,hz=h*.398;
 for(const offset of [-2.45,2.45])for(const rise of [-.055,.04]){
  const base=offset>0?2352.75:-3.51;
  const rows=Array.from({length:24},(_,j)=>{
   const d=2*j-10.67;
   return {x:-offset*u-d*v,y:2.77+d*rise,z:-offset*v+d*u,u,v,s:base+d}
  });
  raster(dst,w,h,cx,hz,f,f,rows,edge,levels);
  for(let y=Math.floor(.67*h);y<h;y+=2)for(let x=2;x<w;x+=5){
   const rx=(x+.5-cx)/f,ry=(y+.5-hz)/f;
   const depth=2.77/(ry-rise*(u-rx*v)),s=base+depth*(u-rx*v);
   const lateral=offset+depth*(rx*u+v);
   if(abs(lateral)>edge-.02)continue;
   const i=(y*w+x)*4;
   assert.equal(rgba[i+3],255,'gap in road');
   assert.equal(rgba[i+2],190,'color bleed');
   const tx=(lateral+edge)*384/edge,ty=((-s*32)%256+256)%256;
   assert.ok(abs(rgba[i]-tx/3)<2,'lateral stretching');
   if(ty>6&&ty<250)assert.ok(abs(rgba[i+1]-ty)<2,'vertical stretching');
   checked++
  }
 }
}
// Recreate the game's chase camera at the reported turn, the following
// reversal, crests, lap seams, and two paved hairpins. Move the camera
// in sub-segment increments to catch intermittent tears.
const w=180,h=305,dst=new Uint32Array(w*h);
let frames=0;
for(const [site,id,start] of [
 ...venues.filter(v=>v.events.some(e=>e.loop)).map(v=>[v.id,'loop',v.events.find(e=>e.loop).route.lap-5]),
 ['rally','crown',2348],['rally','crown',2444],['rally','crown',2237],
 ['rally','fern',46],['rally','creek',250],['rally','timber',125],
 ['fuji','drift',520],['fuji','drift',1080],['bay','drift',530],['woods','drift',1110],
 ['desert','sprint',1034],['desert','drift',3390],['trophy','dust',85],
 ['trophy','lake',387],['trophy','wash',200],['trophy','spine',3100],
 ['denver','divide',1355],['denver','divide',2500]
]){
 const e=venues.find(a=>a.id===site).events.find(a=>a.id===id);
 const route=e.route,backcountry=['rally','woods','desert','trophy'].includes(site),fuji=site==='fuji',alpine=fuji||site==='denver';
 const edge=e.tier?6.38-.41*e.tier:fuji?5.38:7.6;
 const step=backcountry||alpine?2:4,f=w*1.061*(backcountry?.78:alpine?.932:1);
 for(const wide of [false,true])for(const dir of [-1,1])for(let j=0;j<24;j++){
  const s=start+j*.47,p=route.at(s),off=dir*1.6;
  const angle=p.a+.38*(route.heading(s+(backcountry||alpine?15:22))-p.a)+dir*.018;
  const sn=sin(angle),cs=cos(angle),dist=4.85+(backcountry?.84:0)+(wide?1.54:0);
  const lift=1.94+(backcountry?.83:0)+(wide?1.12:0);
  const y0=p.y+lift-(p.y-route.height(s-dist))*.77;
  const rows=[];
  for(let k=Math.floor((s-dist-1)/step)*step-6;k<s+32;k+=step){
   const a=route.at(k),dx=a.x-p.x,dz=a.z-p.z;
   rows.push({s:k,x:dx*cs-dz*sn-off,z:dx*sn+dz*cs+dist,y:y0-a.y,
    u:a.cos*cs+a.sin*sn,v:a.cos*sn-a.sin*cs})
  }
  raster(dst,w,h,w/2,h*.398,f,f,rows,edge,levels);
  for(let y=200;y<h;y++)assert.ok(dst[y*w+w/2],id+' foreground gap at '+s);
  frames++
 }
}
console.log('Verified',checked,'perspective samples and',frames,'moving chase views.');
