'use strict';
// Shared perspective transform for road, skyline, scenery, vehicles and effects.
const City=(()=>{
 const {mix,at,height,clamp,curve,heading}=NS,{halo,canvas}=Chassis;
 const sky=document.querySelector('#sky img');
 let c,w,h,tex,seed=1357,facades=[],signals={},arrows=[],puffs=[],skids=[],lastTime=-9;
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
 function init(can,quality=1){
  c=can.getContext('2d',{alpha:false});
  const d=can.getBoundingClientRect();
  let pixel=Math.min(window.devicePixelRatio||1,2,Math.sqrt(1780000/(d.width*d.height)))*quality;
  w=can.width=Math.max(10,Math.round(d.width*pixel));h=can.height=Math.max(10,Math.round(d.height*pixel));
  prepare();c.lineJoin='round';c.lineCap='butt';c.imageSmoothingEnabled=true
 }
 const tunnel=s=>s>=1300&&s<=1650,bridge=s=>s>280&&s<812;
 function render(r,options,dt=0){
  const portrait=w/h<1.1;
  if(lastTime>r.t){puffs=[];skids=[]}
  lastTime=r.t;
  const wide=options.cam===1;
  let f=Math.min(h*1.19,w*1.061)*(1-r.burst*.07);
  const dist=(portrait?4.85:5.59)+(wide?1.54:0),lift=(portrait?1.94:1.787)+(wide?1.12:0);
  const station=at(r.s),camAngle=station.a+(heading(r.s+22)-station.a)*.38+r.steer*.018;
  const sn=Math.sin(camAngle),cs=Math.cos(camAngle);
  let offset=r.x*.905-r.steer*.32-r.slide*.19;
  let cx=w*.5,hz=h*(portrait?.423:wide?.396:.437)+(height(r.s+10)-station.y)*f*.079;
  let shake=r.shock*h*.018;
  if(shake>0){cx+=shake*Math.sin(r.t*120);hz+=shake*Math.sin(r.t*82)}
  const x0=station.x+cs*offset-sn*dist,z0=station.z-sn*offset-cs*dist;
  const y0=station.y+lift-(station.y-height(r.s-dist))*.77;
  function slice(s){
   const m=at(s),dx=m.x-x0,dz=m.z-z0;
   let x=dx*cs-dz*sn,z=dx*sn+dz*cs,y=y0-m.y,u=m.cos*cs+m.sin*sn,v=m.cos*sn-m.sin*cs;
   return {s,x,y,z,scale:f/Math.max(.1,z),a:m.a,
    p(off,up=0){const d=z+off*v,k=f/Math.max(.14,d);return {x:cx+(x+off*u)*k,y:hz+(y-up)*k,k,z:d}}}
  }
  const first=Math.floor((r.s-dist-1)/4)*4,tunnelHere=tunnel(r.s-dist);
  c.fillStyle=tunnelHere?'#161325':'#10162c';c.fillRect(0,0,w,h);
  if(sky.complete&&sky.naturalWidth){
   let sw=Math.max(w*1.16,h*1.71),sh=sw/3;
   let sx=-(sw-w)*(.48+clamp(camAngle*.36,-.46,.46));c.drawImage(sky,sx,hz-sh*.835,sw,sh)
  }
  let mist=c.createLinearGradient(0,hz-h*.19,0,hz+h*.061);
  mist.addColorStop(0,'#29123500');mist.addColorStop(.81,'#493c8270');mist.addColorStop(1,'#182343');
  c.fillStyle=mist;c.fillRect(0,hz-.19*h,w,h*.25);c.fillStyle='#182343';c.fillRect(0,hz+.06*h,w,h);
  const visible=[];
  for(let i=0;i<=92;i++){let a=slice(first+i*4);if(a.z>1.26)visible.push(a)}
  const near=visible[0],cut=Math.min(3.999,near.z-.89);
  visible.unshift(slice(near.s-cut));
  for(let i=visible.length-1;i>=0;i--){
   const a=visible[i],s=a.s,idx=Math.round(s/4);
   if(s%20===0&&!bridge(s)&&!tunnel(s)&&s>120&&s<2500){
    if(s<1070||s>1930)building(a,-1,idx);
    if(s>770&&s<1900||s>2160)building(a,1,idx)
   }
  }
  function wet(a,b){
   if(a.z>118){box(a,b,-7.6,7.6,tunnel(a.s)?'#272337':'#253148');return}
   let l=a.p(-7.6),rr=a.p(7.6),l2=b.p(-7.6),r2=b.p(7.6);
   if(l2.y>h+2&&r2.y>h+2)return;
   if(a.z<12||Math.abs(l.y-rr.y)>1)poly('#1f2739',l,rr,r2,l2);
   const rows=Math.ceil(clamp(Math.abs(l.y-l2.y)*.14,1,36));
   const spanRows=32*(b.s-a.s),base=((a.s%32+32)%32)*32;
   const texPos=t=>t*a.z/(b.z*(1-t)+a.z*t);
   for(let i=0;i<rows;i++){
    const u=i/rows,v=(i+1)/rows,j=(i+.5)/rows;
    const left=mix(l.x,l2.x,j),right=mix(rr.x,r2.x,j);
    const yt=mix(l.y,l2.y,v),yb=mix(l.y,l2.y,u),slope=(mix(rr.y,r2.y,j)-mix(l.y,l2.y,j))/(right-left);
    if(right<0||left>w||yb<yt-.5||yt>h+Math.abs(slope)*(right-left))continue;
    c.setTransform(1,slope,0,1,0,-slope*left);
    c.drawImage(tex,0,Math.max(0,1024-base-texPos(v)*spanRows),768,spanRows*(texPos(v)-texPos(u)),left,yt-.75,right-left,Math.max(.2,yb-yt)+1.5)
   }
   c.setTransform(1,0,0,1,0,0)
  }
  function reflect(a,off,color,power=1){
   const p=a.p(off);
   if(p.y>h+40||p.x<-p.k*2||p.x>w+p.k*2)return;
   halo(c,p.x,p.y,p.k*1.55,Math.min(h*.42,p.k*1.6),color,.24*power);
   halo(c,p.x,p.y,p.k*.32,Math.min(h*.3,p.k*1.48),color,.48*power)
  }
  for(let i=visible.length-2;i>=0;i--){
   let a=visible[i],b=visible[i+1],s=a.s,idx=Math.floor(s/4),under=tunnel(s);
   const left=a.p(-7.51),right=a.p(7.51);
   if(left.x>w*1.65||right.x<-w*.65)continue;
   wet(a,b);
   if(under)box(a,b,-7.52,7.52,'#6a45491c');
   if(a.z>100)box(a,b,-7.5,7.5,rgba('60,73,110',clamp((a.z-95)*.002,0,.65)));
   for(let t of [-1,1]){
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
   for(let i=0;i<3;i++){
    let a=slice(atS+i*.54),b=slice(atS+(i+1)*.54);
    if(a.z>1.35)for(let j=-12;j<12;j++)box(a,b,j*.55,(j+1)*.55,(i+j)%2===0?'#e3eef3b8':'#0c1019cb')
   }
  }
  checker(4.55);checker(r.target);
  for(let i=4;i<visible.length-1;i++){
   let a=visible[i],idx=a.s/4;if(idx%7===0||tunnel(a.s)&&idx%3===0){
    reflect(a,-5.1,tunnel(a.s)?amber:cyan,1);reflect(a,5.1,tunnel(a.s)?amber:pink,.84)
   }
  }
  let beamCenter=slice(r.s+11).p(r.x*.77+r.yaw*4);
  halo(c,beamCenter.x,beamCenter.y,Math.min(w*.85,f*.48),h*.129,'162,199,255',tunnelHere?.48:.34);
  if((Math.abs(r.slide)>.35||r.brake)&&r.v>5&&dt>0)skids.push({s:r.s,x:r.x-r.yaw*.68});
  skids=skids.filter(k=>k.s>r.s-dist+1);
  for(let i=1;i<skids.length;i++){
   let a=skids[i-1],b=skids[i];if(b.s-a.s>4)continue;
   for(let t of [-1,1]){let p=slice(b.s).p(b.x+t*.81);line('#03050c9e',p.k*.215,p,slice(a.s).p(a.x+t*.81))}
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
  for(let i=visible.length-2;i>=0;i--){
   let a=visible[i],b=visible[i+1],s=a.s,idx=Math.floor(s/4),under=tunnel(s),over=bridge(s),bend=curve(s);
   if(a.z<.65||a.z>330)continue;
   if(under){
    poly('#111522',a.p(-8,7.7),a.p(8,7.7),b.p(8,7.7),b.p(-8,7.7));
    line('#070c17',a.scale*.132,a.p(-8,7.64),a.p(8,7.64))
   }
   for(let t of [-1,1]){
    let base=a.p(7.53*t),next=b.p(7.53*t);
    if(base.z<.4||next.z<.4)continue;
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
    if(idx%6===0&&!under&&s>70&&!over){
     const typ=(idx/6+(t>0?1:0))%10;
     if(typ===0||typ===2||typ===7){
      line('#0a101d',base.k*.4,a.p(12*t),a.p(12*t,4.58));
      billboard(typ===0?signals.speed:typ===2?signals.oil:signals.dash,a,12*t,3,9,1.7);
      let p=a.p(12*t,3);halo(c,p.x,p.y,p.k*6,p.k*2,typ===0?pink:cyan,.29)
     }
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
   if(s===20)gantry(a,signals.start,r.t<0?red:green);
   if(s===264&&!r.drag||s===996||s===1972)gantry(a,signals.harbor,cyan);
   if(s===1284)gantry(a,signals.tunnel,amber);
   if(s<=r.target&&s+4>r.target)gantry(slice(r.target),signals.finish,green)
  }
  function vehicle(s,off,yaw,roll,id,brake,nos,pop,player){
   const a=slice(s),b=a.p(off),z=b.z;
   if(z<1.4||z>270||b.x<-b.k*2||b.x>w+b.k*2)return;
   const rot=clamp(yaw+a.a-camAngle,-.82,.82),sc=b.k;
   let center=a.p(off+Math.sin(rot)*.52),ox=(b.x-cx)/sc,oy=a.y;
   c.save();c.translate(center.x,center.y-sc*.05);c.scale(sc*1.51,sc*.38);
   let gr=c.createRadialGradient(0,0,.18,0,0,1);gr.addColorStop(0,'#000000fa');gr.addColorStop(.64,'#0000009e');gr.addColorStop(1,'#00000000');
   c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore();
   for(let t of [-1,1]){
    let x=b.x+sc*(.68*t-Math.sin(rot)*1.6),y=b.y;
    halo(c,x,y+sc*.25,sc*.52,sc*.82,red,brake?.59:.35);halo(c,x,y+sc*.31,sc*.13,sc*.71,'255,41,61',brake?.61:.29)
   }
   if(player||z>3)Chassis.draw(c,{x:ox,y:oy,z,f,cx,hz},NS.models[id],rot,roll,s,brake,nos,pop,.925+.115*Math.sin(s*.226)+(tunnel(s)?.17:0),player)
  }
  const vehicles=r.ai.map(a=>({s:a.s,off:a.x,id:a.id,yaw:a.yaw||0}));
  vehicles.push({s:r.s,off:r.x,id:r.model.id,yaw:r.yaw,user:true});vehicles.sort((a,b)=>b.s-a.s);
  for(let a of vehicles){
   let p=!!a.user;vehicle(a.s,a.off,a.yaw,p?r.roll:0,a.id,p&&(r.brake||Math.abs(r.slide)>.1),p&&r.boost,p&&r.pop>0,p)
  }
  if(dt>0&&r.v>8){
   let x=r.x-Math.sin(r.yaw)*.7;
   if(Math.abs(r.slide)>.3||r.brake)for(let t of [-1,1])puffs.push({x:x+.8*t,s:r.s+.68,h:.14,t:0,drift:t*random(),type:0});
   if(r.shock>.19)for(let i=0;i<6;i++)puffs.push({x:x+r.wall*.97,s:r.s+random(),h:.27,t:0,drift:-r.wall*random()*3,type:1})
  }
  puffs=puffs.filter(p=>p.t<.56&&p.s>r.s-dist+1.7);
  for(const p of puffs){
   p.t+=dt;p.s+=r.v*dt*(p.type?.55:.72);p.h+=dt*(p.type?1.9:.85);p.x+=p.drift*dt*4;
   const a=slice(p.s).p(p.x,p.h);
   if(p.type)line('#ffd271',a.k*.016,a,{x:a.x+a.k*p.drift*.08,y:a.y-a.k*.14});
   else{let radius=(.19+p.t*2.5)*a.k;halo(c,a.x,a.y,radius,radius,'166,189,223',.38*(1-p.t/.56))}
  }
  if(r.boost)for(let i=0;i<39;i++){
   const a=i*7.16,b=(r.t*2+i*.261)%1,dx=w*Math.sin(a),dy=h*Math.cos(a);
   line('#a2daff80',1+2*b,{x:cx+dx*(.4+b*.27),y:hz+dy*(.4+b*.27)},{x:cx+dx*(.48+b*.29),y:hz+dy*(.48+b*.29)})
  }
  if(!r.drag&&r.t>1){
   const future=curve(r.s+Math.min(90,Math.max(33,r.v*1.52)));
   if(Math.abs(future)>.0028&&r.target-r.s>130){
    const size=Math.min(w*.063,h*.082);
    let x=w*.5,y=h*(portrait?.224:.19);
    c.save();c.translate(x,y);c.rotate(future>0?.14:-.14);c.drawImage(arrows[future>0?1:0],-size*.5,-size*.5,size,size);c.restore()
   }
  }
 }
 return {init,render}
})();
