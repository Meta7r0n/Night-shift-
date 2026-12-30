'use strict';
// Shared perspective transform for road, skyline, scenery, vehicles and effects.
const City=(()=>{
 const {mix,clamp}=NS,{halo,canvas}=Chassis;
 const sky=document.querySelector('#sky img');
 let c,w,h,tex,seed=1357,facades=[],signals={},arrows=[],puffs=[],skids=[],marking=false,lastTime=-9;
 const cyan='59,196,255',pink='255,57,143',amber='255,164,74',ice='159,219,255',red='255,30,51',green='184,255,28';
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function rgba(col,a){return 'rgba('+col+','+a+')'}
 function poly(color,...p){
  c.fillStyle=color;c.beginPath();c.moveTo(p[0].x,p[0].y);
  for(let i=1;i<p.length;i++)c.lineTo(p[i].x,p[i].y);c.closePath();c.fill()
 }
 function line(color,size,...pts){
  c.strokeStyle=color;c.lineWidth=Math.max(.48,size);c.beginPath();c.moveTo(pts[0].x,pts[0].y);
  for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);c.stroke()
 }
 const box=(a,b,lo,hi,col)=>poly(col,a.p(lo),a.p(hi),b.p(hi),b.p(lo));
 const stripe=(a,b,x,y,size,col)=>poly(col,a.p(x,y),a.p(x,y+size),b.p(x,y+size),b.p(x,y));
 function sign(text,sub,color='#dfff43',bg='#08141e',gate=false){
  const img=canvas(768,128),g=img.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,768,128);g.fillStyle=color;g.fillRect(0,0,768,5);g.fillRect(0,123,768,5);
  g.textAlign='center';g.font='italic 900 '+(sub?68:82)+'px sans-serif';g.fillText(text,384,sub?77:94,555);
  if(sub){g.font='bold 24px sans-serif';g.fillText(sub,384,110,580)}
  if(gate){
   for(let t of [0,688])for(let i=0;i<4;i++)for(let j=0;j<6;j++)if((i+j)%2===0)g.fillRect(t+i*20,4+j*20,20,20)
  }else for(let t of [0,672])for(let i=0;i<3;i++){
   g.beginPath();let x=t+12+i*22;g.moveTo(x+30,29);g.lineTo(x+47,29);g.lineTo(x+17,99);g.lineTo(x,99);g.fill()
  }return img
 }
 function prepare(){
  if(tex)return;
  seed=90817;tex=canvas(768,1024);
  let g=tex.getContext('2d'),img=g.createImageData(tex.width,tex.height),p=img.data;
  const streak=Array.from({length:768},()=>random()*4);
  for(let y=0,i=0;y<1024;y++)for(let x=0;x<768;x++){
   let a=x/768,b=y/1024,shine=Math.sin(a*26+Math.sin(b*12)*.05);
   let r=(random()-.5)*19+streak[x]+4*shine+3*Math.cos(13*a+1.8*Math.sin(b*6.28))+random()*random()*9;
   if(Math.abs(Math.abs(a*3%1-.5)-.165)<.077)r-=4;
   p[i++]=18+r;p[i++]=24+r;p[i++]=36+r*1.12;p[i++]=255
  }g.putImageData(img,0,0);
  for(let i=0;i<3000;i++){g.fillStyle=random()<.5?'#adbde830':'#02061059';g.fillRect(random()*768,random()*1024,random()*2+.1,random()*7)}
  for(let i=0;i<4;i++){g.fillStyle='#080d1670';g.fillRect(0,i*256,768,2);g.fillStyle='#899ad83c';g.fillRect(0,i*256+2,768,1)}
  for(let i=0;i<8;i++){
   const im=canvas(180,420),q=im.getContext('2d');
   q.fillStyle=['#0a1527','#0d1429','#10182b','#101929'][i%4];q.fillRect(0,0,180,420);
   const color=[ice,amber,cyan,pink][i%4];
   for(let row=0;row<38;row++){
    const bright=random(),spacing=(i%3+1)*6;
    q.fillStyle='#26345290';q.fillRect(0,row*11+1,180,1);
    for(let j=3;j<180-spacing;j+=spacing){
     if(random()>.18+bright*.7)continue;
     q.fillStyle=rgba(random()>.6?ice:color,.09+random()**2*.88);q.fillRect(j,3+row*11,spacing-2,4+random()*3)
    }
   }
   q.fillStyle=rgba(color,.94);q.fillRect(0,0,180,3);
   if(i%2)for(let j=12;j<180;j+=76)q.fillRect(j,0,2,420);
   facades.push(im)
  }
  signals.mid=sign('MIDTOWN','C E N T R A L    A V E N U E','#fff','#a70853',true);
  signals.station=sign('K A N N A I','関内駅   /   STATION EAST','#f4ffff','#115d68');
  signals.market=sign('NIGHT MARKET','伊勢佐木町   /   MARKET STREET','#ffecbb','#ad1640');
  signals.metro=sign('METRO LINE','中央   /   CENTRAL DISTRICT','#e3fdff','#2b3594');
  signals.pier=sign('PIER  9','R O O F T O P    /    D R I F T','#dcff38','#080f19',true);
  for(let k=2;k<=4;k++)signals['up'+k]=sign('UP   /   '+(k===4?'ROOF':'P'+k),'R A M P     •     1 0 %','#150a29','#ce9fff');
  signals.loop=sign('LAP LINE','N I G H T S H I F T','#101621','#dcff38',true);
  signals.lap=sign('LAP LINE','P I E R   9    /    R O O F','#101621','#ffc84e',true);
  signals.roofEnd=sign('FINISH','P I E R   9    /    R O O F','#0d1420','#dcff38',true);
  signals.exit=sign('FINISH','P 1    /    P I E R    9','#0d1420','#dcff38',true);
  for(let k=1;k<=3;k++)signals['ramp'+k]=sign('DOWN   /   P'+k,'R A M P     •     1 0 %','#131720','#ffc94d');
  signals.start=sign('NIGHTSHIFT','B A Y S I D E    E X P R E S S','#dcff38','#060c19',true);
  signals.finish=sign('FINISH','Y O K O H A M A','#0b1420','#ddff44',true);
  signals.harbor=sign('BAYSIDE','Harbor Route    /    YOKOHAMA','#eaffff','#036054');
  signals.tunnel=sign('SHINKO','PORT TUNNEL   /   350 m','#eaffff','#075d55');
  signals.dash=sign('NIGHTSHIFT','','#edff84','#0a0b11');
  signals.speed=sign('MIDNIGHT  FM','1 0 1 . 5     S T E R E O','#fff','#d21264');
  signals.oil=sign('TURBO  LABS','','#fff','#1944bf');
  for(let t of [-1,1]){
   let b=canvas(84,86),q=b.getContext('2d');q.fillStyle='#0a101b';q.fillRect(0,0,84,86);
   q.translate(42,43);q.scale(t,1);q.strokeStyle='#e5ff38';q.lineWidth=18;q.shadowBlur=12;q.shadowColor='#b6ff00';
   q.beginPath();q.moveTo(-13,-32);q.lineTo(15,0);q.lineTo(-13,32);q.stroke();arrows.push(b)
  }
 }
 function init(can,quality=1,viewport=null){
  c=can.getContext('2d',{alpha:false});
  const d=viewport||can.getBoundingClientRect();
  let pixel=Math.min(window.devicePixelRatio||1,2,Math.sqrt(1780000/(d.width*d.height)))*quality;
  w=can.width=Math.max(10,Math.round(d.width*pixel));h=can.height=Math.max(10,Math.round(d.height*pixel));
  prepare();c.lineJoin='round';c.lineCap='butt';c.imageSmoothingEnabled=true
 }

 function render(r,options,dt=0){
  if(r.yard)return Yard.draw(c,w,h,r,false,options.fly?.lot);
  const fork=!options.opening&&!r.event.afterHours&&!r.drag&&!r.spur&&r.venue.turnout;
  const {curve,heading,height,at}=r.route,garage=r.garage,mid=r.region==='mid',hill=r.mode==='hill',mountain=r.region==='summit'&&!hill,coast=r.coast,day=hill||r.snow||r.fuji||coast||r.backcountry;
  const tunnel=s=>!day&&!garage&&!mid&&!mountain&&s>=1300&&s<=1650,bridge=s=>!day&&!garage&&!mid&&!mountain&&s>280&&s<812;
  const portrait=w/h<1.1;
  if(lastTime>r.t||r.spur&&r.s<2){puffs=[];skids=[];marking=false}
  lastTime=r.t;
  const wide=options.cam===1;
  let f=Math.min(h*1.19,w*1.061)*(1-r.burst*.07);
  const fly=options.fly;
  const dist=(fly?.back||0)+(portrait?4.85:5.59)+(wide?1.54:0)+(r.backcountry?.84:coast?.65:0),lift=(fly?.up||0)+(portrait?1.94:1.787)+(wide?(garage?.64:1.12):0)+(r.backcountry?.83:coast?.72:0);
  if(garage)f*=.89;
  if(day)f*=r.backcountry?(portrait?.78:.86):coast?(portrait?.84:.9):.932;
  const station=at(r.s),camAngle=station.a+(heading(r.s+(garage?9:day?15:22))-station.a)*(garage?.29:.38)+r.steer*.018;
  const sn=Math.sin(camAngle),cs=Math.cos(camAngle);
  let offset=r.x*(garage?.84:.905)-r.steer*.32-r.slide*.19;
  let cx=w*.5,hz=h*(r.backcountry?.398:coast?(portrait?.401:wide?.369:.414):portrait?.423:wide?.396:.437)+(height(r.s+10)-station.y)*f*.079;
  if(fly){offset+=fly.side;hz-=h*fly.drop}
  if(r.rally)hz+=r.bump*h*.052;
  let shake=options.shake===false||options.still?0:r.shock*h*.018;
  if(shake>0){cx+=shake*Math.sin(r.t*120);hz+=shake*Math.sin(r.t*82)}
  const x0=station.x+cs*offset-sn*dist,z0=station.z-sn*offset-cs*dist;
  const y0=station.y+lift-(station.y-height(r.s-dist))*.77;
  function slice(s){
   const m=at(s),dx=m.x-x0,dz=m.z-z0;
   let x=dx*cs-dz*sn,z=dx*sn+dz*cs,y=y0-m.y,u=m.cos*cs+m.sin*sn,v=m.cos*sn-m.sin*cs;
   return {s,x,y,z,u,v,scale:f/Math.max(.1,z),a:m.a,
    p(off,up=0){const d=z+off*v,k=f/Math.max(.14,d);return {x:cx+(x+off*u)*k,y:hz+(y-up)*k,k,z:d}}}
  }
  const step=hill||garage||r.snow||r.fuji||r.backcountry?2:4,first=Math.floor((r.s-dist-1)/step)*step,tunnelHere=tunnel(r.event.loop?r.route.local(r.s-dist):r.s-dist);
  c.fillStyle=tunnelHere?'#161325':'#10162c';c.fillRect(0,0,w,h);
  const pass=mountain&&Summit.scene({c,w,h,hz,camAngle,r,sky,sign,box,stripe,poly,line,billboard,gantry,arrows,signals,slice});
  const ridge=day&&(hill?Climb:r.snow?Alpine:r.desert?Desert:r.woods?Redwoods:coast?Coast:Fuji).scene({c,w,h,hz,camAngle,r,sign,box,stripe,poly,line,billboard,slice});
  if(!mountain&&!day){
  if(sky.complete&&sky.naturalWidth){
   let sw=Math.max(w*1.16,h*1.71),sh=sw/3;
   let sx=-(sw-w)*(.48+(garage||r.event.loop?Math.sin(camAngle)*.455:clamp(camAngle*.36,-.46,.46)));c.drawImage(sky,sx,hz-sh*.835,sw,sh)
  }
  let mist=c.createLinearGradient(0,hz-h*.19,0,hz+h*.061);
  mist.addColorStop(0,'#29123500');mist.addColorStop(.81,'#493c8270');mist.addColorStop(1,'#182343');
  c.fillStyle=mist;c.fillRect(0,hz-.19*h,w,h*.25);c.fillStyle='#182343';c.fillRect(0,hz+.06*h,w,h);
  }
  const visible=[];
  for(let i=0;i<=(r.fuji?125:92);i++){let a=slice(first+i*step);if((day||r.event.loop)&&Math.abs(a.a-camAngle)>1.63)break;if(garage&&(Math.abs(a.a-station.a)>2.12||a.s>r.s+144))break;if(a.z>1.26)visible.push(a)}
  const near=visible[0],cut=Math.min(step-.001,near.z-.89);
  visible.unshift(slice(near.s-cut));
  // Scenery repeats by station. Ground UVs and traffic keep race distance
  // across the timing line so there is no stretched row at the lap seam.
  const farStation=visible.at(-1).s;
  const surfaceRows=visible.slice(1);
  if(r.event.loop)for(let i=0;i<visible.length;i++){
   const a=visible[i];visible[i]={...a,s:r.route.local(a.s)}
  }
  if(day)for(let i=visible.length-2;i>=0;i--)ridge.foundation(visible[i],visible[i+1]);
  if(!garage)for(let i=visible.length-1;i>=0;i--){
   const a=visible[i],s=a.s,idx=Math.round(s/4);
   if(day){ridge.treesAt(a,Math.round(s/step));continue}
   if(pass){pass.treesAt(a,idx);continue}
   if(mid&&s%16===0){building(a,-1,idx);building(a,1,idx+3);continue}
   if(s%20===0&&!bridge(s)&&!tunnel(s)&&s>120&&s<2500){
    if(s<1070||s>1930)building(a,-1,idx);
    if(s>770&&s<1900||s>2160)building(a,1,idx)
   }
  }
  if(!garage){
   const edge=r.backcountry?ridge.edge:r.fuji?5.38:7.6;
   for(let i=visible.length-2;i>=0;i--){
    const a=visible[i];
    if(a.z>118)box(a,visible[i+1],-edge,edge,r.desert?ridge.far:r.woods?'#535947':day?'#899399':tunnel(a.s)?'#272337':'#253148')
   }
   // Keep full, world-aligned segments across the camera plane. On a
   // turn the outside corner can be visible even behind the center cut.
   for(let s=surfaceRows[0].s-step;s>=first-6;s-=step)surfaceRows.unshift(slice(s));
   Ground.draw(c,w,h,cx,hz,f,surfaceRows,edge,day?ridge.dry:tex)
  }
  function reflect(a,off,color,power=1){
   const p=a.p(off);
   if(p.y>h+40||p.x<-p.k*2||p.x>w+p.k*2)return;
   halo(c,p.x,p.y,p.k*1.55,Math.min(h*.42,p.k*1.6),color,.24*power);
   halo(c,p.x,p.y,p.k*.32,Math.min(h*.3,p.k*1.48),color,.48*power)
  }
  if(!garage)for(let i=visible.length-2;i>=0;i--){
   let a=visible[i],b=visible[i+1],s=a.s,idx=Math.floor(s/4),under=tunnel(s);
   const left=a.p(-7.51),right=a.p(7.51);
   if(left.x>w*1.65||right.x<-w*.65)continue;
   if(day){
    ridge.asphalt(a,b,Math.round(s/step),curve(s));
    if(r.mode==='tide'&&Trials.sand(s))box(a,b,-7.4,7.4,idx%2?'#e4a355b8':'#ffc275af');
    continue
   }
   if(mid&&s%160===40){
    for(let j=-6;j<7;j++)box(a,b,j-.29,j+.29,'#d4e4f08a');
    box(slice(s-1.4),slice(s-1.1),-6.8,6.8,'#ebecf7ac')
   }
   if(under)box(a,b,-7.52,7.52,'#6a45491c');
   if(a.z>100)box(a,b,-7.5,7.5,rgba('60,73,110',clamp((a.z-95)*.002,0,.65)));
   for(let t of [-1,1]){
    if(pass){
     box(a,b,t*6.79,t*6.96,'#ecf3f8');
     box(a,b,t*.075,t*.19,'#ffb754');
     if(idx%3===0)box(a,b,t*3.47,t*3.55,'#dbeeff72');
     if(Math.abs(curve(s))>.009&&idx%2===0)box(a,b,t*6.99,t*7.52,'#ef6228');
     if(Math.abs(curve(s+36))>.011&&idx%3===0){
      for(let j=0;j<3;j++)box(slice(s+j),slice(s+j+.38),t*.26,t*6.73,'#fa673c48')
     }
     continue
    }
    box(a,b,t*6.79,t*6.92,under?'#e89645':'#e2d19e');
    box(a,b,t*6.98,t*7.025,'#e8f1fa95');
    if(idx%3===0)box(a,b,t*2.27,t*2.408,'#d3deedeb');
    if(idx%2===0)box(a,b,t*7.21,t*7.5,idx%4===0?'#881a3f':'#b1bfc8');
    if(idx%3===0){const p=a.p(t*2.33);if(p.z>1&&p.y<h)halo(c,p.x,p.y,p.k*.18,p.k*.073,ice,.81)}
    if(r.drag)box(a,b,t*.08,t*.165,'#ffe493')
   }
  }
  function checker(atS){
   if(atS<r.s-4||atS>r.s+130)return;
   const cols=r.rally?Math.floor(ridge.edge/.55):r.fuji?9:12;
   for(let i=0;i<3;i++){
    let a=slice(atS+i*.54),b=slice(atS+(i+1)*.54);
    if(a.z>1.35)for(let j=-cols;j<cols;j++)box(a,b,j*.55,(j+1)*.55,(i+j)%2===0?'#e3eef3b8':'#0c1019cb')
   }
  }
  if(garage){
   const depth=r.route.up?r.target-r.s:r.route.roof?0:r.s;
   if(depth>306){
    c.fillStyle=rgba('5,8,21',clamp((depth-306)*.035,0,.66));
    c.fillRect(0,0,w,h)
   }
   parking()
  }else if(r.event.loop){
   for(let i=0;i<=r.event.laps;i++)checker(i*r.route.lap)
  }else if(!r.spur){checker(4.55);checker(r.target)}
  if(!garage&&!day)for(let i=4;i<visible.length-1;i++){
   let a=visible[i],idx=a.s/4;if(idx%7===0||tunnel(a.s)&&idx%3===0){
    reflect(a,-5.1,tunnel(a.s)||pass?amber:cyan,1);reflect(a,5.1,tunnel(a.s)?amber:pass?cyan:pink,.84)
   }
  }
  let beamCenter=slice(r.s+11).p(r.x*.77+r.yaw*4);
  if(!day||r.desert)halo(c,beamCenter.x,beamCenter.y,Math.min(w*.85,f*.48),h*.129,'162,199,255',tunnelHere?.48:.34);
  // Leave two ribbons at the rear tires. Keep samples in track space so
  // the width at a shared endpoint is identical across consecutive frames.
  const leaving=!r.air&&(Math.abs(r.slide)>.35||r.brake)&&r.v>5;
  if(dt>0){
   if(leaving){
    const prev=skids[skids.length-1];
    const s=r.s-1.28*Math.cos(r.yaw),x=r.x-1.28*Math.sin(r.yaw);
    const linked=marking&&prev&&s>prev.s&&s-prev.s<15;
    const steps=linked?Math.ceil((s-prev.s)/1.1):1;
    for(let j=1;j<=steps;j++){
     const t=j/steps;
     skids.push({s:linked?mix(prev.s,s,t):s,x:linked?mix(prev.x,x,t):x,
      yaw:linked?mix(prev.yaw,r.yaw,t):r.yaw,linked:!!linked})
    }
   }
   marking=leaving
  }
  skids=skids.filter(k=>k.s>r.s-dist-2);
  for(let side of [-1,1]){
   let previous;
   for(const k of skids){
    const axle=slice(k.s-side*.79*Math.sin(k.yaw));
    const x=k.x+side*.79*Math.cos(k.yaw);
    const l=axle.p(x-.106),right=axle.p(x+.106);
    if(Math.min(l.z,right.z)<.25){previous=null;continue}
    if(previous&&k.linked)poly(r.rally?'#29170877':'#03050c9e',previous.l,previous.right,right,l);
    previous={l,right}
   }
  }
  function billboard(img,a,off,bottom,width,height){
   const p=a.p(off,bottom);if(p.z<.8||p.x<-width*p.k||p.x>w+p.k*width)return;
   c.drawImage(img,p.x-width*.5*p.k,p.y-height*p.k,width*p.k,height*p.k)
  }
  function building(a,t,idx){
   const i=Math.abs(idx*11+(t>0?3:0))%37,x=(20+6*(i%3))*t;
   const p=a.p(x,-1),wid=p.k*(9+i%12),ht=p.k*(9+i*1.14);
   if(p.z<4||p.x<-wid||p.x>w+wid)return;
   let left=p.x-wid*.5;c.drawImage(facades[i%8],left,p.y-ht,wid,ht);
   c.fillStyle=rgba('30,43,73',clamp(a.z/280,0,.64));c.fillRect(left,p.y-ht,wid,ht);
   if(i%2===0)halo(c,p.x,p.y-ht-2,p.k*.9,p.k*.9,red,.86)
  }
  function lamp(a,t){
   const p=a.p(7.74*t),q=a.p(t*7.5,7.55),x=a.p(5.35*t,8.35),edge=a.p(t*7.28,8.27);
   if(x.z<1.5||x.x<-x.k*4||x.x>w+x.k*4)return;
   line('#101829',p.k*.153,p,q,edge,x);line('#738dae',p.k*.038,{x:p.x-.035*p.k*t,y:p.y},q,edge,x);
   line('#d3e5f0',x.k*.108,x,a.p(4.25*t,8.31));
   const l=a.p(4.82*t,8.31),color=t<0?cyan:pink;
   halo(c,l.x,l.y,l.k*4.7,l.k*3.6,color,.47);halo(c,l.x,l.y,l.k*3,l.k*.38,color,.93);
   halo(c,l.x,l.y,l.k*.98,l.k*.25,'255,255,255',1)
  }
  function gantry(a,img,color){
   if(a.z<1||a.z>300)return;
   for(let t of [-1,1]){
    line('#080f1d',a.scale*.33,a.p(7.2*t),a.p(7.2*t,7.8));
    line('#8e9eb2',a.scale*.053,a.p(t*7.11),a.p(7.11*t,7.8));
    line(rgba(color,.94),a.scale*.07,a.p(t*7,1.4),a.p(t*7,7.62));
    let p=a.p(t*7,5.45);halo(c,p.x,p.y,p.k*1.8,p.k*3,color,.51)
   }
   billboard(img,a,0,5.12,14.65,2.47);
   for(let j=-2;j<=2;j++){
    let x=a.p(j*2.34,4.9);
    line(rgba(color,1),x.k*.135,a.p(j*2.34-.33,4.96),a.p(j*2.34+.33,4.96));
    halo(c,x.x,x.y,x.k*1.7,x.k*.6,color,.95)
   }
  }
  function bridgeWire(s){let d=(s-364)/228;return 4.2+18.6*Math.pow(1-Math.abs(d-Math.round(d))*2,2)}
  function span(a,b,t){
   const x=t*8.8,u=a.p(x,bridgeWire(a.s)),v=b.p(x,bridgeWire(b.s));
   if(u.z<1||v.z<1)return;
   line('#80caff',u.k*.122,u,v);
   if(a.s%12===0){line('#6b89be',u.k*.07,u,a.p(x));halo(c,u.x,u.y,u.k*.95,u.k*.95,cyan,.9)}
   if((a.s-364)%228===0){
    const top=a.p(x,26);line('#121b31',u.k*1.26,a.p(x),top);
    line('#64d2ff',u.k*.115,a.p(x-.55*t),a.p(x-.55*t,26));
    if(t>0)for(let hh of [12.5,21]){
     line('#101e34',u.k*1.7,a.p(-x,hh),a.p(x,hh));line('#9ccafb',u.k*.114,a.p(-x,hh-.81),a.p(x,hh-.81))
    }
    halo(c,top.x,top.y,u.k*1.5,u.k*1.5,red)
   }
  }
  if(!garage)for(let i=visible.length-2;i>=0;i--){
   let a=visible[i],b=visible[i+1],s=a.s,idx=Math.floor(s/4),under=tunnel(s),over=bridge(s),bend=curve(s);
   if(a.z<.65||a.z>330)continue;
   if(day){ridge.segment(a,b,Math.round(s/step),bend);continue}
   if(pass){pass.segment(a,b,idx,bend);continue}
   if(mid&&s%4===0)avenue(a,b,idx);
   if(under){
    poly('#111522',a.p(-8,7.7),a.p(8,7.7),b.p(8,7.7),b.p(-8,7.7));
    line('#070c17',a.scale*.132,a.p(-8,7.64),a.p(8,7.64))
   }
   for(let t of [-1,1]){
    let base=a.p(7.53*t),next=b.p(7.53*t);
    if(base.z<.4||next.z<.4)continue;
    if(t===1&&fork&&fork.open(s))continue;
    if(over)span(a,b,t);
    if(under){
     const x=t*7.76;
     stripe(a,b,x,0,7.7,idx%2?'#484151':'#4d4653');
     for(let u of [1.44,2,4.5,6.8])stripe(a,b,x,u,u===2?.4:.06,u===2?'#ef903a':'#141527');
     line('#33313d',base.k*.11,a.p(x,0),a.p(x,7.65));
     line('#9b661f',base.k*.625,a.p(4.68*t,7.56),b.p(4.68*t,7.56));
     line('#ffe7a7',base.k*.221,a.p(4.68*t,7.56),b.p(4.68*t,7.56));
     if(idx%3===0){let p=a.p(t*4.68,7.5);halo(c,p.x,p.y,2.72*p.k,1.9*p.k,amber,.68)}
    }
    if(idx%7===0&&!under)lamp(a,t);
    if(!mid&&idx%6===0&&!under&&s>70&&!over){
     const typ=(idx/6+(t>0?1:0))%10;
     if(typ===0||typ===2||typ===7){
      line('#0a101d',base.k*.4,a.p(12*t),a.p(12*t,4.58));
      billboard(typ===0?signals.speed:typ===2?signals.oil:signals.dash,a,12*t,3,9,1.7);
      let p=a.p(12*t,3);halo(c,p.x,p.y,p.k*6,p.k*2,typ===0?pink:cyan,.29)
     }
    }
    if(mid){
     const x=t*7.51;
     stripe(a,b,x,0,.55,idx%3===0?'#723147':'#48516a');
     stripe(a,b,x,.48,.065,idx%3===0?'#ff527d':'#ffe5d7');
     if(idx%2===0&&Math.abs(bend)>.003&&Math.sign(bend)===-t)billboard(arrows[t<0?1:0],a,x,.56,1.38,1.42);
     continue
    }
    const x=t*7.51;
    if(t===-1&&next.x<-200||t===1&&next.x>w+200)continue;
    stripe(a,b,x,0,.93,idx%2?'#3a4559':'#333f52');
    stripe(a,b,x,.1,.128,'#141e32');stripe(a,b,x,.88,.054,'#96a0ad');
    line('#121929',base.k*.134,a.p(x,.16),a.p(x,1.45));
    stripe(a,b,x,1.33,.138,'#24314b');
    const neocol=under?amber:over?cyan:t<0?cyan:pink;
    stripe(a,b,x,1.37,.047,rgba(neocol,.94));
    if(idx%2===0){
     const p=a.p(x,.63);line('#ff5674',p.k*.157,a.p(x,.54),a.p(x,.71));halo(c,p.x,p.y,p.k*.52,p.k*.32,red,.84)
    }
    if(Math.abs(bend)>.0028&&Math.sign(bend)===-t&&idx%2===0){
     billboard(arrows[t<0?1:0],a,t*7.42,1.13,1.42,1.48);
     let p=a.p(t*7.42,1.89);halo(c,p.x,p.y,p.k*1.39,p.k*1.3,green,.23)
    }
   }
   if(s===20)gantry(a,mid?signals.mid:signals.start,r.t<0?red:green);
   if(mid&&(s===460||s===1340||s===1852||s===2720))gantry(a,s===460?signals.station:s===1852?signals.market:signals.metro,pink);
   if(!mid&&(s===264&&!r.drag||s===996||s===1972))gantry(a,signals.harbor,cyan);
   if(!mid&&s===1284)gantry(a,signals.tunnel,amber);
   if(s<=r.target&&s+4>r.target)gantry(slice(r.target),signals.finish,green)
  }
  // Draw the individual storefronts in perspective along the street wall.
  function avenue(a,b,i){
   const s=a.s,rail=r.drag?s>380&&s<600:s>=472&&s<880||s>=1540&&s<1712||s>=2592&&s<2848;
   if(a.z>184)return;
   const cross=s%160>=32&&s%160<56;
   const colors=[pink,cyan,amber,'157,103,255',ice];
   if(rail){
    poly('#141523',a.p(-8.8,9),a.p(8.8,9),b.p(8.8,9),b.p(-8.8,9));
    line('#3c3950',a.scale*.25,a.p(-9,8.87),a.p(9,8.87));
    if(i%4===2)line('#070c19',a.scale*.66,a.p(-9,8.49),a.p(9,8.49))
   }
   for(let t of [-1,1]){
    const n=Math.abs(Math.floor(i/4)+t*5),col=colors[n%5],x=11.5*t;
    if(a.p(x).z<1.4||b.p(x).z<1.4)continue;
    box(a,b,t*7.4,14*t,'#25293a');
    if(!cross){
     const ht=9+(n%7)*2.4;
     stripe(a,b,x,0,ht,'#12192c');
     if(i%4===0)poly('#222435',a.p(x),a.p(16*t),a.p(16*t,ht),a.p(x,ht));
     stripe(a,b,x,.3,3.25,rgba(col,.22));
     stripe(a,b,x,3.55,1.02,'#090e18');
     stripe(a,b,x,4.51,.13,rgba(col,1));
     for(let k=6;k<ht-1;k+=3.1)stripe(a,b,x,k,1.25,rgba(col,(i+k|0)%3?.16:.42));
     if(a.z<82){
      for(let j=0;j<4;j++){
       const d=j?slice(s+j):a;
       line('#0d1221',d.scale*.105,d.p(x),d.p(x,3.64));
       if((i+j)%3===0)line(rgba(col,.92),d.scale*.16,d.p(x,.45),d.p(x,3.5))
      }
      line('#191728',a.scale*.24,a.p(x),a.p(x,ht));
      stripe(a,b,x,.54,.08,'#c8e9ff')
     }
     if(i%4===1){
      const img=[signals.speed,signals.oil,signals.market,signals.dash,signals.station][n%5];
      billboard(img,a,10.74*t,4.32,5.6,1.43);
      const p=a.p(t*10,5);halo(c,p.x,p.y,p.k*4.8,p.k*1.36,col,.5);
      reflect(a,6.1*t,col,1.12)
     }
     if(i%8===3){
      const p=a.p(t*10.4,6.8),q=a.p(t*10.4,13.1);
      line(rgba(col,.95),p.k*1.42,p,q);
      line('#14142b',p.k*1.28,p,q);
      c.fillStyle='white';c.textAlign='center';c.font='bold '+Math.max(1,p.k*.91)+'px sans-serif';
      const banner=['横浜夜市','MIDTOWN','地下鉄駅','ターボ','ネオン'][n%5];
      for(let j=0;j<banner.length;j++)c.fillText(banner[j],p.x,q.y+(j+1)*p.k*5.8/banner.length);
     }
    }
    if(rail){
     stripe(a,b,8.5*t,8.9,1.58,'#272e43');stripe(a,b,8.5*t,9.27,.1,'#f7a454');
     line('#131728',a.scale*.4,a.p(t*2.1,8.92),b.p(t*2.1,8.92));
     if(i%4===2){
      line('#28324a',a.scale*.89,a.p(8.54*t),a.p(8.54*t,8.72));
      line('#f08044',a.scale*.11,a.p(8.28*t,.3),a.p(8.28*t,7.95))
     }
     if(i%2===0)line('#ffe0ae',a.scale*.169,a.p(t*4,8.46),a.p(t*5.8,8.46))
    }
    if(s%160===40){
     line('#152339',a.scale*.18,a.p(8*t),a.p(8*t,6.7),a.p(t*2,6.7));
     const p=a.p(3.86*t,6);
     line('#080c15',p.k*.79,a.p(3.06*t,6.15),a.p(4.66*t,6.15));
     for(let j=-1;j<=1;j++){
      const z=a.p(3.86*t+j*.52,6.14);
      c.beginPath();c.arc(z.x,z.y,z.k*.179,0,Math.PI*2);c.fillStyle=j===-1?'#68ffd6':'#443240';c.fill();
      if(j===-1)halo(c,z.x,z.y,z.k*1.5,z.k*1.5,'39,255,167',.77)
     }
    }
   }
  }
  // Project all layouts onto one structure. Numbering is per deck, not
  // per layout. Cone IDs are shared with the physics crossing test.
  function cones(near){
   const gates=r.event.gates;
   for(let i=Math.min(gates.length-1,r.gateIndex+35);i>=Math.max(0,r.gateIndex-4);i--){
    const gate=gates[i];
    if((gate.s<r.s-.5)!==near||gate.s-r.s>95||Math.abs(heading(gate.s)-station.a)>1.52)continue;
    const a=slice(gate.s);
    for(let j=0;j<2;j++){
     const off=j?gate.right:gate.left,p=a.p(off);
     if(p.z<1.8||p.y>h+p.k||p.x<-p.k||p.x>w+p.k)continue;
     const hit=r.knocked.has(i*2+j),blue=gate.bonus||gate.clock;
     if(blue&&!hit){
      const tip=a.p(off,1.05);
      halo(c,tip.x,tip.y,p.k*1.1,p.k*1.45,cyan,.95);
      line('#8af6ff',p.k*.12,a.p(off,.68),a.p(off,1.3));
      if(!j)line('#38caff99',p.k*.07,p,a.p(gate.right))
     }
     c.save();c.translate(p.x,p.y);c.scale(p.k,p.k);
     c.fillStyle='#050916b0';c.beginPath();c.ellipse(.08,0,.48,.105,0,0,Math.PI*2);c.fill();
     if(hit)c.rotate((j?1:-1)*1.43);
     c.fillStyle='#13101b';c.fillRect(-.305,-.08,.61,.11);
     c.fillStyle=blue?'#09aefc':'#f74d13';c.fillRect(-.285,-.12,.57,.066);
     const layers=[[.09,.223],[.32,.172],[.44,.139],[.59,.103],[.704,.075],[.811,.05]];
     for(let k=0;k<5;k++){
      let [y,d]=layers[k],[y1,d1]=layers[k+1];
      c.fillStyle=k%2?'#fffbea':blue?'#02bbff':'#ff6117';
      c.beginPath();c.moveTo(-d,-y);c.lineTo(d,-y);c.lineTo(d1,-y1);c.lineTo(-d1,-y1);c.closePath();c.fill()
     }
     c.fillStyle=blue?'#123ee877':'#5e14276b';c.beginPath();c.moveTo(.07,-.09);c.lineTo(.223,-.09);c.lineTo(.05,-.811);c.lineTo(.018,-.811);c.fill();
     c.restore()
    }
   }
  }
  function parking(){
   const route=r.route,level=route.level;
   const palette=['',pink,amber,'175,114,255',cyan];
   const tone=['','#d03967','#e18a2a','#8750d3','#228dd1'];
   const deck=s=>route.up?r.target-s:route.roof?0:s;
   const covered=s=>deck(s)>=308;
   // The last part of the first ramp opens below the lip of the roof.
   const top=s=>deck(s)<320&&covered(s)?-height(s):4.8;
   const band=(a,b,x,y0,y1,col)=>stripe(a,b,x,y0,y1-y0,col);
   function beam(a,y,d,col){
    poly(col,a.p(-10,y),a.p(10,y),a.p(10,y+d),a.p(-10,y+d))
   }
   function board(a,img){
    if(a.z<3)return;
    billboard(img,a,0,3.17,6.5,1.09);
    for(let t of [-1,1])line('#171a2c',a.scale*.081,a.p(3*t,4.15),a.p(3*t,4.81))
   }
   // Continuous concrete, perimeter bays and a pair of old drift lines.
   for(let i=visible.length-2;i>=0;i--){
    const a=visible[i],b=visible[i+1],s=a.s,j=Math.round(s/2),floor=level(s),ramp=route.ramp(s);
    box(a,b,-10,10,ramp?'#313446':floor===4?'#30374b':'#242a3a');
    if(a.z<68)for(let q=-8;q<9;q+=2){
     const v=.14+.056*Math.cos(j*.22+q);
     box(a,b,q-.011,q+.012,rgba('7,12,25',v))
    }
    line('#313649',a.scale*.049,a.p(-10),a.p(10));
    if(j%4===0)line('#111527b0',a.scale*.036,a.p(-10),a.p(10));
    if(ramp&&j%2===0)line('#ffc04a65',a.scale*.129,a.p(-9.2),a.p(9.2));
    for(let t of [-1,1]){
     box(a,b,t*8.25,t*8.39,'#e1aa42');
     if(j%2===0&&!ramp){
      line('#cbd3db88',a.scale*.108,a.p(5.8*t),a.p(9.7*t));
      line('#cbd3db88',a.scale*.11,a.p(5.82*t),b.p(5.82*t));
      if(a.z<52&&j%6!==0){
       const pin=slice(s+1.05),end=slice(s+2.89);
       stripe(pin,end,8.13*t,0,.17,'#10182a');
       line('#f3b845',pin.scale*.115,pin.p(8.13*t,.17),end.p(8.13*t,.17))
      }
     }
     if(j%2===0)box(a,b,7.99*t,8.089*t,'#f9cd5eab');
     for(let q=0;q<2;q++){
      const track=z=>1.95*Math.sin(z*.077+q*.78)+t*.82;
      if(curve(s)||q===0)poly('#10132965',a.p(track(s)),a.p(track(s)+.19),b.p(track(b.s)+.19),b.p(track(b.s)))
     }
    }
    if(j%6===0&&a.z>3){
     const u=a.p(0);
     halo(c,u.x,u.y,u.k*6,u.k*1.32,ice,.37);
     if(covered(s))for(const side of [-1,1]){
      const p=a.p(side*2.2);halo(c,p.x,p.y,p.k*1.33,p.k*1.62,ice,.23)
     }
     for(let t of [-1,1])reflect(a,6.54*t,palette[floor],.86)
    }
    if((s%32===0||ramp&&j%5===0)&&s>0&&s<r.target){
     const off=r.event.gates[Math.round(s/4)-3]?.center||0;
     for(let t of [-1,1]){
      const p=slice(s+1.52);
      poly('#f4f0d882',a.p(off+t*.91),a.p(off+t*.57),p.p(off),p.p(off+t*.29))
     }
    }
   }
   if(route.roof)for(let i=0;i<=r.event.laps;i++)checker(i*route.lap);
   else {checker(4.55);checker(r.target)}
   for(let i=visible.length-2;i>=0;i--){
    const a=visible[i],b=visible[i+1],s=a.s,j=Math.round(s/2),floor=level(s),enclosed=covered(s),ramp=route.ramp(s);
    const col=palette[floor],paint=tone[floor],A=top(s),B=top(b.s);
    if(enclosed){
     poly('#22283b',a.p(-10,A),a.p(10,A),b.p(10,B),b.p(-10,B));
     line('#1f2537',a.scale*.062,a.p(-10,A),a.p(10,A));
     if(j%6===0&&a.z>2)beam(a,A-.46,.5,'#14192a');
     for(let t of [-1,1]){
      const x=t*3.89;
      line('#121727',a.scale*.21,a.p(x,A-.4),b.p(x,B-.4));
      line(t===1?'#b33846':'#66798f',a.scale*.098,a.p(x+.25,A-.52),b.p(x+.25,B-.52));
      if(j%4<2&&j>=0&&a.z>2){
       const p=a.p(t*2.15,A-.55),q=b.p(t*2.15,B-.55);
       line('#92b3cc',p.k*.162,p,q);line('#efffff',p.k*.096,p,q);
       halo(c,p.x,p.y,p.k*1.1,p.k*.88,ice,.54)
      }
     }
    }
    for(let t of [-1,1]){
     const x=t*9.68,base=a.p(x),end=b.p(x),k=base.k;
     if(base.z<.62||end.z<.62)continue;
     if(t===1&&fork&&fork.open(s))continue;
     const closed=(route.up?t<0:t>0)||ramp||floor===1||floor===2&&j%20<12;
     if(enclosed){
      // Structural edge beams meet the columns, carrying the deck above.
      band(a,b,x,3.65,4.81,'#191e31');
      band(a,b,x,3.61,3.69,'#6c7282');
      if(!closed)band(a,b,x,1.05,1.24,paint)
     }
     if(closed){
      const rise=enclosed?4.8:ramp?1.55+2.6*clamp((deck(s)-282)/26,0,1):2.18;
      band(a,b,x,0,rise,j%6===0?'#3c4559':'#343f55');
      band(a,b,x,.61,1.34,paint);
      band(a,b,x,1.38,1.44,'#e7ebf3');
      if(enclosed){
       band(a,b,x,3.24,3.34,paint);
       if(j%2===0)line('#242a42',k*.037,base,a.p(x,4.23));
       if(j%6===2){
        band(a,b,x,2.69,2.83,'#d8e2ff');
        const p=a.p(x,2.77);halo(c,p.x,p.y,k*1.62,k*1.18,ice,.43)
       }
      }
     }else{
      band(a,b,x,0,1.05,'#47516b');band(a,b,x,.34,.64,paint);
      for(let y of [1.05,1.35,1.66])band(a,b,x,y,y+.065,'#afb9c9');
      line('#28354d',k*.103,base,a.p(x,1.71))
     }
     band(a,b,x,0,.23,'#141829');
     if(j%2===0)band(a,b,x,.14,.29,'#e9b541');
     if(j%6===0&&a.z>2){
      const v=t*9.16,H=enclosed?4.8:1.86;
      const post=(lo,hi,color)=>poly(color,a.p(v-.58,lo),a.p(v+.58,lo),a.p(v+.58,hi),a.p(v-.58,hi));
      const side=slice(s+1.25);
      poly('#252c43',a.p(v-t*.58),side.p(v-t*.58),side.p(v-t*.58,H),a.p(v-t*.58,H));
      post(0,H,'#566179');post(.39,1.8,paint);post(.26,.4,'#ffe073');
      post(.08,.24,'#121625');post(1.8,1.87,'#fff');
      if(enclosed){
       post(2.08,3.6,paint);
       const p=a.p(v,2.41);
       c.fillStyle='#f7ffff';c.textAlign='center';c.font='bold '+Math.max(1,p.k*.85)+'px Drive, sans-serif';c.fillText('P'+floor,p.x,p.y,.97*p.k);
       post(3.91,4.028,'#ecffff')
      }else if(!ramp&&j%12===0)lamp(a,t);
      const p=a.p(v,.68);halo(c,p.x,p.y,k*2,k*2,col,.59)
     }
     if((curve(s)||curve(s+10))&&j%3===0&&t===(route.up?1:-1)){
      billboard(arrows[route.up?0:1],a,t*8.84,1.09,1.22,1.25)
     }
    }
    if(deck(s)===308&&a.z>1.2){
     beam(a,A-.6,.95,'#111831');
     beam(a,A-.57,.1,'#ffc64b');
     for(let j=-9;j<10;j+=2)line('#ffe3a6',a.scale*.12,a.p(j,A-.23),a.p(j+.91,A-.23))
    }
    if(s===24||s===r.target){
     if(s===24)for(let t of [-1,1])line('#151729',a.scale*.13,a.p(6.7*t),a.p(6.7*t,4.75),a.p(0,4.75));
     if(s===24){
      const banner=r.event.afterHours?(signals[r.event.key]??=sign(r.event.label.toUpperCase(),'P I E R   9   /   A F T E R   H O U R S','#0c101c',
       {roof:'#ffc84e',pulse:'#60f6ff',rise:'#ce9fff',duel:'#ff7495'}[r.event.id],true)):signals.pier;
      billboard(banner,a,0,3.13,9.55,1.62)
     }else board(a,floor===4?signals.roofEnd:signals.exit)
    }
    if(route.roof&&s>0&&s<r.target&&route.local(s)===0)board(a,signals.lap);
    if(route.up&&route.ramp(s)&&!route.ramp(s-2))board(a,signals['up'+(floor+1)]);
    if(!route.up&&route.ramp(s)&&route.local(s)===272){
     if(floor===4)for(let t of [-1,1])line('#24253a',a.scale*.24,a.p(8.5*t),a.p(8.5*t,4.68),a.p(0,4.68));
     board(a,signals['ramp'+(floor-1)])
    }
   }
   cones(false)
  }

  // The exit paint, cut in the rail and collision opening share the same interval.
  if(fork&&!r.backcountry&&r.s>fork.start-165&&r.s<fork.end+4){
   const site=r.venue.site,edge=garage?9.4:r.fuji?5.3:7.5;
   const board=signals[site.id+'Exit']??=sign(site.marker,'SERVICE   /   ACCESS',site.color);
   for(let s=fork.end-4;s>=fork.start;s-=4){
    if(s<r.s-2||s>r.s+122)continue;
    const a=slice(s),b=slice(s+4);
    if(Math.min(a.p(edge).z,b.p(edge).z)<1.6||Math.abs(a.a-camAngle)>1.34)continue;
    box(a,b,edge-.45,edge+5,r.snow?'#aac3df':day?'#747d83':'#303745');
    if((s-fork.end)%8===0)box(a,b,edge-.41,edge-.2,site.color);
    if((s-fork.end+4)%44===0){
     line('#2d3542',a.scale*.14,a.p(edge+1.65),a.p(edge+1.65,2.6));
     billboard(board,a,edge+1.65,1.54,5.2,1.12);
     const u=a.p(edge+.42,.56);halo(c,u.x,u.y,u.k,u.k,amber,.9);
     line(site.color,a.scale*.12,a.p(edge+.42,.1),a.p(edge+.42,.77))
    }
   }
  }
  if(r.trial){
   const e=r.event;
   if(r.mode==='stop'){
    const start=r.target-e.box,midline=start+e.box*.5;
    for(let s=start;s<r.target;s+=2)if(s>=r.s-3&&s-r.s<142){
     const a=slice(s),b=slice(s+2);
     box(a,b,-3.4,3.4,'#84f04e55');
     for(const t of [-1,1])box(a,b,t*3.25,t*3.42,'#cfff42')
    }
    for(const s of [start,midline,r.target])if(s>r.s-4&&s<r.s+135)box(slice(s),slice(s+.53),-3.45,3.45,s===midline?'#fff':'#cfff42')
   }
   const markers=r.mode==='stop'?[{s:e.gate,x:0}]:r.checks;
   for(const g of markers){
    if(g.s<r.s-1||g.s>r.s+112)continue;
    const a=slice(g.s),half=r.mode==='frost'?3.1:5.46,col=r.mode==='frost'?'#00bfff':'#deff3c';
    if(a.z<1.4||Math.abs(a.a-camAngle)>1.22)continue;
    for(const t of [-1,1]){
     const x=g.x+half*t;line('#141728',a.scale*.24,a.p(x),a.p(x,3.4));
     line(col,a.scale*.145,a.p(x,.1),a.p(x,3.38))
    }
    box(a,slice(g.s+.46),g.x-half,g.x+half,col)
   }
  }
  if(r.event.loop){
   const lineAt=r.route.lap*r.lap;
   if(lineAt-r.s<115)gantry(slice(lineAt),lineAt===r.target?signals.finish:signals.loop,green)
  }
  function vehicle(s,off,yaw,roll,id,brake,nos,pop,player){
   if(garage&&!player&&Math.abs(heading(s)-station.a)>1.57)return;
   if((day||r.event.loop)&&s>farStation)return;
   const a=slice(s),b=a.p(off),z=b.z;
   if(z<1.4||z>270||b.x<-b.k*2||b.x>w+b.k*2)return;
   const rot=clamp(yaw+a.a-camAngle,-.82,.82),sc=b.k;
   let center=a.p(off+Math.sin(rot)*.52),ox=(b.x-cx)/sc,oy=a.y-(player&&r.backcountry?r.air+r.bump:0);
   if(!day){
   c.save();c.translate(center.x,center.y-sc*.05);c.scale(sc*1.51,sc*.38);
   let gr=c.createRadialGradient(0,0,.18,0,0,1);gr.addColorStop(0,'#000000fa');gr.addColorStop(.64,'#0000009e');gr.addColorStop(1,'#00000000');
   c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore();
   }
   if(!day||r.desert)for(let t of [-1,1]){
    let x=b.x+sc*(.68*t-Math.sin(rot)*1.6),y=b.y;
    halo(c,x,y+sc*.25,sc*.52,sc*.82,red,brake?.59:.35);halo(c,x,y+sc*.31,sc*.13,sc*.71,'255,41,61',brake?.61:.29)
   }
   if(player||z>3)Chassis.draw(c,{x:ox,y:oy,z,f,cx,hz,air:player?r.air:0,grade:player&&r.air?-.021*r.vy:day?(height(s)-height(s+4))*.25:0},player?r.model:NS.models[id],rot,roll,s,brake,nos,pop,.925+.115*Math.sin(s*.226)+(tunnel(s)?.17:0),player,day&&!r.desert)
  }
  if(r.spur&&r.s>88){
   const a=slice(152),p=a.p(1.2);
   Chassis.draw(c,{x:(p.x-cx)/p.k,y:a.y,z:p.z,f,cx,hz,grade:0},NS.models[r.venue.rewardCar],-2.39,0,0,false,false,false,1,false,true)
  }
  const vehicles=r.ai.map(a=>({s:a.s,off:a.x,id:a.id,brake:a.brake,yaw:a.yaw||0}));
  if(!options.sceneryOnly)vehicles.push({s:r.s,off:r.x,id:r.model.id,yaw:r.yaw,user:true});
  vehicles.sort((a,b)=>b.s-a.s);
  for(let a of vehicles){
   let p=!!a.user;vehicle(a.s,a.off,a.yaw,p?r.roll:0,a.id,a.brake||p&&(r.brake||Math.abs(r.slide)>.1),p&&r.boost,p&&r.pop>0,p)
  }
  if(garage)cones(true);
  if(dt>0&&r.v>8){
   let x=r.x-Math.sin(r.yaw)*.7;
   if(!r.air&&(Math.abs(r.slide)>.3||r.brake||r.rally))for(let t of [-1,1])puffs.push({x:x+.8*t,s:r.s+.68,h:.14,t:0,drift:t*random(),type:0});
   if(r.shock>.19)for(let i=0;i<6;i++)puffs.push({x:x+r.wall*.97,s:r.s+random(),h:.27,t:0,drift:-r.wall*random()*3,type:1})
  }
  puffs=puffs.filter(p=>p.t<.56&&p.s>r.s-dist+1.7);
  for(const p of puffs){
   p.t+=dt;p.s+=r.v*dt*(p.type?.55:.72);p.h+=dt*(p.type?1.9:.85);p.x+=p.drift*dt*4;
   const a=slice(p.s).p(p.x,p.h);
   if(p.type)line('#ffd271',a.k*.016,a,{x:a.x+a.k*p.drift*.08,y:a.y-a.k*.14});
   else{let radius=(.19+p.t*2.5)*a.k;halo(c,a.x,a.y,radius,radius,r.rally?'203,145,85':'166,189,223',.38*(1-p.t/.56))}
  }
  if(r.backcountry||r.snow)ridge.atmosphere();
  if(r.boost&&!options.still)for(let i=0;i<39;i++){
   const a=i*7.16,b=(r.t*2+i*.261)%1,dx=w*Math.sin(a),dy=h*Math.cos(a);
   line('#a2daff80',1+2*b,{x:cx+dx*(.4+b*.27),y:hz+dy*(.4+b*.27)},{x:cx+dx*(.48+b*.29),y:hz+dy*(.48+b*.29)})
  }
  if(!options.opening&&!hill&&!r.snow&&!r.spur&&!r.rally&&!r.drag&&!garage&&r.t>1){
   const future=curve(r.s+Math.min(90,Math.max(33,r.v*1.52)));
   if(Math.abs(future)>.0028&&r.target-r.s>130){
    const size=Math.min(w*.063,h*.082);
    let x=w*.5,y=h*(portrait?.224:.19);
    c.save();c.translate(x,y);c.rotate(future>0?.14:-.14);c.drawImage((day?ridge.turns:arrows)[future>0?1:0],-size*.5,-size*.5,size,size);c.restore()
   }
  }
 }
 return {init,render}
})();
