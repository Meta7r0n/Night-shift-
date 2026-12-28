'use strict';
// Pacific forest. Distant canopy, moving trunk rows and road furniture use
// different depth planes. All station markers repeat at the lap seam.
const Redwoods=(()=>{
 const {canvas,halo}=Chassis,{sin,cos,abs,PI}=Math,{clamp,mix}=NS;
 const forest=document.getElementById('woodsView');
 const bark=[],plants=[],turns=[],surfaces=[],boards={};
 let seed=4933,timber,blaze,granite;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const salt=i=>{let t=sin(i*45.237+71)*3942.881;return t-Math.floor(t)};
 function tile(w,h,draw){
  const t=canvas(w,h),g=t.getContext('2d');
  const rect=(col,...coords)=>{g.fillStyle=col;g.fillRect(...coords)};
  const path=(col,...p)=>{g.fillStyle=col;g.beginPath();g.moveTo(...p[0]);for(let a of p.slice(1))g.lineTo(...a);g.fill()};
  draw(g,rect,path);return t
 }
 function texture(dirt){
  return tile(768,1024,(g,rect,path)=>{
   const img=g.createImageData(768,1024),a=img.data;
   for(let y=0;y<1024;y++)for(let x=0;x<768;x++){
    let i=(y*768+x)*4,u=x+sin(y*PI/512)*3,k=abs(u-384);
    const rut=Math.min(abs(k-66),abs(k-197),abs(k-318));
    const grain=(rand()-.5)*(dirt?54:32)+sin(u*.34)*2+sin(u*1.07)*2;
    const worn=dirt?Math.max(0,1-rut/30)*26+Math.max(0,k-324)*.46:Math.max(0,k-314)*.34;
    const n=grain-worn+6*sin(.061*u+.75*cos(y*.0184))+3*sin(u*.012);
    a[i]=(dirt?161:85)+n;a[i+1]=(dirt?106:87)+n*.84;a[i+2]=(dirt?65:84)+n*.68;a[i+3]=255
   }
   g.putImageData(img,0,0);
   for(let j=0;j<(dirt?6400:1900);j++){
    const x=dirt&&j%3?rand()*768:(j%2?768:0)+(j%2?-1:1)*rand()**2*133,y=rand()*1024;
    const q=rand()*5;
    path(['#ffcd749a','#32251799','#ce7626b0','#936334a6'][j%4],[x,y],[x+q*1.6,y+q],[x-q,y+1.2])
   }
  })
 }
 function prepare(sign){
  if(surfaces.length)return;
  surfaces.push(texture(false),texture(true));
  for(let i=0;i<5;i++){
   bark.push(tile(254,1250,(g,rect,path)=>{
    g.beginPath();g.moveTo(14,1250);
    g.bezierCurveTo(84,1076,51,212,70,0);g.lineTo(179,0);g.bezierCurveTo(197,640,162,1060,245,1250);g.clip();
    rect('#4b291e',0,0,254,1250);
    if(forest.naturalWidth){
     if(i%2){g.translate(254,0);g.scale(-1,1)}
     // Alternating lengths break up repeated seams on the giant trunks.
     g.drawImage(forest,369+i*8,12,114,377,15,-50,222,895);
     g.drawImage(forest,355+i*8,84,134,421,6,657-i*44,245,598+i*44)
    }
    for(let j=0;j<1100;j++){
     const x=39+rand()*179,y=rand()*1270;
     rect(j%4?'#1f100d4b':'#fd985946',x,y,rand()*4,rand()*121);
    }
    const shade=g.createLinearGradient(35,0,224,0);
    shade.addColorStop(0,'#101c16cf');shade.addColorStop(.49,'#512b1c33');shade.addColorStop(.76,'#ed773220');shade.addColorStop(.86,'#ffb963a8');shade.addColorStop(1,'#182710ba');
    rect(shade,0,0,254,1250);
    for(let j=0;j<290;j++){
     let x=rand()*254,y=1260-rand()**3*205;
     g.beginPath();g.ellipse(x,y,rand()*5,rand()*18,.24,0,PI*2);
     g.fillStyle=j%3?'#17351d70':'#80953e66';g.fill()
    }
   }));
   plants.push(tile(340,184,(g,rect,path)=>{
    for(let j=0;j<47;j++){
     let x=rand()*280+30,y=188,dx=(rand()-.5)*179,d=rand()*130+30;
     const color=['#102719','#1c351f','#304718','#41601f','#689028','#a7bf48'][Math.floor(j/9)];
     for(let k=0;k<15;k++){
      const t=k/15,b=x+dx*t,z=y-d*(1-(1-t)**2)+t*t*26;
      const r=12*(1-t)+2;
      path(color,[b-2,z+10],[b+2,z+9],[b+dx/15+1,z-2*d*(1-t)/15],[b+dx/15-2,z-2*d*(1-t)/15]);
      for(let v of [-1,1]){
       const q=r*(.52+rand()*.73);
       path(color,[b,z+5],[b+v*q,z-4],[b+v*1.42*q,z-10],[b+v*.36*q,z-3],[b,z])
      }
     }
    }
   }))
  }
  for(const t of [-1,1])turns.push(tile(100,100,(g,rect,path)=>{
   rect('#111a19',1,1,98,98);rect('#ffb632',5,5,90,90);
   if(t===1){g.translate(100,0);g.scale(-1,1)}
   path('#182021',[54,9],[82,9],[45,50],[82,91],[54,91],[14,50])
  }));
  blaze=tile(100,124,(g,rect,path)=>{
   rect('#e2faff',2,2,96,120);rect('#0461ac',6,6,88,112);
   path('#fff',[49,13],[18,48],[34,48],[14,71],[86,71],[66,48],[82,48]);
   g.fillStyle='white';g.font='bold 37px sans-serif';g.fillText('22',26,108)
  });
  timber=tile(300,150,(g,rect)=>{
   for(let j=0;j<4;j++)for(let k=0;k<7-j;k++){
    const x=24+21*j+42*k,y=130-35*j;
    for(const [color,r] of [['#311f12',22],['#cb8747',18],['#95622f',13],['#d89d60',12],['#a36537',6]]){
     g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
    }
   }
  });
  granite=tile(280,196,(g,rect,path)=>{
   path('#262c27',[1,186],[16,104],[87,23],[145,5],[235,31],[275,150],[258,192]);
   path('#616457',[16,104],[87,23],[132,30],[164,130],[36,175]);
   path('#363d3a',[87,23],[145,5],[235,31],[249,103],[132,30]);
   path('#7d7a63',[16,104],[87,23],[132,30],[102,71]);
   path('#6e802d',[44,83],[87,20],[147,5],[225,30],[172,29],[126,46],[106,39]);
   for(let i=0;i<1800;i++)rect(i%2?'#1f31213d':'#efe0a731',25+rand()*209,56+rand()*103,rand()*4,rand()*6)
  });
  boards.finish=sign('FINISH','NIGHTSHIFT   /   REDWOODS','#f4eac7','#173326',true);
  for(const ev of NS.venues.find(v=>v.secret).events){
   boards[ev.id]=sign(ev.label.toUpperCase(),'REDWOODS   /   '+ev.laps+' LAPS',['#e4ff60','#aafaff','#ffbb61','#ffd690'][ev.tier-1],'#10272a',true)
  }
  boards.entry=sign('PRAIRIE CREEK','NORTH RIDGE    •    101','#fffadc','#1b412e');
  boards.lot=sign('MILL  22','RALLY    /    SERVICE PARK','#fff5db','#0a4584');
  boards.jump=sign('CREST','HOLD STRAIGHT','#161413','#ffbe34');
  boards.bridge=sign('ELK RIVER','TIMBER BRIDGE','#ffefc8','#56331c')
 }
 function scene({c,w,h,hz,camAngle,r,sign,box,stripe,poly,line,billboard,slice}){
  prepare(sign);
  const {route,spur,rally}=r,dirt=spur||rally;
  const {tier}=r.event;
  const creek=s=>tier===2&&(s>=200&&s<=336||s>=644&&s<=776);
  const trail=tier?['#bfe251','#93eeff','#ff992b','#fe5a36'][tier-1]:'#f6cf85';
  const edge=rally?6.38-.41*r.event.tier:spur?4.6:7.6;
  const u=s=>rally?route.local(s):s;
  const bridge=s=>!dirt&&!r.drag&&s>=1616&&s<1832;
  const exit=r.venue.turnout;
  const fork=s=>!dirt&&!r.drag&&exit?.open(s);
  const trackX=s=>7.3+(s-exit.start)*.044;
  const lot=s=>spur&&s>=110;
  const sw=Math.max(w*1.25,h*2.42),sh=sw*.55,top=Math.min(0,hz-.748*sh);
  c.fillStyle='#30381e';c.fillRect(0,0,w,h);
  if(forest.naturalWidth)c.drawImage(forest,-(sw-w)*(.5+.4*sin(camAngle)),top,sw,sh);
  halo(c,w*(.66+.21*cos(camAngle)),hz-h*.19,h*.62,h*.8,'255,216,119',.45);
  function foundation(a,b){
   const s=u(a.s);
   for(const t of [-1,1]){
    const river=bridge(s);
    if(creek(s)){
     box(a,b,0,28*t,'#316569');
     for(let j=0;j<3;j++){
      const x=t*(edge+1.5+j*3+sin(s*.7+j));
      line('#94dad883',a.scale*.08,a.p(x),a.p(x+1.2*t))
     }
     continue
    }
    box(a,b,0,42*t,river?'#456d67':lot(s)?'#79685a':sin(s*.24)>0?'#3a3920':'#433722');
    if(river)continue;
    box(a,b,edge*t,(edge+1.29)*t,dirt?'#835034':'#796044');
    if(lot(s)){
     if(s%4===0)line('#ecdcb092',a.scale*.094,a.p(5*t),a.p(12*t));
     if(s%4===0&&s<156)line('#4d433b',a.scale*.22,a.p(11*t),a.p(11*t,0.19));
    }
    if(t===1&&fork(s)){
     const x=trackX(s);
     box(a,b,6.7,x+3,'#93623d');
     for(const off of [-.96,.96])line('#57381f',a.scale*.32,a.p(x+off),b.p(x+off+.088))
    }
   }
  }
  function treesAt(a,i){
   const s=u(a.s);
   if(a.z<2||a.z>158)return;
   const index=Math.round(s/2);
   for(const t of [-1,1]){
    const n=salt(index+65*t),opening=t>0&&fork(s);
    if(bridge(s))continue;
    const start=lot(s)?14:opening?18:creek(s)?19:edge;
    if(creek(s)&&index%4===0)billboard(granite,a,t*(edge+3+n*4),-.36,3.2,1.61);
    if(tier===4&&index%4===0&&t*route.curve(s)<.001)
     billboard(granite,a,t*(start+3+n*2),-.52,6+n,4+n*3);
    if(index%4===(t>0?0:2)){
     const x=t*(start+3+n*6),width=3.4+n*5.3;
     c.globalAlpha=clamp((158-a.z)/83,0,.97);
     billboard(bark[Math.floor(n*5)],a,x,-.45,width,width*(4.6+salt(i+7)*2.7));
     if(a.z<90)billboard(plants[(abs(index)+1)%5],a,x,-.14,width*1.25,2.7);
     c.globalAlpha=1
    }
    if(index%2===0&&a.z<90)billboard(plants[abs(index)%5],a,t*(start+2.1+n),-.18,5.6+n,1.4+n*1.47);
    if(!opening&&!lot(s)&&!creek(s)&&a.z<95){
     if((!dirt&&s%112===0||tier===3&&index%6<=1)&&t===(s%144<72?-1:1))
      billboard(timber,a,t*(edge+3.8),-.04,6.4,3.2);
     if(tier===1&&index%3===0)billboard(plants[abs(index)%4],a,t*(edge+1.4),-.09,3.2,1.13);
    }
   }
  }
  function asphalt(a,b,i,bend){
   const s=u(a.s);
   if(!dirt){
    for(let t of [-1,1]){
     box(a,b,.075*t,.194*t,'#ffc849');
     if(t<0||!fork(s))box(a,b,t*6.97,t*7.115,'#faf2db');
     if(s%12===0)box(a,b,t*3.5,t*3.61,'#ebeddaaa');
     if(bridge(s))box(a,b,t*7.15,t*7.54,'#69402a');
    }
    if(fork(s)){
     const x=trackX(s);
     box(a,b,7.38-salt(i)*.22,7.62,'#935930ad');
     for(let j=0;j<5&&a.z>2&&a.z<42;j++){
      const p=a.p(7+salt(i+j)*2.66);
      line(j%2?'#41250f92':'#e3b06879',p.k*.044,p,{x:p.x+p.k*.092,y:p.y+p.k*.026})
     }
     if(s<464)for(let off of [-.96,.96]){
      line('#573421bb',a.scale*.28,a.p(x+off-.81),b.p(x+off-.694))
     }
    }
   }else if(rally&&route.jumps.some(j=>s>=j-10&&s<j&&s%4===0)){
    box(a,b,-edge,edge,'#ed9a3888')
   }
   if(bridge(s)){
    if(s%6===0)box(a,slice(a.s+.18),-edge,edge,'#231f1b91');
    return
   }
   // Dappled light and shadows that stay pinned to the road.
   const light=.5+.32*sin(s*.129)+.18*cos(s*.57);
   if(a.z<100&&!lot(s)){
    box(a,b,-edge,edge,'rgba(5,19,29,'+(.31-light*.28)+')');
    if(s%10===0&&a.z>3)poly('#10171352',a.p(-edge),b.p(-edge),slice(a.s+7).p(edge),slice(a.s+4).p(edge));
    if(s%6===0&&a.z>3){
     const p=a.p(edge*sin(s*.411));halo(c,p.x,p.y,p.k*(2+light*4),p.k*.46,'255,221,134',.33)
    }
   }
   if(a.z>66)box(a,b,-edge,edge,'rgba(94,120,104,'+clamp((a.z-66)*.006,0,.77)+')')
  }
  function segment(a,b,i,bend){
   if(a.z>134||a.z<1.1)return;
   const s=u(a.s),k=a.scale;
   const end=!spur&&a.s===r.target;
   const label=end?boards.finish:rally&&s===0?boards[r.event.id]:spur&&s===164?boards.lot:!dirt&&s===76?boards.entry:bridge(s)&&s===1616?boards.bridge:null;
   for(const t of [-1,1]){
    const x=t*(edge-.08);
    if(a.p(x).z<.84||b.p(x).z<.84)continue;
    if(label)line('#221b15',k*.28,a.p(x),a.p(x,5.84));
    if(lot(s))continue;
    if(bridge(s)){
     for(let y of [.4,1.1,5.94])stripe(a,b,x,y,.22,'#573427');
     if(s%8===0){
      line('#48291f',k*.39,a.p(x),a.p(x,6.1),a.p(0,6.1));
      line('#b77949',k*.09,a.p(x),a.p(x,6.05));
      line('#623d2a',k*.29,a.p(x,.33),slice(a.s+8).p(x,5.94))
     }
    }else if(t===1&&fork(s)){
     if(exit?.markers.includes(s)&&a.z>2){
      line('#4b3721',k*.16,a.p(10.6),a.p(10.6,2.6));
      billboard(blaze,a,10.6,1.36,1.15,1.43)
     }
     if(s%10===0&&a.z>2){
      // Keep the wheel tracks legible and fade near-camera fronds.
      c.globalAlpha=clamp((a.z-2)*.2,0,1);
      billboard(plants[i%5],a,9.1,-.08,3.28,.66+salt(i)*.45);
      billboard(plants[(i+1)%5],a,13.5,-.08,4.75,1.79);
      c.globalAlpha=1
     }
    }else{
     if(!dirt||creek(s)){
      for(const y of [.45,.74])stripe(a,b,x,y,.14,'#563521');
      stripe(a,b,x,.88,.038,'#b88858')
     }else if(s%40<20)line(trail,k*.052,a.p(x,.72),b.p(x,.72));
     if(s%(dirt?10:6)===0){
      line('#4d3021',k*.184,a.p(x),a.p(x,1.04));
      line(dirt?trail:'#ffeeb2',k*.19,a.p(x,.81),a.p(x,1.014))
     }
    }
    if(t*bend<-.008&&s%12===0){
     line('#403129',k*.141,a.p(x),a.p(x,2.12));billboard(turns[t>0?0:1],a,x,1.12,1.18,1.18)
    }
    if(rally&&route.jumps.some(j=>s===j-22)){
     line('#382019',k*.11,a.p(x),a.p(x,1.7));billboard(boards.jump,a,x,1.28,3,.64)
    }
   }
   if(dirt&&!lot(s)&&s%80===20){
    const t=s%160===20?1:-1,x=t*(edge+.36);
    line('#352b1d',k*.09,a.p(x),a.p(x,3.56));
    const flap=t*(.8+.09*sin(r.t*4+s));
    poly(trail,a.p(x,3.54),a.p(x+flap,3.21),a.p(x,2.83))
   }
   if(label)billboard(label,a,0,4.04,edge*2,1.88);
   if(rally&&s===0&&!end&&a.s>0&&a.z>2){
    for(let j=-8;j<8;j++)box(a,slice(a.s+.71),j*edge/8,(j+1)*edge/8,j%2?'#302920':'#f4eedc')
   }
  }
  function atmosphere(){
   // Low shafts between the trunks and crushed leaves over the camera
   // as it breaks through the overgrown entrance.
   c.save();c.globalCompositeOperation='screen';
   const x=w*(.65+.24*cos(camAngle));
   const beam=c.createLinearGradient(x,0,x-h*.51,h*.68);
   beam.addColorStop(0,'#ffc4544a');beam.addColorStop(1,'#ffe78d00');
   for(let i=0;i<5;i++){
    const dx=x+h*(i*.085+.013*sin(r.s*.022+i));
    c.fillStyle=beam;c.beginPath();c.moveTo(dx,0);c.lineTo(dx+h*(i%2?.014:.072),0);
    c.lineTo(dx-h*.47,h*.7);c.lineTo(dx-h*.59,h*.7);c.fill()
   }
   c.restore();
   // Two edge fronds replace six overlapping full-height textures.
   if(spur&&r.s<17){
    const t=r.s/17;
    c.globalAlpha=.82*(1-t);
    c.drawImage(plants[0],-w*(.12+t*.35),h*(.38+t*.4),w*.55,h*.63);
    c.drawImage(plants[2],w*(.57+t*.35),h*(.38+t*.4),w*.55,h*.63);
    c.globalAlpha=1
   }
  }
  return {atmosphere,dry:surfaces[+dirt],edge,foundation,treesAt,asphalt,turns,segment}
 }
 // Fixed camera, facing the marked bays at the end of the same spur.
 function lot(c,w,h){
  const y=h*.48,sw=Math.max(w,h*1.72);
  c.fillStyle='#233119';c.fillRect(0,0,w,h);
  if(forest.naturalWidth)c.drawImage(forest,(w-sw)*.5,y-sw*.33,sw,sw*.412);
  c.drawImage(surfaces[0],0,y,w,h-y);
  for(let i=-6;i<=6;i++){
   const x=w*.5+i*w*.236;
   c.fillStyle='#dfcc9d';c.beginPath();c.moveTo(x,y);c.lineTo(x+(i*w*.19),h);c.lineTo(x+(i*w*.19)+8,h);c.lineTo(x+2,y);c.fill();
   c.fillStyle='#302219';c.fillRect(x-w*.091,y-h*.026,w*.18,h*.044);
   c.fillStyle='#b89461';c.fillRect(x-w*.091,y-h*.026,w*.18,h*.01)
  }
  for(const t of [-1,1]){
   const x=w*.5+t*w*.39;
   c.drawImage(bark[t+2],x-h*.131,y-h*1.21,h*.26,h*1.23);
   c.drawImage(plants[2+t],x-h*.24,y-h*.172,h*.48,h*.19);
  }
  halo(c,w*.72,h*.27,h*.68,h*.57,'255,205,107',.48)
 }
 return {scene,lot}
})();
