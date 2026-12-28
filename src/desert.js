'use strict';
// Moonlit Mojave. Bake the layered roadside art once. Positions are fixed to
// track stations so small features stay put during slides and across laps.
const Desert=(()=>{
 const {canvas,halo}=Chassis,{sin,cos,PI}=Math,sky=document.getElementById('desertView');
 const art={},turns=[],surfaces=[];
 let seed=9500;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function tile(w,h,draw){
  const im=canvas(w,h),g=im.getContext('2d');
  const rect=(col,...p)=>{g.fillStyle=col;g.fillRect(...p)};
  const poly=(col,...pts)=>{g.fillStyle=col;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.fill()};
  function neon(label,x,y,size,col){
   g.save();g.font='italic 900 '+size+'px sans-serif';g.textAlign='center';
   g.fillStyle=col;g.shadowColor=col;g.shadowBlur=size*.32;g.fillText(label,x,y);g.restore()
  }
  draw(g,rect,poly,neon);return im
 }
 function texture(dirt){
  return tile(768,1024,(g,rect)=>{
   const img=g.createImageData(768,1024),p=img.data;
   for(let y=0,i=0;y<1024;y++)for(let x=0;x<768;x++){
    const u=x+sin(y*PI/512)*4,groove=Math.abs(Math.abs(u-384)%245-67);
    const k=(rand()-.5)*(dirt?32:19)+sin(u*.041)*3+cos(u*.16)*1.8-(groove<21?8:0);
    p[i++]=(dirt?119:38)+k;p[i++]=(dirt?76:39)+k;p[i++]=(dirt?62:57)+k;p[i++]=255
   }
   g.putImageData(img,0,0);
   for(let i=0;i<4200;i++)rect(rand()<.6?'#31191b55':'#ffe4c72c',rand()*768,rand()*1024,rand()*3,rand()*5)
  })
 }
 function prepare(sign){
  if(art.station)return;
  surfaces.push(texture(false),texture(true));
  for(const d of [-1,1])turns.push(tile(100,100,(g,rect,poly)=>{
   rect('#21132b',0,0,100,100);rect('#ffb64a',3,3,94,94);
   g.translate(50,50);g.scale(d,1);
   poly('#1f1422',[-32,-43],[-2,-43],[34,0],[-2,43],[-32,43],[2,0])
  }));
  art.palm=tile(280,430,(g,rect,poly)=>{
   poly('#0a0b19',[132,430],[152,430],[156,247],[145,98],[137,99],[142,228]);
   for(let j=0;j<18;j++){
    g.save();g.translate(140,99);g.rotate(j*2.4);g.scale(.6+rand()*.48,.82);
    const col=['#1e1c35','#0c1224','#18162d'][j%3];
    for(let k=0;k<19;k++){
     const x=k*6.6,y=.0034*x*x;
     poly(col,[x,y-2],[x+8,y+7],[x+20,y+32*sin(k*.17)]);
     poly(col,[x,y+4],[x+8,y],[x+20,y-21*sin(k*.17)])
    }
    g.restore()
   }
  });
  art.yucca=tile(160,110,(g,rect,poly)=>{
   for(let i=0;i<64;i++){
    let a=rand()*2.8-1.4,r=rand()*61+25;
    poly(i%5?'#1f1929':'#483046',[68,110],[77+r*sin(a),108-r*cos(a)],[91,110])
   }
  });
  art.joshua=tile(280,320,(g,rect,poly)=>{
   const col='#120f20';
   poly(col,[112,320],[148,320],[138,174],[156,62],[129,62],[104,180]);
   for(const [x,y] of [[62,124],[202,93],[143,47],[237,173],[88,66]]){
    poly(col,[127,215],[x-8,y+46],[x-10,y],[x+8,y],[x+11,y+37],[131,180]);
    for(let i=0;i<54;i++){
     const a=rand()*PI*2,r=23+rand()*23;
     poly(i%6?col:'#2b1b30',[x-6,y-8],[x+sin(a)*r,y+cos(a)*r],[x+9,y+7])
    }
   }
  });
  art.rock=tile(360,200,(g,rect,poly)=>{
   poly('#42273a',[0,200],[27,114],[62,103],[84,22],[199,19],[229,48],[242,98],[305,113],[360,200]);
   poly('#623744',[27,114],[62,103],[84,22],[199,19],[112,44],[88,122],[35,161]);
   poly('#23182d',[88,199],[174,163],[199,19],[229,48],[242,98],[305,113],[360,200]);
   for(let i=0;i<45;i++)rect('#ff986015',90+rand()*89,34+rand()*136,rand()*36,2)
  });
  art.fuel=tile(280,184,(g,rect,poly,neon)=>{
   poly('#ffac36',[6,30],[178,30],[178,0],[276,92],[178,184],[178,154],[6,154]);
   poly('#3a1c2b',[12,37],[185,37],[185,16],[266,92],[185,168],[185,147],[12,147]);
   neon('GAS',104,117,76,'#ffce59');
   for(let k=0;k<5;k++)rect('#fff8ab',197+10*k,66+11*k,7,7)
  });
  art.inn=tile(800,396,(g,rect,poly,neon)=>{
   rect('#34182b',2,161,795,235);
   for(const y of [158,269]){
    rect('#fa5c52',0,y,800,6);rect('#171325',0,y+7,800,13);
    for(let x=22;x<790;x+=130){
     rect('#0e1228',x,y+32,34,75);rect('#ff9966',x+6,y+36,18,15);
     rect(rand()<.73?'#f79a68':'#5e3d53',x+46,y+30,64,50);rect('#30172d',x+74,y+30,4,50)
    }
   }
   neon('Mirage',395,97,90,'#ff4c83');neon('M  O  T  E  L',395,143,38,'#ffc86c')
  });
  art.station=tile(1100,470,(g,rect,poly,neon)=>{
   // Backlit kiosk behind the pump island and a cantilevered canopy.
   rect('#2a2335',160,225,780,245);
   for(let i=0;i<12;i++){
    let x=179+i*62;rect('#a36753',x,253,57,128);
    rect('#ffd593',x,258,57,70);rect('#623e4a',x,283,57,5);
    for(let j=0;j<6;j++)rect('#4f3343',x+8*j,347-rand()*10,6,13)
   }
   poly('#3a3444',[15,147],[1085,147],[942,243],[158,243]);
   for(let x=110;x<=990;x+=220){
    rect('#69ffec',x,157,68,9);halo(g,x+30,176,121,83,'85,255,227',.56)
   }
   rect('#132236',12,64,1076,85);rect('#56ffeb',12,65,1076,7);rect('#ff5877',12,136,1076,7);
   neon('O A S I S   •   F U E L',547,122,54,'#96fff1');
   for(const x of [154,879]){
    rect('#4f4153',x+20,190,40,274);rect('#86dbd6',x+20,190,9,273);
    rect('#130f23',x-36,453,154,17);rect('#d5504e',x,298,84,155);
    rect('#f8ceb2',x,298,84,81);rect('#13192f',x+8,308,68,53);
    neon('95',x+41,348,30,'#b3ffe9');
    g.strokeStyle='#111221';g.lineWidth=10;g.beginPath();g.moveTo(x+84,330);g.bezierCurveTo(x+146,307,x+110,507,x+80,416);g.stroke()
   }
  });
  art.finish=sign('FINISH','NIGHTSHIFT   /   MOJAVE','#ffbd66','#251333',true);
  art.start=sign('MOJAVE','MIDNIGHT HIGHWAY','#8ffff4','#16132d');
  art.jump=sign('JUMP','HOLD STRAIGHT','#1e1121','#ffb337');
  for(const e of NS.venues.find(v=>v.id==='trophy').events)
   art[e.id]=sign(e.label.toUpperCase(),'TROPHY   /   '+e.laps+' LAPS','#ffcb7c','#26182d',true)
 }
 function panorama(c,w,h,hz,angle){
  const sw=Math.max(w*1.36,h*2.14),sh=sw/3;
  c.fillStyle='#241527';c.fillRect(0,0,w,h);
  if(sky.naturalWidth)c.drawImage(sky,-(sw-w)*(.64+.29*sin(angle)),hz-sh*.736,sw,sh);
  c.fillStyle='#42293c';c.fillRect(0,hz+sh*.245,w,h)
 }
 function scene({c,w,h,hz,camAngle,r,sign,box,poly,line,billboard,slice}){
  prepare(sign);panorama(c,w,h,hz,camAngle);
  const {spur,trophy,route,event}=r,dirt=spur||trophy;
  const edge=trophy?6.38-.41*event.tier:spur?4.6:7.6;
  const station=s=>trophy?route.local(s):s,lot=s=>spur&&s>=110;
  const exit=r.venue.turnout,open=s=>!dirt&&!r.drag&&exit?.open(s);
  const far=dirt?'#765044':'#302d43';
  const accents=['#48f8da','#ffd063','#ff8658','#fc4563'],tint=accents[event.tier-1];
  function foundation(a,b){
   const s=station(a.s);
   for(const t of [-1,1]){
    box(a,b,0,46*t,lot(s)?'#3b3a4b':dirt?'#52323a':'#402839');
    if(lot(s)){
     if(s%4===0)line('#ffdb927d',a.scale*.08,a.p(4*t),a.p(14*t));
     continue
    }
    box(a,b,t*edge,t*(edge+1.3),dirt?'#875340':'#65434a');
    if(t>0&&open(s)){
     const x=7.1+(s-exit.start)*.047;
     box(a,b,6.9,x+3,'#916048');
     for(const off of [-.94,.94])line('#4b2830',a.scale*.28,a.p(x+off),b.p(x+off+.094))
    }
   }
  }
  function treesAt(a){
   if(a.z<1.7||a.z>172)return;
   const s=station(a.s);
   if(spur&&s===166)billboard(art.station,a,0,0,23,10);
   for(const t of [-1,1]){
    const opening=t>0&&open(s),n=.5+.5*sin(2.97*s+t*58);
    if(lot(s)){
     if(s%16===0)billboard(art.palm,a,t*(11+n*4),0,7,11+4*n);
     continue
    }
    if((s+6*t)%18===0)billboard(art.rock,a,t*(opening?28:17+7*n),-.3,7+n*9,2+n*(event.tier===3?8:4));
    if((s+4*t)%22===0&&!opening){
     const palms=spur||!trophy&&(s<210||s>2290&&s<2800);
     billboard(palms?art.palm:art.joshua,a,t*(edge+4+n*6),-.12,palms?6:3+n*2,palms?9+n*3:4+n*2)
    }
    if((s+2*t)%6===0&&!opening)billboard(art.yucca,a,t*(edge+1+3*n),-.05,1.3+n,.68+n);
    if(!dirt&&(s===94||s===482||s===2356||s===2588||s===3860)&&t===(s%4?-1:1)){
     billboard(art.inn,a,24*t,0,28,13);
     const p=a.p(24*t,7);if(p.z>2)halo(c,p.x,p.y,p.k*19,p.k*12,'255,79,110',.37)
    }
   }
  }
  function asphalt(a,b){
   const s=station(a.s);
   if(dirt){
    if(!lot(s))for(const t of [-1,1])box(a,b,t*(edge-.48),t*edge,'#ffbd7322');
    if(trophy&&route.jumps.some(j=>s===j-8||s===j-12||s===j-16))
     box(a,b,-edge,edge,'#ffb44c44');
    return
   }
   for(const t of [-1,1]){
    const stop=t>0&&open(s);
    if(!stop||s%8===0)box(a,b,t*7.14,t*7.29,stop?'#ffd483':'#c2bed5');
    box(a,b,t*.083,t*.188,'#f2ac4f');
    if(s%14<4)box(a,b,t*3.63,t*3.75,'#a5a5b6');
    if(s%12===0&&a.z<94){
     let p=a.p(.202*t);halo(c,p.x,p.y,p.k*.145,p.k*.067,'255,201,105',.82)
    }
   }
  }
  function segment(a,b,i,bend){
   if(a.z<1.14||a.z>152)return;
   const s=station(a.s),k=a.scale;
   const arch=spur?null:a.s===r.target?art.finish:trophy&&s===0?art[event.id]:!trophy&&s===48?art.start:null;
   if(arch)billboard(arch,a,0,5.09,edge*2.12,2.17);
   if(spur&&s===156){
    let p=a.p(0,1);halo(c,p.x,p.y,k*14,k*6,'70,224,217',.46)
   }
   for(const t of [-1,1]){
    const x=t*(edge+.18),p=a.p(x);
    if(p.z<1||b.p(x).z<1)continue;
    if(arch)line('#8890a3',k*.22,p,a.p(x,5.35));
    if(lot(s))continue;
    if(t>0&&open(s)){
     if(exit?.markers.includes(s)){
      line('#241729',k*.16,a.p(10.1),a.p(10.1,2.22));
      billboard(art.fuel,a,10.1,1.33,2.77,1.81);
      const q=a.p(10.1,2.24);halo(c,q.x,q.y,k*3.2,k*2.5,'255,146,35',.44)
     }
     continue
    }
    if(s%(dirt?10:16)===0){
     line('#211520',k*.137,p,a.p(x,1.05));
     line(trophy?tint:spur?'#50ffda':'#ffb261',k*.143,a.p(x,.78),a.p(x,1.054));
     let q=a.p(x,.94);halo(c,q.x,q.y,k*.51,k*.56,spur?'44,244,210':'255,146,35',.63)
    }
    if(trophy&&route.jumps.includes(s)){
     line('#181325',k*.094,p,a.p(x,3.4));
     poly(tint,a.p(x,3.36),a.p(x,1.55),a.p(x+t*.85,1.93),a.p(x+t*.85,3.36))
    }else if(trophy&&route.jumps.includes(s+30)){
     line('#2a1b2a',k*.12,p,a.p(x,1.93));billboard(art.jump,a,x,1.58,2.61,.8)
    }else if(bend*t<-.005&&s%16===0){
     line('#171423',k*.13,p,a.p(x,1.8));billboard(turns[t>0?0:1],a,x,1.05,1.15,1.15)
    }
    if(!dirt&&t<0&&s%32===0){
     const q=a.p(-11.5,8.5);
     if(q.z<1)continue;
     line('#120e1c',k*.22,a.p(-11.5),q);
     line('#120e1c',k*.17,a.p(-13,7.9),a.p(-10,7.9));
     const mid=slice(a.s+16),end=slice(a.s+32);
     if(Math.abs(end.a-camAngle)<1.55)for(const d of [-12.6,-10.4])
      line('#100e1eca',k*.028,a.p(d,8),mid.p(d,7.31),end.p(d,8))
    }
   }
  }
  function atmosphere(){
   // A cool wash ahead of the truck keeps the sand legible at night.
   if(dirt)halo(c,w*.5,hz+h*.125,w*.69,h*.149,'255,177,94',.19)
  }
  return {atmosphere,dry:surfaces[+dirt],edge,far,foundation,treesAt,asphalt,turns,segment}
 }
 function lot(c,w,h){
  panorama(c,w,h,h*.49,0);
  const width=Math.min(w*.97,h*1.105),base=Math.max(.534*h,.183*h+width*.368);
  c.fillStyle='#252333';c.fillRect(0,base,w,h);
  for(const t of [-1,1]){
   for(const n of [.43,.57,.72])c.drawImage(art.palm,w*.5+width*(n*t-.117),base-width*(n*.23+.238),width*.234,width*(n*.23+.238));
   halo(c,w*.5+t*width*.35,base,width*.31,width*.29,'249,74,87',.54)
  }
  c.drawImage(art.station,(w-width)/2,base-width*.427,width,width*.427);
  c.save();c.translate(w*.5,base);c.scale(1,-.69);c.globalAlpha=.13;
  c.drawImage(art.station,-width/2,-width*.427,width,width*.427);c.restore();
  halo(c,w*.5,base+h*.09,width*.69,h*.22,'91,218,225',.43)
 }
 return {scene,lot}
})();
