'use strict';
// Shonan Coast. The sky and distant water pan with heading. Everything
// from the foam line inland is projected in metres from the road.
const Coast=(()=>{
 const {canvas,halo}=Chassis,{sin,cos,PI,abs}=Math,{clamp,mix}=NS;
 const vista=document.getElementById('shoreView'),tau=2*PI;
 const bushes=[],palms=[],shades=[],turns=[],flags=[],shops=[],towers=[];
 const paint=['#ea4a44','#06a9b6','#f3a72e','#3178b0','#fc6653'];
 const timber=['#ba774c','#d69059','#d99863','#b87148','#f3ad74'];
 const ink='#212538',cream='#fff4cf',sea='#0a6172';
 let dry,wheel,guard,beacon,finish,bridgeSign,boat;
 // Small reusable pieces of scenery, rendered once at full detail.
 function sprite(w,h,draw){
  const el=canvas(w,h),g=el.getContext('2d');
  const rect=(col,...p)=>{g.fillStyle=col;g.fillRect(...p)};
  const path=(col,...p)=>{
   g.fillStyle=col;g.beginPath();g.moveTo(...p[0]);
   for(let j=1;j<p.length;j++)g.lineTo(...p[j]);
   g.closePath();g.fill()
  };
  const stroke=(col,size,...p)=>{
   g.strokeStyle=col;g.lineWidth=size;g.beginPath();g.moveTo(...p[0]);
   for(let j=1;j<p.length;j++)g.lineTo(...p[j]);g.stroke()
  };
  draw(g,rect,path,stroke);return el
 }
 function prepare(sign){
  if(dry)return;
  let seed=8319;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  dry=sprite(768,1024,g=>{
   const img=g.createImageData(768,1024);
   const grain=Array.from({length:768},()=>rand()*5);
   for(let y=0,k=0;y<1024;y++)for(let x=0;x<768;x++){
    const fade=sin(x*.058+sin(y*PI/512)*.25),v=rand()*29+grain[x]+4*fade;
    img.data[k++]=74+v;img.data[k++]=68+v;img.data[k++]=79+v;img.data[k++]=255
   }
   g.putImageData(img,0,0)
  });
  for(let i=0;i<4;i++){
   palms.push(sprite(432,768,(g,rect,path,stroke)=>{
    const lean=[-57,16,54,-13][i],cx=216+lean,cy=151;
    for(let j=0;j<66;j++){
     const v=j/66,x=216+lean*v*v,y=768-617*v,r=13-6*v;
     rect('#513330',x-r,y-12,r*2,13);rect('#c47944',x+r*.28,y-12,r*.72,11);
     stroke('#281f2a',2,[x-r,y-6],[x+r,y-2])
    }
    // Individually tapered leaflets, on drooping fronds.
    for(let j=0;j<23;j++){
     const a=j*2.399+i,dx=cos(a)*(123+rand()*35),dy=sin(a)*85+rand()*49;
     const bow=40+rand()*57;
     const at=t=>[cx+dx*t,cy+dy*t-4*bow*t*(1-t)];
     const col=['#152d37','#263b36','#37432f','#41542c','#637339'][j%5];
     for(let k=0;k<36;k++){
      let t=k/36,[x,y]=at(t),[xx,yy]=at(t+.04),L=(17+rand()*28)*sin(PI*t)**.62;
      stroke(col,3,[x,y],[xx,yy]);
      path(k%5?col:'#937b35',[x,y],[xx,yy],[x+dx*.077+L*.29,y+L]);
      path(col,[x,y],[xx,yy],[x+dx*.108-L*.24,y-L*.36])
     }
    }
   }));
   bushes.push(sprite(220,104,(g,rect,path)=>{
    for(let j=0;j<250;j++){
     const x=17+185*rand(),y=30+rand()*63+abs(x-110)*.14;
     g.fillStyle=['#1d2730','#243832','#38472b','#69672e','#9c8033'][clamp(Math.floor(4.3-y*.046+rand()*2),0,4)];
     g.beginPath();g.arc(x,y,4+rand()*12,0,tau);g.fill()
    }
    for(let j=0;j<22;j++){
     const x=rand()*194;
     path(j%2?'#a98740':'#546128',[x,99],[x+rand()*29,rand()*75],[x+9,99])
    }
   }));
   shades.push(sprite(240,230,(g,rect,path,stroke)=>{
    rect('#764735',116,53,7,168);rect(cream,121,54,3,154);
    for(let j=0;j<8;j++){
     const p=u=>[120+119*sin(u*PI/8-PI/2),72+14*sin(u*PI/8)];
     let [x,y]=p(j),[X,Y]=p(j+1),col=j%2?cream:paint[i];
     path(col,[120,4],[60+x*.5,21],[x,y],[X,Y],[60+X*.5,21]);
     path(j%2?'#eca578':ink,[x,y-1],[(x+X)/2,y+11],[X,Y-1])
    }
    for(let x of [27,145]){
     stroke('#784139',6,[x,224],[x+23,176],[x+56,224]);
     path(cream,[x,201],[x+8,148],[x+55,148],[x+62,201]);
     for(let z=0;z<3;z++)rect(paint[i],x+10+z*15,148,7,53)
    }
   }));
   flags.push(sprite(90,360,(g,rect,path)=>{
    rect(ink,5,0,5,360);
    path(paint[i],[10,0],[87,17],[73,266],[10,244]);
    g.translate(27,126);g.rotate(-PI*.5);g.textAlign='center';
    g.fillStyle=cream;g.font='italic 700 46px Drive, sans-serif';g.fillText(['SURF','COAST','SHONAN','OCEAN'][i],0,35,205)
   }));
   towers.push(sprite(200,540,(g,rect)=>{
    rect('#514457',78,4,55,24);rect('#332d44',4,32,187,508);
    rect('#e29877',145,25,48,515);
    for(let j=0;j<17;j++){
     let y=30+j*30;
     rect('#9b665c',0,y,197,4);rect('#f9bc89',141,y,58,4);
     for(let k=0;k<7;k++)rect(rand()<.18?'#ffd58d':k>=5?'#975553':'#49475e',9+k*26,y+6,21,18)
    }
   }))
  }
  guard=sprite(256,312,(g,rect,path,stroke)=>{
   for(let x of [53,177])stroke('#593c31',9,[x,176],[x*1.22-24,309]);
   stroke('#593c31',7,[43,297],[181,180]);stroke('#593c31',7,[192,297],[54,180]);
   rect(cream,37,66,163,109);rect('#df5442',38,129,161,43);
   for(let x of [47,99,151])rect('#254654',x,78,41,43);
   path('#ea493d',[8,68],[91,37],[159,37],[230,68]);
   rect('#ffcf98',17,65,199,6);rect('#74503f',13,179,221,14);
   rect(cream,111,132,11,34);rect(cream,99,143,35,11);
   stroke(ink,4,[138,40],[138,0]);path('#ff3b30',[138,0],[210,11],[138,23]);
   for(let i=0;i<7;i++)rect('#e5ad73',184+6*i,201+i*16,36,5);
   stroke('#65402e',5,[190,186],[234,311])
  });
  boat=sprite(162,200,(g,rect,path)=>{
   path('#ef8463',[75,48],[72,167],[3,167]);
   path(cream,[83,0],[86,168],[151,168]);
   rect(ink,77,2,4,175);path(ink,[0,176],[162,176],[140,198],[21,198])
  });
  beacon=sprite(200,410,(g,rect,path)=>{
   path('#ffdeb4',[38,410],[70,124],[131,124],[167,410]);
   for(let j=0;j<2;j++)path('#ca453d',[62-14*j,185+122*j],[139+14*j,185+122*j],[145+14*j,240+122*j],[56-14*j,240+122*j]);
   path('#49334359',[38,410],[70,124],[107,124],[100,410]);
   rect(ink,44,108,112,16);rect(ink,63,48,74,61);rect('#ffef95',72,58,56,42);
   path(ink,[46,49],[99,16],[154,49]);rect(ink,98,0,4,20);
   for(let j=0;j<4;j++)rect(ink,93,154+j*60,12,23)
  });
  wheel=sprite(630,630,(g,rect,path,stroke)=>{
   g.translate(315,315);
   for(const [rad,width,col] of [[298,9,ink],[298,4,'#ff8c64'],[274,4,cream],[153,6,'#bb4549'],[48,24,ink],[42,6,cream]]){
    g.beginPath();g.arc(0,0,rad,0,tau);g.strokeStyle=col;g.lineWidth=width;g.stroke()
   }
   for(let j=0;j<32;j++){
    g.rotate(tau/32);
    stroke('#532638',3,[0,0],[0,300]);stroke(cream,1.5,[0,48],[0,298]);
    stroke('#f69d66',4,[0,295],[53,268]);stroke(ink,3,[0,274],[58,294]);
    for(let y=66;y<300;y+=24)rect('#ffe877',-2,y,5,5)
   }
  });
  for(const t of [-1,1])turns.push(sprite(110,110,(g,rect,path)=>{
   rect(ink,0,0,110,110);rect('#ffe047',4,4,102,102);g.translate(55,55);g.scale(t,1);
   path(ink,[-33,-41],[-4,-41],[34,0],[-4,41],[-33,41],[5,0])
  }));
  for(const [i,title] of ['SURF CLUB','ICE CREAM','ARCADE','SUNSET DINER','BOARD RENTAL','PIER 76'].entries())
   shops.push(sign(title,['S H O N A N','S O F T   S E R V E','G A M E S','O P E N   L A T E','S U R F   S H O P','O C E A N   P A R K'][i],cream,[sea,'#d8526c','#612267','#bc3728','#2b5884',ink][i]));
  finish=sign('FINISH','S H O N A N    C O A S T',cream,sea,true);
  bridgeSign=sign('BREAKWATER','O C E A N    P A R K    ↑',cream,'#185e77')
 }
 function scene({c,w,h,hz,camAngle,r,sign,box,stripe,poly,line,billboard,slice}){
  prepare(sign);
  const W=Math.max(w*1.88,h*2.03),H=W/3;
  if(r.event.loop)camAngle=sin(camAngle);
  const pan=clamp(W*.528-w*.5+camAngle*w*.46,0,W-w);
  const skyTop=hz-H*.636;
  const time=r.t;
  c.fillStyle='#194e65';c.fillRect(0,0,w,h);
  if(vista.naturalWidth)c.drawImage(vista,-pan,skyTop,W,H);
  else{c.fillStyle='#ffac79';c.fillRect(0,0,w,hz)}
  // Small moving glints underneath the sun, with sailboats farther out.
  const sunX=W*.654-pan;
  for(let i=0;i<72;i++){
   const x=sunX+w*.089*sin(i*37.1)*sin(i*8.1),y=hz+h*(.014+.127*(i/72)**2);
   c.fillStyle='rgba(255,231,160,'+(.38+.34*sin(time*3+i*.6))+')';
   c.fillRect(x,y,2+w*.014*abs(cos(i)),1)
  }
  for(let i=0;i<5;i++){
   const x=w*(.12+i*.27-.47*camAngle)+time*(i%2?-.8:.56),k=Math.min(h,w)*(.024+i%3*.012);
   c.drawImage(boat,x,hz-k*.81+sin(time+i)*.8,k*.81,k)
  }
  for(let i=0;i<6;i++){
   const x=w*(.23-camAngle*.43+.036*i+.012*time),y=hz-h*(.17+.024*cos(i*2.4)+.03*sin(.31*time+i));
   const k=Math.min(w,h)*.01,tip=y-k*(.34+.52*sin(i+time*4));
   line('#312333b3',k*.17,{x:x-k,y:tip},{x,y},{x:x+k,y:tip})
  }
  const bridge=s=>s>=1560&&s<2010;
  const busy=s=>s<280||s>=760&&s<1470||s>3370;
  const tide=s=>30+4*sin(s*.021)+1.1*sin(s*.12+time*1.1)+.41*sin(s*.52-time*1.3);
  // Banded wet sand, white water and thin travelling crests. Both sides
  // of a section evaluate the same shared station, including on turns.
  function foundation(a,b){
   const s=a.s;
   if(bridge(s)){
    for(let t of [-1,1]){
     stripe(a,b,t*7.8,-.75,.8,'#302c43');
     if(s%32===0)stripe(a,b,t*6.9,-12,12,'#32344c')
    }
    return
   }
   const A=tide(s),B=tide(b.s);
   box(a,b,-43,-7.3,'#a5735e');
   if(!busy(s))box(a,b,-40,-10.25,'#777139');
   // Outside a bend, only the inland verge or the seaward edge can be in view.
   if(a.p(7.36).x>w+2&&b.p(7.36).x>w+2&&a.z<45)return;
   const point=(v,d,o)=>v.p(d+o,-1.15);
   const band=(x,y,col)=>poly(col,point(a,A,x),point(a,A,y),point(b,B,y),point(b,B,x));
   band(-1,1.8,'#81c9b695');band(-.75,.32,'#ffe7d7cc');
   band(1.1,1.29,'#f6f2ea9d');band(-3,-.53,'#d59b73');
   if(a.z<127){
    for(let j=0;j<3;j++){
     let d=3.2+j*4.2+1.26*cos(time*1.37+j+s*.06);
     line('#fdf2df97',a.scale*.106,point(a,A,d),point(b,B,d+.53))
    }
   }
   poly('#ffc880',a.p(10.8,.09),point(a,A,-2.63),point(b,B,-2.63),b.p(10.8,.09));
   poly('#f3b574',a.p(11,.075),a.p(13,-.08),b.p(13,-.08),b.p(11,.075));
   if(a.z<86){
    for(let j=0;j<6;j++){
     const x=13+abs(sin(s*3.127+j*9))*6;
     line('#9a5e4669',a.scale*.064,a.p(x,-.08-(x-11)*.07),a.p(x+.44,-.08-(x-10.56)*.07))
    }
   }
   stripe(a,b,11.25,-1.1,1.25,'#663d34');
   const boards=a.z<48?9:a.z<112?3:1;
   let v=a;
   for(let j=0;j<boards;j++){
    const u=j===boards-1?b:slice(mix(s,b.s,(j+1)/boards));
    poly(timber[abs(Math.floor(s*.25)*7+j*3)%5],v.p(7.39,.11),v.p(11.27,.11),u.p(11.27,.11),u.p(7.39,.11));
    if(boards===9)line('#56322dba',a.scale*.018,v.p(7.4,.11),v.p(11.27,.11));
    v=u
   }
   stripe(a,b,11.22,.08,.09,cream);
   if(a.z<72)stripe(a,b,9.56,.09,.038,'#854231')
  }
  function pier(a){
   const p=a.p(11);
   if(p.z<2||p.z>350)return;
   const b=slice(a.s+9);
   for(let x=12;x<72;x+=4){
    line('#302634',p.k*.54,a.p(x,-2.7),a.p(x,.35));
    line('#493036',p.k*.26,a.p(x,-1.83),a.p(x+4,.3));
    line(ink,p.k*.089,a.p(x,.34),a.p(x,1.3))
   }
   poly('#eaab72',a.p(11,.45),a.p(72,.45),b.p(72,.45),b.p(11,.45));
   line('#68363b',p.k*.53,a.p(11,.19),a.p(72,.19));
   line(cream,p.k*.097,a.p(11,1.29),a.p(72,1.29));
   if(a.s===3040){
    billboard(beacon,a,44,.35,14,29);
    const q=a.p(44,23.9);halo(c,q.x,q.y,q.k*6,q.k*6,'255,214,101',.64+.28*cos(time*3));
    return
   }
   if(a.s===988){
    // Steel coaster on the second pier, seen in silhouette across the cove.
    const rail=x=>a.p(x,3.1+9.2*sin((x-8)*.084)**2+6*cos(x*.051)**2);
    for(let x=13;x<71;x+=2){
     const q=rail(x),e=rail(x+2);
     line('#453444',q.k*.17,a.p(x,.35),q);
     line('#5e3942',q.k*.086,a.p(x,.35),e);
     line('#b53331',q.k*.58,q,e);
     line('#ffd97b',q.k*.123,q,e)
    }
    for(let j=0;j<4;j++){
     const x=14+(time*7+j*2+234)%56,q=rail(x);
     c.fillStyle=paint[j];c.fillRect(q.x,q.y-1.5*q.k,1.92*q.k,q.k*1.25)
    }
    billboard(shops[2],a,34,1.46,12,2.03);
    return
   }
   const off=a.s===156?47:38,center=a.p(off,19.8),R=16.2*center.k;
   if(center.z<4||center.x+R<0||center.x-R>w)return;
   for(const t of [-1,1]){
    line(ink,center.k*.98,a.p(off+t*9,.41),center);
    line('#f3915c',center.k*.41,a.p(off+t*9,.41),center)
   }
   c.save();c.translate(center.x,center.y);
   const angle=time*.072;
   c.rotate(angle);c.drawImage(wheel,-R,-R,2*R,2*R);c.rotate(-angle);
   // The cabins hang vertically even as the wheel turns.
   for(let j=0;j<32;j++){
    const t=angle+j*tau/32,x=R*.946*cos(t),y=R*.946*sin(t);
    c.fillStyle=ink;c.fillRect(x-.065*R,y,.13*R,.107*R);
    c.fillStyle=paint[j%5];c.fillRect(x-.059*R,y+.012*R,.118*R,.086*R);
    c.fillStyle=cream;c.fillRect(x-.046*R,y+.024*R,.092*R,.032*R)
   }
   c.restore();
   billboard(shops[5],a,off,1.38,11,1.9)
  }
  function shop(a,i){
   const b=slice(a.s+13.8),x=-12.8;
   const y=4.1+(abs(i)%3)*.43,col=paint[abs(i)%5];
   if(a.p(x).z<2||a.p(x).x<0&&b.p(-10.49).x<0)return;
   const facade=(v,d,lo,hi,color)=>poly(color,v.p(x,lo),v.p(x,hi),d.p(x,hi),d.p(x,lo));
   facade(a,b,0,y,['#733e47','#315465','#643648','#4b3e53','#614444'][i%5]);
   poly('#ffca97',a.p(x),a.p(x,y),a.p(-24,y),a.p(-24));
   stripe(a,b,x,y-.38,.39,'#ffc082');
   for(let k=0;k<4;k++){
    const u=slice(a.s+.31+k*3.35),v=slice(a.s+3.21+k*3.35);
    facade(u,v,.48,2.83,['#203447','#185562','#35314b'][i%3]);
    if(a.z<50){
     facade(u,v,.48,.67,'#7b4645');
     line(ink,u.scale*.09,u.p(x,1.32),v.p(x,1.32));
     line('#ffe8bd',u.scale*.075,u.p(x,2.48),v.p(x,2.48))
    }
    facade(u,v,2.21,2.45,'#ffae5c');
    line(cream,a.scale*.108,u.p(x),u.p(x,3.4));
    for(let j=0;j<3;j++){
     let l=slice(a.s+(k*3+j)*1.15),m=slice(l.s+1.15);
     poly((j+k)%2?cream:col,l.p(x,3.36),l.p(-10.49,2.84),m.p(-10.49,2.84),m.p(x,3.36));
     stripe(l,m,-10.49,2.53,.33,(j+k)%2?'#f4b989':col)
    }
   }
   for(let k=0;k<4;k++){
    const p=-13.7-k*2.6;
    poly('#242035',a.p(p,.46),a.p(p,2.56),a.p(p-2.21,2.56),a.p(p-2.21,.46))
   }
   line(col,a.scale*.23,a.p(x,y),a.p(-24,y));
   if(i%2===0){
    line(ink,a.scale*.097,a.p(x,y-.41),a.p(-10.64,y+1.1));
    billboard(shops[abs(i)%5],a,-11.87,y-.18,6.63,1.22)
   }
   if(i%3===1&&a.z<82){
    for(let k=0;k<3;k++){
     const p=a.p(-11.8+.49*k,1.25);
     c.fillStyle=paint[k];c.beginPath();
     c.ellipse(p.x,p.y,p.k*.25,p.k*1.24,.13,0,tau);c.fill();
     line(cream,p.k*.04,{x:p.x-p.k*.15,y:p.y+p.k*1.13},{x:p.x+p.k*.15,y:p.y-p.k*1.13})
    }
   }
  }
  function treesAt(a,i){
   const s=a.s,j=abs(i);
   if(bridge(s)||a.z<1.8||a.z>335)return;
   if(s%24===0)billboard(towers[j/6%4],a,-29-j%7,-1,16,12+j%27);
   if(busy(s)&&s%16===0&&a.z<158)shop(a,j/4);
   if(s%20===0){
    const h=9+j%6;
    billboard(palms[j%4],a,-9.65,0,h*.59,h)
   }
   if(!busy(s)){
    if(s%32===12)billboard(palms[(j>>2)%4],a,-14.4,0,6.8,12.8);
    if(a.z<160&&s%8===0){
     billboard(bushes[(j>>1)%4],a,-14.6,-.23,10.5,2.4+sin(s*.141));
     if(a.z<70)billboard(bushes[(j>>1)%4],a,-11.52,-.1,5.32,1.58)
    }
   }
   if(s===156||s===3040||s===(r.drag?712:988)||s===3800)pier(a);
   if(a.z>210)return;
   if(s%112===40)billboard(guard,a,16,-.41,4,5.2);
   else if(s%16===0||busy(s)&&s%16===4){
    const x=15+j%5;
    if(s%32===0)billboard(shades[(j/4+1)%4],a,23,-.9,2.45,2.22);
    billboard(shades[(j>>2)%4],a,x,-.07-(x-11)*.077,3.34,3.17)
   }
   if(s%72===28&&busy(s))billboard(palms[j%4],a,10.53,.09,5.2,9.56)
  }
 function asphalt(a,b,i,bend){
   const s=a.s;
   const sunlight=clamp((sunX/w-.15)*.7,0,.58);
   box(a,b,-7.5,7.5,'rgba(241,150,92,'+(.044+.14*sunlight)+')');
   if(s>0&&s%232===0&&busy(s)&&s<r.target-38){
    for(let k=-7;k<7;k++)box(a,b,k+.12,k+.65,'#ffe9d6b3')
   }
   for(const t of [-1,1]){
    box(a,b,t*.069,t*.185,'#ffb133');
    if(i%3===0)box(a,b,t*3.55,t*3.683,'#fffcebde');
    box(a,b,t*6.89,t*7.07,cream);
    box(a,b,t*7.11,t*7.49,abs(bend)>.006?(i%2?cream:'#ed5535'):'#399b9e');
    if(a.z<110){
     const x=t*2.14+.1*sin(s*.04);
     box(a,b,x-.21,x+.21,'#19132016');
     box(a,b,x+1.36,x+1.61,'#19132018')
    }
   }
   if(bridge(s)){
    if(i%4===0)box(a,slice(s+.125),-7.42,7.42,ink);
    return
   }
   // Long evening shadows radiate from each waterfront palm.
   if(s%72===28&&busy(s)&&a.z>2){
    const q=slice(s+7);
    poly('#24144156',a.p(7.48),a.p(7.08),q.p(-3.5),q.p(-2.09));
    for(let j=0;j<13;j++){
     let x=sin(j*2.4)*4.05-2.76,z=cos(j*2.4)*3.34;
     const point=slice(s+7+z).p(x);
     poly('#1e1b3953',q.p(-2.85),slice(s+7+z*.68+.38).p(mix(-2.85,x,.69)-.31),point,slice(s+7+z*.55-.37).p(mix(-2.85,x,.54)+.33))
    }
   }
   if(a.z<78)box(a,b,-7.49,-6.13-.86*sin(s*.072),'#17123437')
  }
  function segment(a,b,i,bend){
   const s=a.s,span=bridge(s);
   if(a.z>274)return;
   for(const t of [-1,1]){
    if(t===1&&!r.drag&&r.venue.turnout?.open(s))continue;
    const x=t*7.46,p=a.p(x);
    if(p.z<.55||b.p(x).z<.55)continue;
    stripe(a,b,x,0,.17,'#76504b');stripe(a,b,x,.17,.058,'#ffe0af');
    if(span){
     stripe(a,b,x,.21,.47,'#5f5860');stripe(a,b,x,.67,.115,'#ffc081');
     stripe(a,b,x,.85,.055,'#251e30');
     if(i%2===0)line('#e7b490',p.k*.105,a.p(x,.74),a.p(x,.95))
    }else if(t===1){
     // Open cable rail along the pedestrian deck.
     line('#463343',p.k*.152,p,a.p(x,.81));
     line('#ffe6b7',p.k*.18,a.p(x,.75),a.p(x,.81));
     for(let z of [.38,.66])line('#422531',p.k*.039,a.p(x,z),b.p(x,z));
     if(i%2===0)line('#fff9d1',p.k*.12,a.p(x,.54),a.p(x,.67))
    }else{
     stripe(a,b,x,.21,.17,'#683e50');
     stripe(a,b,x,.38,.052,cream)
    }
    if((span&&s%32===0||!span&&t<0&&s%40===0)&&s>0){
     const x=t*7.89;
     line(ink,p.k*.125,a.p(x),a.p(x,6.6),a.p(x-t*.49,7.1),a.p(x-t*1.93,7.1));
     const lamp=a.p(x-t*1.96,7.02);
     line('#fff8ca',p.k*.145,lamp,a.p(x-t*.93,7.02));
     halo(c,lamp.x,lamp.y,p.k*2,p.k*.88,'255,178,74',.65)
    }
    if(t===1&&!span&&s%44===20&&busy(s))billboard(flags[abs(i)%4],a,8.4,.11,1.04,4.27);
    if(t*bend<-.006&&i%4===0){
     line(ink,p.k*.086,a.p(x,.2),a.p(x,1.88));
     billboard(turns[t===1?0:1],a,x,1.03,1.04,1.04)
    }
    if(s===r.target||s===1552)line(ink,p.k*.209,p,a.p(x,6.72))
   }
   if(s===r.target||s===1552)billboard(s===r.target?finish:bridgeSign,a,0,4.38,15.08,2.51);
   if(span&&(s===1640||s===1880)){
    for(let t of [-1,1]){
     const foot=a.p(t*8),top=a.p(t*9,19);
     line('#a33b39',foot.k*1.1,foot,top);line('#ff9c69',foot.k*.26,a.p(t*7.66),a.p(t*8.7,19));
     for(let k=1;k<=6;k++){
      for(const d of [-1,1]){
       const end=slice(s+12*d*k).p(7.7*t,.57);
       if(end.z>.6)line('#efd1a0',foot.k*.097,a.p(t*8.92,13+k*.95),end)
      }
     }
     halo(c,top.x,top.y,foot.k*1.31,foot.k*1.31,'255,42,23',.8)
    }
    line('#c64d38',a.scale*.84,a.p(-8.6,11.8),a.p(8.6,11.8))
   }
  }
  return {dry,turns,treesAt,foundation,asphalt,segment}
 }
 return {scene}
})();
