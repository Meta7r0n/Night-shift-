'use strict';
// The skyline beyond the pass is the same harbor seen from the roof of Pier 9.
const Summit=(()=>{
 const {canvas,halo}=Chassis,{sin,cos,PI}=Math;
 let backdrop,trees=[],boards;
 const warm='255,149,48',cool='110,219,255';
 function prepare(sky,sign){
  if(backdrop)return;
  let seed=32771;
  const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const w=3200,h=960;
  backdrop=canvas(w,h);
  const g=backdrop.getContext('2d'),skyline=g.createLinearGradient(0,0,0,820);
  for(let [at,col] of [[0,'#020816'],[.37,'#092445'],[.57,'#245483'],[.71,'#89628e'],[.8,'#fe9e86'],[1,'#16243b']])skyline.addColorStop(at,col);
  g.fillStyle=skyline;g.fillRect(0,0,w,h);
  for(let i=0;i<2750;i++){
   g.fillStyle='rgba(195,238,255,'+rnd()*.97+')';
   const r=rnd()**4*2.5+.6;g.fillRect(rnd()*w,rnd()*480,r,r)
  }
  halo(g,1805,413,462,462,'126,220,255',.58);
  halo(g,1805,413,215,215,'218,249,255',.87);
  g.save();g.beginPath();g.arc(1805,413,54,0,2*PI);g.clip();
  g.fillStyle='#e6f7ff';g.fillRect(1749,357,112,112);
  for(let i=0;i<145;i++){
   g.fillStyle='#8eaed616';g.beginPath();g.arc(1751+rnd()*108,359+rnd()*108,rnd()*12,0,2*PI);g.fill()
  }
  g.restore();
  for(let i=0;i<380;i++){
   const x=rnd()*w;
   halo(g,x,463+65*sin(x*.009)+rnd()*98,rnd()*345,5+rnd()*21,'255,191,188',.13)
  }
  function ridge(layer,col){
   g.beginPath();g.moveTo(0,h);
   let jitter=0;
   for(let x=0;x<=w;x+=2){
    jitter=.88*jitter+(rnd()-.5)*7;
    const y=548+layer*58+sin(x*.009+layer*4)*56+sin(x*.022+layer)*17+cos(x*.071)*5+jitter;
    g.lineTo(x,y)
   }
   g.lineTo(w,h);g.fillStyle=col;g.fill()
  }
  ridge(0,'#4d5885');ridge(1,'#273d66');ridge(2,'#182f51');
  if(sky.naturalWidth){
   const band=canvas(1200,320),p=band.getContext('2d');
   p.drawImage(sky,0,-30,1200,400);
   const fade=p.createLinearGradient(0,95,0,240);
   fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
   p.globalCompositeOperation='destination-in';p.fillStyle=fade;p.fillRect(0,0,1200,320);
   g.globalAlpha=.74;for(let x=-200;x<w;x+=1200)g.drawImage(band,x,525,1200,245);g.globalAlpha=1
  }
  for(let i=0;i<5900;i++){
   const x=rnd()*w,y=702+rnd()*123+sin(x*.013)*22;
   g.fillStyle=['#ffa764','#b0e9ff','#fee5ac','#efe7fc'][i%4];g.globalAlpha=rnd();
   g.fillRect(x,y,1+rnd()*3,1+rnd()*2)
  }
  g.globalAlpha=1;ridge(4,'#12253c');ridge(5,'#0d1e36');
  for(let j=0;j<6;j++){
   const im=canvas(192,512),p=im.getContext('2d');
   p.fillStyle='#0c1525';p.fillRect(92,65,8,447);
   for(let i=0;i<45;i++){
    const y=7+i*9.7,d=(.08+i/50)**.72*87;
    for(const side of [-1,1]){
     const len=d*(.55+rnd()*.54);
     p.beginPath();p.moveTo(96,y-6);
     for(let t=1;t<=14;t++)p.lineTo(96+len*side*t/14,y+t*3.3+rnd()*12);
     for(let t=14;t>=0;t--)p.lineTo(96+len*side*t/14,y+39+t*1.25+rnd()*16);
     p.fillStyle=side===1?['#0c1e31','#081525','#0b1b30'][i%3]:['#193450','#102a40','#102539'][i%3];p.fill()
    }
   }
   trees.push(im)
  }
  boards={
   pass:sign('SUMMIT PASS','西峠    /    WESTERN RANGE','#fff3d1','#a73322',true),
   strip:sign('RIDGE VIADUCT','1 0 0 0    M    /    D U E L','#fff3d1','#a73322',true),
   forest:sign('CEDAR RIDGE','杉林    /    S   B E N D S','#eaffff','#13564e'),
   bridge:sign('AKANE BRIDGE','茜橋    /    C R O S S I N G','#ffe9db','#90291c'),
   city:sign('YOKOHAMA','横浜    /    C I T Y    L I M I T S','#eaffff','#13564e')
  }
 }
 function scene({c,w,h,hz,camAngle,r,sky,sign,box,stripe,poly,line,billboard,gantry,arrows,signals,slice}){
  prepare(sky,sign);
  const sw=Math.max(w*1.32,h*2.66),sh=sw*.3;
  c.drawImage(backdrop,-(sw-w)*(.5+.44*sin(camAngle*.96)),hz-sh*.78,sw,sh);
  const bridge=s=>r.drag?s>=104&&s<904:s>=1664&&s<1904;
  function treesAt(a,i){
   if(bridge(a.s)||a.z>250||a.z<2)return;
   for(const t of [-1,1]){
    const j=Math.abs(i*19+t*7)%31,high=t===(a.s<1200||a.s>2760?-1:1);
    if(!high&&i%9!==0)continue;
    if(high&&i%2===0||!high){
     const x=t*(high?15+(j%9):21),H=high?11+j%13:9+j%8;
     billboard(trees[j%6],a,x,high?-1:-5,H*.42,H)
    }
   }
  }
  function segment(a,b,i,bend){
   const s=a.s,truss=bridge(s);
   if(a.z>226)return;
   for(let t of [-1,1]){
    if(t===1&&!r.drag&&r.venue.turnout?.open(s))continue;
    const x=t*7.56,p=a.p(x),q=b.p(x);
    if(p.z<.55||q.z<.55)continue;
    const high=!truss&&t===(s<1200||s>2760?-1:1);
    if(high){
     const y=2.7+1.1*sin(s*.023),z=2.7+1.1*sin(b.s*.023);
     poly(i%2?'#223145':'#24334a',a.p(t*7.6,-.3),a.p(t*9.6,y),b.p(t*9.6,z),b.p(t*7.6,-.3));
     for(let k=0;k<4;k++)line('#101d2e',p.k*.038,a.p(t*(7.6+k*.5),k*y/4),b.p(t*(7.6+k*.5),k*z/4));
     line('#52617a',p.k*.09,a.p(t*9.6,y),b.p(t*9.6,z));
     if(i%2===0)line('#111b28',p.k*.065,a.p(t*7.6),a.p(t*9.6,y))
    }
    if(truss){
     const v=t*8.25;
     for(let y of [1.2,8.5]){
      stripe(a,b,v,y,.52,'#7a201c');stripe(a,b,v,y+.37,.12,'#ff6641')
     }
     if(s%8===0){
      const d=slice(s+8),Y=s%16===0?1:8.7;
      line('#872822',p.k*.54,a.p(v,Y),d.p(v,9.7-Y));
      line('#ef5733',p.k*.09,a.p(v,Y+.18),d.p(v,9.88-Y))
     }
     if(s%16===0){
      line('#982e24',p.k*.64,a.p(v),a.p(v,9.2));
      line('#ff915b',p.k*.09,a.p(v-.22*t),a.p(v-.22*t,9.2));
      if(t===1){
       line('#822722',a.scale*.59,a.p(-v,8.7),a.p(v,8.7));
       line('#ff7950',a.scale*.105,a.p(-v,8.46),a.p(v,8.46))
      }
      const top=a.p(v,8.5);halo(c,top.x,top.y,top.k*2,top.k*2,warm,.88)
     }
    }
    stripe(a,b,x,0,.2,'#141e2f');
    line('#5f718b',p.k*.14,p,a.p(x,1.06));
    for(let y of [.42,.81]){
     stripe(a,b,x,y,.24,'#43546a');stripe(a,b,x,y+.14,.074,'#a8c5d5')
    }
    if(i%2===0){
     const u=a.p(x,1.07);
     line('#ffcc6a',p.k*.19,u,a.p(x,1.28));halo(c,u.x,u.y,p.k*.86,p.k*.76,warm,.9);
     if(Math.sign(bend)===-t&&Math.abs(bend)>.003)billboard(arrows[t<0?1:0],a,x,1.26,1.46,1.48)
    }
    if(s%32===0&&t===(s%64===0?-1:1)){
     const l=a.p(5.45*t,6.28);
     line('#101728',p.k*.156,p,a.p(x,5.7),a.p(6.8*t,6.3),l);
     line('#ffe7c0',l.k*.13,l,a.p(4.54*t,6.25));
     halo(c,l.x,l.y,l.k*3.8,l.k*2.6,truss?warm:cool,.58);
     halo(c,l.x,l.y,l.k*1.47,l.k*.22,'255,249,218',1)
    }
   }
   if(s===20)gantry(a,r.drag?boards.strip:boards.pass,r.t<0?'255,49,52':warm);
   if(!r.drag){
    if(s===816)gantry(a,boards.forest,cool);
    if(s===1648)gantry(a,boards.bridge,warm);
    if(s===3056)gantry(a,boards.city,cool)
   }
   if(s===r.target)gantry(a,signals.finish,cool)
  }
  return {treesAt,segment}
 }
 return {scene}
})();
