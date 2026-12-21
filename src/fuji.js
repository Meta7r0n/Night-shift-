'use strict';
// Daylight scenery. Only the far mountains are a panorama. The road, cliff
// face, plants, shadows and safety equipment all use the track projection.
const Fuji=(()=>{
 const {sin,cos,PI}=Math,{canvas}=Chassis,{clamp}=NS;
 const vista=document.getElementById('fujiView');
 let dry,mirror,finish,trees=[],brush=[],turns=[],badges=[];
 function prepare(sign){
  if(dry)return;
  let seed=73519;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  dry=canvas(768,1024);
  const g=dry.getContext('2d'),im=g.createImageData(768,1024);
  const grooves=Array.from({length:768},()=>rnd()*6);
  for(let y=0,k=0;y<1024;y++)for(let x=0;x<768;x++){
   const track=sin(x*.032+.12*cos(y*.01227));
   let v=102+rnd()*33+grooves[x]-track*6+sin(x*.067)*3+cos((x+y)*.01227)*2;
   if(rnd()<.052)v+=rnd()*61-31;
   im.data[k++]=v-5;im.data[k++]=v;im.data[k++]=v+4;im.data[k++]=255
  }
  g.putImageData(im,0,0);
  for(let i=0;i<8;i++){
   const shrub=i>=5,img=canvas(256,shrub?120:440),p=img.getContext('2d');
   const cedar=i<3,summer=i%2;
   const palette=summer?['#102e2b','#194b33','#32723d','#619540','#9ebc54','#cad858']:['#0c2833','#103b37','#1b5840','#327440','#69a243','#aad35e'];
   if(!shrub){
    p.fillStyle='#44382b';p.fillRect(121,64,14,375);
    p.fillStyle='#9b845f';p.fillRect(121,64,4,375);
   }
   function leaves(x,y,R){
    for(let j=0;j<76;j++){
     const a=rnd()*PI*2,r=Math.sqrt(rnd())*R,dx=cos(a)*r,dy=sin(a)*r*.72;
     const sun=clamp(Math.floor(1.15-1.35*(dy+dx*.53)/R+rnd()*2.65),0,5);
     p.fillStyle=palette[sun];p.beginPath();p.arc(x+dx,y+dy,R*(.064+.21*rnd()),0,PI*2);p.fill()
    }
   }
   if(cedar){
    for(let j=0;j<27;j++){
     const y=342-j*12.2,L=(28-j)*3.03+8;
     for(const side of [-1,1]){
      p.fillStyle=palette[1];p.beginPath();p.moveTo(128,y-33);p.lineTo(128+side*L,y+23);p.lineTo(128,y+37);p.fill();
      for(let q=0;q<4;q++)leaves(128+side*L*q*.28,y+q*6-7,L*.27+4)
     }
    }
   }else if(!shrub){
    for(let j=0;j<27;j++)leaves(128+(rnd()-.5)*129,269-j*7,40+rnd()*22)
   }else for(let j=0;j<19;j++)leaves(39+rnd()*179,57+rnd()*33,29+rnd()*26);
   (shrub?brush:trees).push(img)
  }
  for(const dir of [-1,1]){
   const img=canvas(124,124),p=img.getContext('2d');
   p.translate(62,62);p.rotate(PI/4);p.fillStyle='#26303b';p.fillRect(-43,-43,86,86);
   p.fillStyle='#ffd031';p.fillRect(-39,-39,78,78);p.rotate(-PI/4);
   p.scale(dir,1);p.lineWidth=13;p.strokeStyle='#20262d';p.beginPath();
   p.moveTo(-14,-32);p.lineTo(17,0);p.lineTo(-14,32);p.stroke();turns.push(img)
  }
  mirror=canvas(140,140);
  const m=mirror.getContext('2d');m.beginPath();m.arc(70,70,68,0,PI*2);m.fillStyle='#ee581c';m.fill();
  m.beginPath();m.arc(70,70,59,0,PI*2);m.clip();
  const sky=m.createLinearGradient(0,0,0,140);
  ['#1982bf','#c9ebfc','#b6d0d8','#47535d'].forEach((v,j)=>sky.addColorStop(j/3,v));
  m.fillStyle=sky;m.fillRect(0,0,140,140);m.fillStyle='#22533b';
  m.beginPath();m.moveTo(0,27);m.lineTo(80,72);m.lineTo(140,6);m.lineTo(140,90);m.lineTo(0,92);m.fill();
  m.fillStyle='#f8f2d7';m.beginPath();m.moveTo(20,129);m.quadraticCurveTo(27,81,87,70);m.quadraticCurveTo(36,85,40,132);m.fill();
  m.fillStyle='#ffffff99';m.beginPath();m.ellipse(38,32,29,8,-.72,0,PI*2);m.fill();
  for(let j=0;j<=6;j++){
   const img=canvas(320,190),p=img.getContext('2d');
   p.fillStyle='#f6f4dc';p.fillRect(0,0,320,190);p.fillStyle='#136497';p.fillRect(6,6,308,178);
   p.fillStyle='#fff';p.textAlign='center';p.font='bold 86px sans-serif';p.fillText(j?'0'+j:'FUJI',160,98);
   p.font='bold 33px sans-serif';p.fillText(j?'HAIRPIN':'SKYLINE',160,153);
   badges.push(img)
  }
  finish=sign('FINISH','F U J I    S K Y L I N E','#fff','#0b5688',true)
 }
 function scene({c,w,h,hz,camAngle,r,sign,box,stripe,poly,line,billboard,slice}){
  prepare(sign);
  const pins=r.route.hairpins||[];
  const W=Math.max(w*1.54,h*2.16),H=W/3;
  // The camera pans between the slopes and lake. Keep the peak well above the rail.
  const pan=clamp(.576*W-w*(.65-.34*sin(camAngle*.92)),0,W-w);
  const top=Math.min(0,hz-H*.59);
  c.fillStyle='#296148';c.fillRect(0,0,w,h);
  if(vista.naturalWidth)c.drawImage(vista,-pan,top,W,H);
  else{c.fillStyle='#77ccfa';c.fillRect(0,0,w,hz)}
  function side(s){
   let side=-1;
   for(const [start,end] of pins){if(s<(start+end)*.5)break;side*=-1}
   return side
  }
  const forest=s=>!r.drag&&(s>620&&s<850||s>1710&&s<1910||s>2950&&s<3180||s>3890);
  const crest=s=>{
   const height=1.45+Math.min(1,Math.abs(1.3*sin(s*.013)))*3.6+sin(s*.113)*.58;
   for(const [start,end] of pins){
    const distance=Math.abs(s-(start+end)*.5);
    if(distance<32)return height*(.5-.5*cos(PI*distance/32))
   }
   return height
  };
  function treesAt(a,i){
   if(a.z>215||a.z<2)return;
   const j=Math.abs(i*13)%41,s=a.s,t=side(s);
   if(i%7===0)billboard(brush[j%3],a,-t*7.72,-1.63,4.8,2.49);
   if(i%2===0&&a.z>35)billboard(brush[j%3],a,t*9,crest(s)-4.3,8.3,5.2);
   if(i%3===0&&crest(s)>1.19){
    const height=9+j%10;
    billboard(trees[j%5],a,t*(9.6+j%5),crest(s)-1.2,height*(j%5>=3?.71:.49),height);
    if(forest(s))billboard(trees[(j+1)%5],a,-t*(10+j%4),-4,height*.53,height)
   }
   if(i%2===0&&a.z<100)billboard(brush[j%3],a,t*8,crest(s)-1.45,5.4,2.63);
   if(i%4===0&&j%7<3)billboard(trees[j%5],a,-t*11.5,-12,6,11+j%6)
  }
  // Expose the hillside under the far side of a switchback, behind the near road.
  function foundation(a,b){
   for(const t of [-1,1]){
    const p=a.p(t*6.12),q=b.p(t*6.12);
    if(p.z<=1||q.z<=1)continue;
    poly('#355c3c',p,q,b.p(t*7.6,-9),a.p(t*7.6,-9));
    poly('#163f36',a.p(t*6.12,-.5),b.p(t*6.12,-.5),b.p(t*7.6,-12),a.p(t*7.6,-12))
   }
  }
  function asphalt(a,b,i,bend){
   const s=a.s,t=side(s);
   const warn=pins.some(([u])=>s>=u-72&&s<u-8);
   if(warn&&i%3!==0)box(a,b,-4.81,4.81,'#ca4022ac');
   if(Math.abs(bend)>.018)box(a,b,-4.82,4.82,'#b8412250');
   box(a,b,-.082,.082,'#ffb329');
   if(i%6===0)box(a,slice(s+.32),-.103,.103,'#ffdb58');
   for(const dir of [-1,1]){
    box(a,b,dir*4.72,dir*4.88,'#fffcef');
    box(a,b,dir*4.99,dir*5.36,'#b6b3a7');
    box(a,b,dir*5.36,dir*6.17,'#719742');
    if(i%3===0)line('#545b58',a.scale*.035,a.p(4.99*dir),a.p(5.32*dir));
    if(Math.abs(bend)>.01){
     const off=(j)=>Math.sign(bend)*1.26+dir*.85+sin(j*.075)*.22;
     poly('#34333752',a.p(off(s)),b.p(off(b.s)),b.p(off(b.s)+.21),a.p(off(s)+.21))
    }
   }
   if(a.z<85){
    // Tree shade and the guardrail shadow follow the road in world space.
    const shade=z=>t*(4.85-(forest(z)?4.7:1.4)-1.05*sin(z*.16)-1.18*cos(z*.36));
    poly('#09234148',a.p(t*5.2),b.p(t*5.2),b.p(shade(b.s)),a.p(shade(s)));
    if(i%2===0)poly('#0a26443a',a.p(shade(s)),b.p(shade(b.s)),b.p(shade(b.s)-t*(.4+sin(s)*.72)));
    stripe(a,b,-5.18,0,.13,'#303a3f');
    box(a,b,-4.59,-4.36,'#14233755')
   }
  }
  function rock(a,b,t,i){
   // Taper the rock into a low shoulder at the turnaround.
   const A=crest(a.s),B=crest(b.s),x=5.47*t;
   const shade=t>0;
   const left=a.p(x),right=b.p(x);
   const peak=a.p(t*7.36,A),end=b.p(t*7.36,B);
   poly(shade?'#525956':'#858276',left,right,end,peak);
   const retaining=forest(a.s)||Math.floor(a.s/168)%3===1;
   if(retaining){
    for(let j=1;j<5;j++){
     let f=j/5;
     line('#22333792',a.scale*.035,a.p(x+t*1.89*f,A*f),b.p(x+t*1.89*f,B*f))
    }
    line('#212b2c8a',a.scale*.04,left,peak);
    line('#d2ccad75',a.scale*.052,peak,end)
   }else{
    const edge=(z,u)=>z.p(t*(5.47+1.89*u+.22*sin(z.s*1.8+u)*sin(u*PI)),crest(z.s)*u);
    const palette=shade?['#39494b','#484e4a','#4d5957','#505855','#39413c']:['#868375','#736f63','#858372','#757363','#95917d'];
    for(let j=0;j<4;j++){
     const lo=j*.25,hi=lo+.25,u=edge(a,lo),v=edge(b,lo),y=edge(a,hi),z=edge(b,hi);
     const k=Math.abs(Math.floor(167*sin(i*6.731+j*1.834)));
     poly(palette[k%5],u,v,y);poly(palette[(k+2)%5],v,z,y)
    }
   }
   if(i%2===0&&A>1&&Math.abs(sin(i*.6))>.3)billboard(brush[Math.abs(i)%3],a,t*7.72,A-.92,3.7,1.59);
   if(i%3===0&&i%7<3)billboard(brush[Math.abs(i)%3],a,t*5.96,.04,1.54,.72);
   if(A<2)rail(a,b,t,i);
   if(a.z<39&&A>1.8)for(let j=0;j<4;j++){
    const u=.14+.22*j;
    line('#35382648',a.scale*.029,a.p(t*(5.47+u*1.89),A*u),b.p(t*(5.47+u*1.89),B*u))
   }
   stripe(a,b,x,0,.22,'#666e70');stripe(a,b,x,.22,.065,'#d9d4bf')
  }
  function rail(a,b,t,i){
   const x=5.27*t;

   if(i%2===0){
    line('#687477',a.scale*.168,a.p(x),a.p(x,.82));
    line('#ecead9',a.scale*.075,a.p(x-t*.046),a.p(x-t*.046,.85))
   }
   stripe(a,b,x,.41,.39,'#7d929b');
   stripe(a,b,x,.48,.13,'#e8e9e3');stripe(a,b,x,.67,.14,'#fffdf2');
   if(i%4===0){
    const p=a.p(x,1.03);
    line('#485664',p.k*.081,a.p(x,.71),p);line('#f9a623',p.k*.166,p,a.p(x,1.16))
   }
  }
  const hasPole=s=>s>0&&s<r.target-25&&crest(s)>1.3;
  function pole(a,t){
   const x=t*6.38,p=a.p(x);
   if(p.z<1)return;
   line('#3e423f',p.k*.19,p,a.p(x,9.36));
   line('#aea695',p.k*.05,a.p(x-.04),a.p(x-.04,9.36));
   line('#40454b',p.k*.107,a.p(x-1,8.85),a.p(x+1,8.85));
   if(!hasPole(a.s+40)||side(a.s+40)!==t)return;
   for(let j of [-1,0,1]){
    const u=x+.81*j;
    line('#28343e',p.k*.11,a.p(u,8.85),a.p(u,9.18));
    for(let k=0;k<4;k++){
     const v=slice(a.s+k*10),z=slice(a.s+(k+1)*10);
     if(v.z>1&&z.z>1)line('#193040',v.scale*.023,v.p(u,9.18-.76*sin(k*PI/4)),z.p(u,9.18-.76*sin((k+1)*PI/4)))
    }
   }
  }
  function segment(a,b,i,bend){
   const s=a.s,t=side(s);
   if(a.z>234)return;
   for(const dir of [-1,1]){
    if(dir===1&&!r.drag&&r.venue.turnout?.open(s))continue;
    const off=dir*5.21,p=a.p(off);
    if(p.z<.48||b.p(off).z<.48)continue;
    if(dir===t)rock(a,b,t,i);else rail(a,b,dir,i);
    if(Math.sign(bend)===-dir&&Math.abs(bend)>.009&&i%5===0){
     line('#465364',p.k*.07,a.p(off,.6),a.p(off,1.52));
     billboard(turns[dir<0?1:0],a,off,1.1,1.12,1.12)
    }
    if(dir===t&&s%40===0&&hasPole(s))pole(a,t);

    const idx=pins.findIndex(([start])=>s===start-48);
    if((s===28||idx!==-1)&&dir===t){
     line('#556a78',p.k*.106,a.p(off),a.p(off,3.15));
     billboard(badges[idx+1],a,off*.915,1.69,2.16,1.32)
    }
    if(dir===t&&pins.some(([start])=>s===start-6)){
     line('#e75319',p.k*.124,a.p(off),a.p(off,2.6));billboard(mirror,a,off,2.16,1.07,1.07)
    }
    if(s===r.target)line('#344654',p.k*.204,a.p(off),a.p(off,6))
   }
   if(s===r.target)billboard(finish,a,0,4.48,10.71,1.79)
  }
  return {treesAt,segment,asphalt,dry,foundation,turns}
 }
 return {scene}
})();
