'use strict';
// Denver Peak. Everything from the ridge to the slush tile is seeded.
// Keep the skyline periodic so the camera can pan through full switchbacks.
const Alpine=(()=>{
 const {sin,cos,PI,abs,floor}=Math,{canvas,halo}=Chassis,{clamp}=NS;
 const art={},fir=[],turns=[],W=4096,H=480,horizon=348,tau=2*PI;
 let seed=5280;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function tile(w,h,paint){
  const img=canvas(w,h),g=img.getContext('2d');
  const rect=(color,...p)=>{g.fillStyle=color;g.fillRect(...p)};
  const poly=(color,...p)=>{g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.fillStyle=color;g.fill()};
  paint(g,rect,poly);return img
 }
 // Circular noise profiles with successively finer ridgeline detail.
 function ridges(period,strength,rough){
  const heights=new Float32Array(W);
  for(let n=period;n>=1;n>>=1){
   const profile=Array.from({length:W/n},()=>strength*(rand()*2-1));
   for(let x=0;x<W;x++){
    const j=floor(x/n),t=x/n-j;
    heights[x]+=(1-t)*profile[j]+t*profile[(j+1)%profile.length]
   }
   strength*=rough
  }
  return heights
 }
 function mountains(){
  return tile(W,H,(g,rect)=>{
   const sky=g.createLinearGradient(0,0,0,horizon);
   for(const [at,color] of [[0,'#324f84'],[.29,'#637bbc'],[.5,'#c996bc'],[.67,'#ffb797'],[.9,'#ffe1b7'],[1,'#fff2cc']])sky.addColorStop(at,color);
   rect(sky,0,0,W,H);
   for(let i=0;i<320;i++)rect('#fff6e073',rand()*W,rand()*118,1.4,1.4);
   const sunX=2178,sunY=183;
   halo(g,sunX,sunY,377,317,'255,178,93',.95);
   halo(g,sunX,sunY,184,155,'255,223,148',.85);
   g.fillStyle='#fffadb';g.beginPath();g.arc(sunX,sunY,21,0,tau);g.fill();
   for(let i=0;i<212;i++){
    const x=rand()*W,y=rand()*170+40,width=20+rand()*150;
    for(let j=0;j<12;j++){
     const off=rand()*width,ht=rand()*3,ribbon=width*rand();
     for(let k=-W;k<=0;k+=W)rect(j<9?'#9b749c1d':'#ffedcf31',x+off+k,y+.017*off+ht,ribbon,ht)
    }
   }
   const map=g.getImageData(0,0,W,H),p=map.data;
   for(let layer=0;layer<3;layer++){
    const line=ridges(128,41,.54),fault=ridges(32,9,.56);
    for(let x=0;x<W;x++){
     const jag=1-abs(sin(x*16*PI/W+layer*.9+.22));
     const light=Math.max(0,1-abs(x-sunX)/343);
     const elev=layer===0?135+line[x]*.9+48*jag:layer===1?113+line[x]+98*jag:50+line[x]*.65+24*jag;
     line[x]=Math.min(266,elev*(1-light*.49))
    }
    // Follow tributary ridges downhill. The ridge normal selects burnt
    // orange snow, violet ice or exposed granite on the steeper faces.
    for(let x=0;x<W;x++){
     const sunward=x<sunX?1:-1;
     for(let y=horizon-floor(line[x]);y<horizon+30;y++){
      const d=y-horizon+line[x],i=(y*W+x)*4;
      const f=fault[(x+y*2)&4095],q=floor(x+d*.61+f*.67);
      const grade=(line[(q+5)&4095]-line[(q-5)&4095])*.1;
      const rock=f+d*.17+fault[(q+109)&4095]*.75+rand()*3>13;
      const lit=(grade-.2)*sunward<-.09;
      let grain=rand()*14-7+(rock?-30:0)+clamp(-grade*sunward,-1,1)*9;
      const glow=clamp((163-abs(x-sunX))*.31,0,48);
      const alpenglow=lit&&d<55+f*2;
      const m=clamp(d*.006,0,.8);
      let r,b,v;
      if(layer===0){r=alpenglow?255:174;v=alpenglow?212:152;b=alpenglow?177:188;grain*=.46}
      if(layer===1){
       r=alpenglow?255:lit?165:102;v=alpenglow?193:lit?168:116;b=alpenglow?175:lit?207:170;
       r+=(172-r)*m;v+=(158-v)*m;b+=(201-b)*m
      }
      if(layer===2){r=lit?101:79;v=lit?119:92;b=lit?164:142;grain*=.56}
      p[i]=r+grain+glow;p[i+1]=v+grain+glow*.62;p[i+2]=b+grain+glow*.07
     }
    }
   }
   g.putImageData(map,0,0);
   halo(g,sunX,sunY,301,198,'255,185,103',.35);
   for(let j=0;j<3;j++){
    const line=ridges(256,24,.56);
    for(let x=0;x<W;x++){
     const y=floor(horizon-24+line[x]*.8+j*19-rand()*5);
     rect(['#4d5d88','#3e4e77','#6276a0'][j],x,y,1,H-y);
     if(rand()<.15)rect('#ffcd82',x,y+5+16*rand(),rand()*3,1.2)
    }
   }
   const fog=g.createLinearGradient(0,horizon,0,H);fog.addColorStop(0,'#b6c2e200');fog.addColorStop(1,'#c9daef');
   rect(fog,0,horizon,W,H-horizon)
  })
 }
 function packedSnow(){
  return tile(768,1024,g=>{
   const im=g.createImageData(768,1024),p=im.data,salt=ridges(32,4,.6);
   const scratches=Array.from({length:768},()=>rand()*7);
   for(let y=0,k=0;y<1024;y++){
    const shift=sin(y*tau/1024)*7+cos(y*tau/512)*4;
    for(let x=0;x<768;x++){
     const u=x-384+shift;
     const edge=abs(u)>240;
     const track=!edge?abs(abs(abs(u)-120)-41):36;
     const rut=clamp((24-track)/19,0,1);
     const s=salt[(x+(y>>2))&4095];
     const slush=rand()*14-7+scratches[x]+s-rut*(27+(x%7<2?6:0)+s)-(!edge?11:0);
     p[k++]=215+slush;p[k++]=227+slush*.94;p[k++]=247+slush*.7;p[k++]=255
    }
   }
   g.putImageData(im,0,0);
   for(let j=0;j<5500;j++){
    g.fillStyle=j%4?'#ffffff69':'#4867972e';g.fillRect(rand()*768,rand()*1024,rand()*3,rand()*6)
   }
  })
 }
 function spruce(i){
  return tile(256,512,(g,rect,poly)=>{
   const heavy=i%2===0;
   poly('#1f324b',[128,0],[104,83],[147,78]);
   poly('#9db5d8',[128,0],[119,32],[133,21]);
   poly('#ffe8d4',[128,0],[127,21],[135,25]);
   rect('#232e49',119,52,17,459);rect('#66566a',120,53,4,458);
   for(let j=0;j<56;j++){
    const y=445-j*7.4,side=j%2?1:-1;
    const length=(8+y*.217)*(.67+.44*rand()),slope=.1+.52*rand();
    g.save();g.translate(128,y);g.scale(side,1);
    poly('#192a42',[-12,-38],[-12,23],[length+6,length*slope],[length*.4,-19+length*slope*.26]);
    for(let k=0;k<25;k++){
     const x=length*rand(),a=x*slope-17+(rand()-.5)*16;
     poly(k%2?'#27415c':'#18364c',[x,a],[x+12,a+20+rand()*10],[x-7,a+8])
    }
    for(let k=0;k<9;k++){
     const x=k*length*.12,a=x*slope-23+rand()*7;
     const b=heavy?14:7;
     poly('#7186ae',[x-14,a-7],[x+5,a-5],[x+12,a+b],[x-12,a+b*.61]);
     poly(side===1?'#c2d5ed':'#a1b7db',[x-12,a-13],[x+7,a-4],[x+12,a+6],[x-12,a+1]);
     poly(side===1?'#ffe1c6':'#ebf4ff',[x-13,a-13],[x+5,a-10],[x+11,a-2],[x-8,a-5])
    }
    g.restore()
   }
  })
 }
 function lodge(){
  return tile(620,350,(g,rect,poly)=>{
   rect('#483049',40,140,540,210);
   for(let i=0;i<30;i++)rect('#754954',40,144+7*i,540,3);
   rect('#332d42',453,48,45,82);rect('#e6eaff',447,44,57,10);
   poly('#323554',[0,158],[92,53],[515,53],[620,158]);
   poly('#cfdaee',[0,142],[92,47],[516,47],[620,142]);
   poly('#fce5db',[0,144],[92,47],[516,47],[426,144]);
   rect('#fff6ea',0,140,620,7);
   poly('#312538',[153,161],[310,19],[467,161]);
   poly('#85514c',[192,156],[310,49],[428,156]);
   poly('#f6eff9',[141,150],[310,6],[479,150],[441,150],[310,34],[179,150]);
   for(let j=0;j<2;j++)for(let x=66;x<580;x+=72){
    rect('#2a2334',x,170+j*86,53,71);
    if(rand()>.26){
     rect('#ffac55',x+4,175+j*86,45,60);rect('#ffdf91',x+4,207+j*86,44,26);
     rect('#743733',x+26,175+j*86,3,60);rect('#743733',x+4,204+j*86,45,3);
     halo(g,x+26,202+j*86,59,80,'255,146,33',.55)
    }
   }
   rect('#272033',31,239,558,13);rect('#ede6ed',31,235,558,5);
   for(let j=0;j<21;j++)rect('#443146',33+j*27,189,6,50);
   rect('#281e35',33,189,554,7);rect('#fff1e7',33,186,554,4);
   for(let j=0;j<39;j++)rect('#ffc16b',31+j*14,152,5,5);
   g.fillStyle='#ffdb99';g.textAlign='center';g.font='bold 34px sans-serif';g.fillText('LODGE',310,136)
  })
 }
 function prepare(){
  if(art.sky)return;
  art.sky=mountains();art.snow=packedSnow();art.lodge=lodge();
  for(let i=0;i<4;i++)fir.push(spruce(i));
  for(const d of [-1,1])turns.push(tile(112,112,(g,rect,poly)=>{
   rect('#171d35',0,0,112,112);rect('#ff9226',5,5,102,102);rect('#fff3d7',0,0,112,7);
   g.translate(56,56);g.scale(d,1);poly('#151c35',[-34,-39],[-5,-39],[34,0],[-5,39],[-34,39],[5,0])
  }));
  art.cabin=tile(144,184,(g,rect,poly)=>{
   rect('#1e2944',60,0,11,53);rect('#1e2944',43,35,46,18);
   poly('#b82c3c',[4,59],[23,39],[124,39],[140,59],[125,165],[24,165]);
   rect('#fff5eb',9,43,126,12);rect('#1a2545',22,166,104,9);
   for(let i=0;i<3;i++){
    rect('#24304a',14+i*40,61,36,60);rect('#ffa55a',16+i*40,65,32,50);rect('#281e3b',27+i*40,93,13,24)
   }
   rect('#fff8e8',17,137,110,9)
  });
  art.ice=tile(240,124,(g,rect)=>{
   rect('#113459',0,0,240,124);rect('#61eaff',6,6,228,112);rect('#113459',10,10,220,104);
   g.fillStyle='#fff';g.font='900 84px sans-serif';g.textAlign='center';g.fillText('ICE',120,93)
  })
 }
 function sky(c,w,h,hz,camera){
  prepare();
  const width=Math.max(.76*h,.6*w)*tau,ratio=h*.99*tau/W;
  const dx=w/2-width*((camera/tau+.5)%1+1)%width,dy=hz-horizon*ratio;
  c.fillStyle='#324f84';c.fillRect(0,0,w,h);
  c.fillStyle='#c9daef';c.fillRect(0,hz,w,h);
  for(const x of [dx-width,dx,dx+width])if(x+width>0&&x<w)c.drawImage(art.sky,x,dy,width+.7,H*ratio);
 }
 function lot(c,w,h){
  sky(c,w,h,h*.58,.02);
  c.fillStyle='#b4c1dd';c.fillRect(0,h*.58,w,h*.42);
  for(let i=0;i<16;i++){
   const ht=h*(.17+.11*cos(i*73));
   c.drawImage(fir[i%4],w*i/15-ht*.2,h*.58-ht,ht*.43,ht)
  }
  c.drawImage(art.lodge,w*.79-h*.25,h*.292,h*.5,h*.292);
  c.fillStyle='#e5edfd';c.fillRect(0,h*.58,w,h*.42);
  for(let i=0;i<23;i++)halo(c,w*i/22,h*.58,h*.105,h*.025,'255,236,230',.66)
 }
 function scene({c,w,h,hz,camAngle,r,sign,box,stripe,poly,line,billboard,slice}){
  sky(c,w,h,hz,camAngle);
  if(!art.finish){
   art.finish=sign('FINISH','D E N V E R    P E A K','#fff9ec','#bb3546',true);
   art.start=sign('DENVER PEAK','C O L O R A D O    /    S N O W','#ffffff','#193a68',true)
  }
  const fork=r.venue.turnout,ice=r.route.ice||(()=>false);
  const gap=s=>fork&&s>=fork.start-16&&s<=fork.end+8;
  // Pine wood on one side and an exposed drop to the valley on the other.
  const dense=(s,t)=>t<0?sin(s*.006-.2)>.05:sin(s*.006-.2)<.31;
  const bank=(s,t)=>.46+.19*sin(.173*s)+.063*cos(.831*s)+(dense(s,t)?.54:0);
  function foundation(a,b){
   for(const t of [-1,1]){
    const p=a.p(7.35*t),q=b.p(7.35*t);
    if(p.z<.72||q.z<.72)continue;
    poly('#8ca1c2',p,q,b.p(11*t,-9),a.p(11*t,-9));
    if(t===1&&gap(a.s))poly('#dfebf6',p,q,b.p(20),a.p(20))
   }
  }
  function treesAt(a,i){
   if(a.z<1.2)return;
   const s=a.s;
   for(const t of [-1,1]){
    if(t===1&&gap(s))continue;
    const j=abs(i*13+7*t)%37,thick=dense(s,t);
    if((s%768===58&&t===-1||s%768===94&&t===1||s===r.target-40&&t===-1)&&a.z>3){
     billboard(art.lodge,a,19*t,-1,19,11);
     const p=a.p(t*18,3);
     halo(c,p.x,p.y,p.k*7,p.k*5,'255,137,56',.37)
    }
    if(s%768<110){
     // Small firs anchor the resort frontage in the snow.
     if(s%768===38||s%768===72||s%768===102){
      billboard(fir[j%4],a,t*(13+j%3),-.45,3.54,7.9)
     }
     continue
    }
    if((i%2===0&&thick||j===6)&&a.z>4){
     const H=8+.31*j;
     billboard(fir[j%4],a,t*(15+j%7),-2.75,H*.51,H)
    }
    if(thick?i%3===1:j<2){
     const H=thick?7+.22*j:9;
     billboard(fir[(j+1)%4],a,t*(10.2+j%4),thick?-.4:-4.5,H*.43,H)
    }
   }
  }
  function asphalt(a,b,i,bend){
   const s=a.s;
   if(a.z>112)box(a,b,-7.6,7.6,'#d9e6fa');
   if(ice(s)){
    box(a,b,-7,7,'#3a9bd58c');
    const x=sin(s*13.1)*4;
    poly('#baedff5a',a.p(x-1.1),b.p(x+.41),b.p(x+.71),a.p(x+.2));
    const u=cos(s*7.17)*5;
    poly('#d5ffff48',a.p(u-1.2),b.p(u+.1),a.p(u));
    line('#e3feffab',a.scale*.025,a.p(u-.98),a.p(u-.52));
    line('#ddfafb8f',a.scale*.03,a.p(x-1.8),b.p(x+.26))
   }
   if(i%6<3)box(a,b,-.065,.065,'#ea8e40b3');
   for(const t of [-1,1]){
    if(t>0&&gap(s))continue;
    if(Math.sign(bend)===t&&abs(bend)>.008){
     const off=v=>t*(2.7+.25*sin(v.s*.13));
     poly('#7088ac55',a.p(off(a)),b.p(off(b)),b.p(off(b)+.26),a.p(off(a)+.26))
    }
    box(a,b,t*6.25,t*6.8,'#acc1de8e');
    box(a,b,t*6.78,t*7.6,t===1?'#9badcb':'#e8f7ff');
    if(a.z<88&&dense(s,t)){
     const shade=v=>t*(5.8+1.26*sin(v.s*.321)+.55*cos(v.s*.87));
     poly('#34589523',a.p(7.25*t),b.p(7.25*t),b.p(shade(b)),a.p(shade(a)))
    }
   }
  }
  function cable(a){
   for(const t of [-1,1]){
    const x=11.9*t,p=a.p(x,12.3);
    if(p.z<1)return;
    line('#182842',p.k*.36,a.p(x),p);
    line('#7687a7',p.k*.14,a.p(x-.13),a.p(x-.13,12.3));
    line('#27354d',p.k*.33,a.p(x-1.1,12.3),a.p(x+1.1,12.3));
    line('#ff9850',p.k*.12,a.p(x,12.3),a.p(x,12.8));
    halo(c,p.x,p.y,p.k*1.12,p.k*1.12,'255,92,20',.9)
   }
   const lift=x=>10.88+1.42*x*x/(11.9*11.9);
   for(let j=0;j<8;j++){
    const x=(j-4)*2.975,y=x+2.975;
    line('#1c2942',a.scale*.04,a.p(x,lift(x)),a.p(y,lift(y)))
   }
   const pos=((r.t+60)*.82+a.s*.15+7)%35-17.5;
   if(abs(pos)<11.8)billboard(art.cabin,a,pos,lift(pos)-3.1,2.38,3.14)
  }
  function segment(a,b,i,bend){
   const s=a.s;
   for(const t of [-1,1]){
    if(t>0&&gap(s))continue;
    const off=t*7.04,p=a.p(off),q=b.p(off);
    if(p.z<.48||q.z<.48)continue;
    const A=bank(s,t),B=bank(b.s,t),u=a.p(t*7.54,A),v=b.p(t*7.54,B);
    poly(t===1?'#9caed1':'#c8d6ee',p,q,v,u);
    poly(t===1?'#baceec':'#d8e1f1',p,q,b.p(t*7.28,B*.75),a.p(t*7.28,A*.75));
    poly(t===1?'#e1eaff':'#fff7ed',u,v,b.p(t*9.8,B+.11),a.p(t*9.8,A+.11));
    if(abs(bend)>.009&&Math.sign(bend)===-t){
     stripe(a,b,t*7.18,.25,.53,i%4<2?'#ff5931':'#fff7ec');
     stripe(a,b,t*7.18,.76,.07,'#fff8ee');
     if(i%5===0){
      line('#34496a',p.k*.089,p,a.p(off,2.14));
      billboard(turns[t<0?1:0],a,off,1.31,1.26,1.26)
     }
    }
    if(i%6===0&&i%5!==0&&(s%768>=106||s%24)){
     const height=i%12===0?2.62:1.86;
     line('#2a3752',p.k*.111,p,a.p(off,height));
     line('#ed4136',p.k*.104,a.p(off,.27),a.p(off,height));
     line('#fff9e4',p.k*.111,a.p(off,height-.63),a.p(off,height-.27));
     const tip=a.p(off,height);
     halo(c,tip.x,tip.y,p.k*.42,p.k*.45,'255,113,32',.9)
    }
    if(ice(s+30)&&!ice(s+28)){
     line('#35466a',p.k*.106,p,a.p(off,2.19));
     billboard(art.ice,a,off,1.6,2.25,1.17)
    }
    if(s%768<106&&s%24===0){
     line('#293555',p.k*.156,p,a.p(off,5.42));
     line('#ffd69d',p.k*.24,a.p(off,4.91),a.p(off,5.48));
     const lantern=a.p(off,5.19);
     halo(c,lantern.x,lantern.y,p.k*2,p.k*2,'255,153,48',.89);
     halo(c,lantern.x,lantern.y,p.k*.56,p.k*.7,'255,233,162',1)
    }
    if(s===38||s===r.target){
     line('#16273d',p.k*.265,p,a.p(off,7.4));
     line('#ff5031',p.k*.092,a.p(off,.46),a.p(off,5.1))
    }
   }
   if(s===38||s===r.target)billboard(s===38?art.start:art.finish,a,0,5.09,14.46,2.38);
   if(s%768===112&&!gap(s))cable(a)
  }
  function atmosphere(){
   const t=r.t,scale=Math.min(w,h)*.0016;
   c.save();
   // Snow at three depths drifts in the wind and streams past the car.
   for(let layer=1;layer<=3;layer++){
    c.strokeStyle=['','#f9feff92','#ffffffb0','#f4fbffd4'][layer];
    c.lineWidth=scale*layer*.63;c.beginPath();
    for(let j=0;j<80/layer;j++){
     const seed=j+layer*141;
     const x=((seed*.618+sin(.76*t+seed)*.024+t*layer*.023-.085*camAngle)%1+1)%1;
     const y=((seed*.1723+layer*t*.064+sin(seed*3.3)*.1+r.s*.00051*layer)%1+1)%1;
     const dx=(x-.5)*r.v*.13,dy=(y-.42)*r.v*.1;
     c.moveTo(x*w,y*h);c.lineTo(x*w+scale*layer*(.72+dx),y*h+scale*layer*(1.53+dy))
    }
    c.stroke()
   }
   c.restore()
  }
  return {dry:art.snow,turns,foundation,treesAt,asphalt,segment,atmosphere,edge:7.6,far:'#d9e6fa'}
 }
 return {scene,lot}
})();
