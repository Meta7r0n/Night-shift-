'use strict';
// Cedar Ridge. The distant cirque is a wraparound panorama. The tree line,
// cut faces, rail, bridge and altitude boards stay fixed in track space.
const Climb=(()=>{
 const {canvas,halo}=Chassis,{clamp}=NS,{sin,cos,PI,abs}=Math;
 const trees=[],turns=[],boards=new Map();
 let dry,sky,finish;
 function prepare(sign){
  if(dry)return;
  let seed=43819;
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  dry=canvas(768,1024);
  const g=dry.getContext('2d'),im=g.createImageData(768,1024);
  const grain=Array.from({length:768},(_,x)=>rnd()*5+4*sin(x*.043)+3*cos(x*.119));
  for(let y=0,k=0;y<1024;y++)for(let x=0;x<768;x++){
   const v=81+grain[x]+rnd()*31+(rnd()<.06?rnd()*80-29:0);
   im.data[k++]=v;im.data[k++]=v+3;im.data[k++]=v+6;im.data[k++]=255
  }
  g.putImageData(im,0,0);
  const W=3584,H=1024;
  sky=canvas(W,H);
  const p=sky.getContext('2d'),wash=p.createLinearGradient(0,0,0,670);
  for(const [stop,col] of [[0,'#236baa'],[.47,'#67b8e3'],[.81,'#e2efef'],[1,'#ffe4b9']])wash.addColorStop(stop,col);
  p.fillStyle=wash;p.fillRect(0,0,W,H);
  halo(p,2110,366,310,310,'255,240,185',.94);
  p.fillStyle='#fffae4';p.beginPath();p.arc(2110,366,29,0,2*PI);p.fill();
  for(let i=0;i<26;i++){
   const x=220+(W-440)*rnd(),y=205+270*rnd();
   for(let j=0;j<22;j++){
    p.fillStyle='#fffaf12b';p.beginPath();
    p.ellipse(x+rnd()*195-99,y+rnd()*14,15+76*rnd(),2+9*rnd(),-.04,0,2*PI);p.fill()
   }
  }
  // Periodic noise gives every ridge matching heights across the seam.
  function ridge(layer,lit,shade,base){
   const heights=new Float32Array(W+1);
   for(let n=layer+9,delta=113-layer*10;n<W;n*=2,delta*=.55){
    const knots=Array.from({length:n},()=>rnd()*2-1);
    for(let x=0;x<=W;x++){
     const t=x*n/W,i=Math.floor(t);
     heights[x]+=delta*(knots[i%n]*(1-t+i)+knots[(i+1)%n]*(t-i))
    }
   }
   const slope=p.createLinearGradient(0,base-80,0,base+153);
   slope.addColorStop(0,lit);slope.addColorStop(1,shade);
   p.fillStyle=slope;p.beginPath();p.moveTo(0,H);
   for(let x=0;x<=W;x++)p.lineTo(x,base+heights[x]);
   p.lineTo(W,H);p.fill();
   for(let x=0;x<W;x+=4){
    const y=base+heights[x],dy=base+heights[x+4];
    if(layer<2){
     // A fan of rock gullies, with patches of snow on the highest ground.
     p.fillStyle=y<dy?'#26487330':'#fff0cb35';p.beginPath();
     p.moveTo(x,y);p.lineTo(x+4,dy);p.lineTo(x+61*sin(x*.011)+19*sin(x*.107),y+32+rnd()*64);p.fill();
     if(y<451){
      p.fillStyle=y<dy?'#cedfeaaf':'#fffceddd';p.beginPath();
      p.moveTo(x,y);p.lineTo(x+5,dy);p.lineTo(x+7+16*sin(x*.039),dy+(455-y)*(.17+.45*rnd()));p.fill()
     }
    }else{
     p.fillStyle=lit;p.beginPath();p.moveTo(x,y+3);p.lineTo(x+2,y-rnd()*layer*3);p.lineTo(x+5,dy+3);p.fill()
    }
   }
  }
  ridge(0,'#8faec8','#cee6ee',466);ridge(1,'#527d9f','#a4cbda',517);
  ridge(2,'#477b8c','#89b2b4',581);ridge(3,'#285d65','#3c8580',652);
  ridge(4,'#1e474d','#112f39',771);
  for(let j=0;j<5;j++){
   const img=canvas(220,512),q=img.getContext('2d');
   q.fillStyle='#503a2e';q.fillRect(104,61,12,451);
   q.fillStyle='#c38753';q.fillRect(113,106,3,406);
   for(let i=36;i>=0;i--){
    const y=11+i*11.3;
    for(const side of [-1,1]){
     const d=side*(10+i*2.55)*(.45+.55*rnd());
     q.fillStyle=['#102e32','#153c39','#15403b'][i%3];
     q.beginPath();q.moveTo(110,y-9);
     for(let k=1;k<=17;k++)q.lineTo(110+d*k/17,y+k*1.85-rnd()*9);
     for(let k=17;k>=0;k--)q.lineTo(110+d*k/17,y+35+k*.67+rnd()*14);
     q.fill();
     q.fillStyle=side>0?['#5b8843','#91a947','#47824c'][(j+i)%3]:'#29614c';
     q.beginPath();q.moveTo(110,y-6);
     for(let k=1;k<=15;k++)q.lineTo(110+d*k/15,y+k*2-rnd()*8);
     q.lineTo(110+d*.66,y+20+rnd()*11);q.lineTo(110,y+16);q.fill()
    }
   }
   trees.push(img)
  }
  for(const dir of [-1,1]){
   const img=canvas(96,96),q=img.getContext('2d');
   q.fillStyle='#1b2531';q.fillRect(0,0,96,96);
   q.fillStyle='#ffc742';q.fillRect(4,4,88,88);
   q.translate(48,48);q.scale(dir,1);q.strokeStyle='#1b2531';q.lineWidth=21;
   q.beginPath();q.moveTo(-16,-35);q.lineTo(17,0);q.lineTo(-16,35);q.stroke();
   turns.push(img)
  }
  finish=sign('FINISH','C E D A R    R I D G E','#fff7d9','#b73426',true)
 }
 function marker(route,s){
  if(boards.has(s))return boards.get(s);
  const img=canvas(328,212),p=img.getContext('2d');
  const alt=Math.round(route.height(s)),grade=Math.round((route.height(s+60)-route.height(s))*100/60);
  p.fillStyle='#fff5df';p.fillRect(0,0,328,212);
  p.fillStyle='#10403b';p.fillRect(6,6,316,200);
  p.fillStyle='#ffc339';p.fillRect(6,145,316,61);
  p.fillStyle='#fff8e6';p.textAlign='center';p.font='bold 28px sans-serif';p.fillText('C E D A R   R I D G E',164,43);
  p.font='bold 79px sans-serif';p.fillText(alt+' m',164,124);
  p.fillStyle='#192b32';p.font='bold 41px sans-serif';p.fillText(grade+'% GRADE',164,190);
  boards.set(s,img);return img
 }
 function scene({c,w,h,hz,camAngle,r,sign,box,stripe,poly,line,billboard,slice}){
  prepare(sign);
  const pins=r.route.hairpins,progress=clamp(r.s/r.route.length,0,1);
  const W=Math.max(w*3.3,h*3.85),H=W*sky.height/sky.width;
  const top=hz-H*(.608-.091*progress),pan=W*(.5+camAngle/(2*PI))-w*.5;
  c.fillStyle='#112f39';c.fillRect(0,0,w,h);
  const left=-((pan%W+W)%W);
  c.drawImage(sky,left,top,W,H);
  if(left+W<w)c.drawImage(sky,left+W-.5,top,W,H);
  const bridge=s=>s>=1408&&s<1536;
  function wall(s){
   if(bridge(s))return 0;
   let side=-1,gap=Math.min(abs(s-1408),abs(s-1536));
   for(const [start,end] of pins){
    const center=(start+end)*.5;
    gap=Math.min(gap,abs(center-s));
    if(center>s)break;
    side=-side
   }
   const cut=clamp((gap-8)/36,0,1);
   return side*cut*(4.8+1.6*cos(s*.034)+.7*sin(s*.15)+.31*cos(s*.71))
  }
  // Back the vanishing side of the switchback with a sloping spur.
  function distantBend(b){
   const t=Math.sign(r.route.curve(b.s)),x=t*7.5;
   const top=b.p(x);
   const flank=(dx,dy)=>({x:top.x+t*top.k*dx,y:top.y-top.k*dy});
   const foot=flank(-10,-21),peak=flank(12,6),lip=flank(5,1.1),bank=flank(21,-1),base=flank(12,-17);
   poly('#596361',flank(-8,-1),lip,peak,bank,flank(37,-30),foot);
   poly('#485456',top,lip,peak,base,foot);
   poly('#344949',top,flank(4,-2),base,foot);
   poly('#748078',peak,flank(17,3),bank,flank(13,2))
  }
  for(const [start,end] of pins){
   const center=(start+end)*.5;
   const ahead=center-r.s;
   if(ahead<30||ahead>200)continue;
   const b=slice(center+9);
   if(b.z<28||abs(b.a-camAngle)<.86)continue;
   c.globalAlpha=clamp(Math.min((b.z-28)/22,(200-ahead)/34),0,1);
   distantBend(b);c.globalAlpha=1
  }
  function foundation(a,b){
   for(const t of [-1,1]){
    const x=t*7.55,A=a.p(x),B=b.p(x);
    if(A.z<.55||B.z<.55)continue;
    poly(bridge(a.s)?'#852f21':'#384b49',A,B,b.p(x,-1.4),a.p(x,-1.4));
    if(!bridge(a.s))poly('#274346',a.p(x,-1),b.p(x,-1),b.p(x+t*7,-19),a.p(x+t*7,-19))
   }
  }
  function treesAt(a,i){
   if(a.z<2||a.z>187||a.s>2970||i%2!==0||bridge(a.s))return;
   const A=wall(a.s),t=Math.sign(A),k=abs(i*23)%43;
   if(!t)return;
   const density=clamp((2970-a.s)/1840,0,1);
   if(k<density*43){
    const H=(10+k%11)*(.58+.42*density);
    billboard(trees[k%5],a,t*(10+k%4),abs(A)-1.7,H*.44,H)
   }
   if(k<density*29&&a.s<1490){
    const H=13+k%9;
    billboard(trees[(k+2)%5],a,-t*(12+k%8),-9,H*.44,H)
   }
  }
  function asphalt(a,b,i,bend){
   const s=a.s,A=wall(s),t=Math.sign(A);
   if(a.z<98&&t){
    const penumbra=z=>t*(7.3-abs(wall(z))*(.44+clamp(1-z/2250,0,1))-.68*cos(z*.56));
    poly('#0f213b4d',a.p(t*7.6),b.p(t*7.6),b.p(penumbra(b.s)),a.p(penumbra(s)))
   }
   for(const dir of [-1,1]){
    box(a,b,dir*.073,dir*.184,'#ffbf42');
    box(a,b,dir*6.81,dir*6.97,'#fff9e7');
    const curb=abs(bend)>.01;
    box(a,b,dir*7.08,dir*7.62,curb?(i%4<2?'#ee492e':'#fff5e4'):'#b5aa95');
    if(curb&&a.z<97){
     const tire=dir*.88+Math.sign(bend)*2.6;
     box(a,b,tire,tire+.23,'#1d202a4b')
    }
   }
   if(i%6===0&&a.z<75)box(a,slice(s+.27),-.15,.15,'#fff7ba');
   if(bridge(s)){
    box(a,b,-7.6,7.6,'#10304828');
    if(s%16===0)box(a,b,-7.6,7.6,'#16233657')
   }
  }
  const faces=[['#3b494d','#4e5757','#424d51','#5f6863','#708078'],
               ['#826f61','#a4947a','#867e70','#b4a487','#cab995']];
  function cliff(a,b,i,t,A,B){
   const x=t*7.45;
   const l=a.p(x),m=b.p(x),u=a.p(t*10,A),v=b.p(t*10,B);
   const col=faces[t===-1?0:1];
   poly(col[1],l,m,v,u);
   if(a.z<106){
    const joint=(row,height)=>row.p(t*(8.08+.44*cos(row.s*.28)),height*(.49+.17*sin(row.s*.23)));
    const p=joint(a,A),q=joint(b,B);
    poly(col[abs(i*3)%4],l,m,p);poly(col[abs(i+1)%3],m,q,p);
    poly(col[abs(i)%4],p,q,u);poly(col[abs(i*7)%5],u,q,v)
   }
   line(a.s<2450?'#829347':'#d9bc88',a.scale*.19,u,v);
   stripe(a,b,x,0,.38,'#505b62');stripe(a,b,x,.33,.075,'#ded7c2')
  }
  function rail(a,b,i,t){
   const x=t*7.43,p=a.p(x);
   if(i%2===0)line('#394b52',p.k*.18,p,a.p(x,.92));
   stripe(a,b,x,.41,.47,'#526577');
   stripe(a,b,x,.49,.12,'#c3d1d0');stripe(a,b,x,.78,.14,'#fffde9');
   if(i%5===0)line('#ff6a2d',p.k*.19,a.p(x,.83),a.p(x,1.16))
  }
  function truss(a,b,t){
   const x=t*8.06,d=a.p(x).k;
   stripe(a,b,x,8.2,.58,'#af3220');stripe(a,b,x,8.7,.14,'#ff7946');
   if(a.s%8===0){
    const y=a.s%16===0?.85:8.53;
    line('#c33c23',d*.44,a.p(x,y),slice(a.s+8).p(x,9.38-y))
   }
   if(a.s%16===0){
    line('#ac3222',d*.64,a.p(x),a.p(x,8.83));
    line('#ff8252',d*.13,a.p(x-t*.21),a.p(x-t*.21,8.83));
    if(t===1){
     line('#af3927',d*.64,a.p(-x,8.5),a.p(x,8.5));
     line('#ff814b',d*.14,a.p(-x,8.35),a.p(x,8.35))
    }
   }
  }
  function segment(a,b,i,bend){
   const s=a.s,A=wall(s),B=wall(b.s),high=Math.sign(A||B);
   for(const t of [-1,1]){
    const x=t*7.39,p=a.p(x);
    if(p.z<.55||b.p(x).z<.55)continue;
    if(t===high)cliff(a,b,i,t,abs(A),abs(B));
    if(t!==high||abs(A)<1.25)rail(a,b,i,t);
    if(bridge(s))truss(a,b,t);
    if(s%12===0&&abs(bend)>.009&&Math.sign(bend)===-t){
     line('#31383f',p.k*.1,p,a.p(x,1.75));
     billboard(turns[t===1?0:1],a,x,1.19,1.27,1.27)
    }else if(s%200===32&&s<r.target-42&&t===(high||1)){
     line('#425256',p.k*.14,p,a.p(x,2));
     billboard(marker(r.route,s),a,x*.93,1.42,2.8,1.81)
    }
    if(s===r.target)line('#2b3941',p.k*.26,p,a.p(x,6.42))
   }
   if(s===r.target)billboard(finish,a,0,4.42,15.14,2.52)
  }
  return {dry,turns,foundation,treesAt,asphalt,segment}
 }
 return {scene}
})();
