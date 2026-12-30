'use strict';
// Independent metre-space scenes. Bounds, marker positions and solids come from the simulation.
const Yard=(()=>{
 function draw(c,w,h,r,preview=false,lot=null){
  const y=r.yard,site=r.venue.site,color=site.color,id=site.origin;
  const day=['shore','woods','fuji','denver'].includes(id),snow=id==='denver',deck=id==='pier';
  const f=Math.min(w*.86,h*1.06),overview=lot?.overview;
  const eye=overview?y.zMax*.68:lot?6-2*lot.p:preview?2.1:3.65,hz=h*(overview?.08:.297);
  const yaw=lot?(overview?.28-.56*lot.p:(deck?0:Math.PI)+.42-.84*lot.p):preview?-.38:y.a,cs=Math.cos(yaw),sn=Math.sin(yaw),prize=y.goals[0];
  const distance=overview?y.zMax*.95:lot?22-9*lot.p:8;
  const x0=preview?prize.x+3:(lot&&!overview?y.home.x:y.x)-distance*sn;
  const z0=preview?prize.z-8:(lot&&!overview?y.home.z:overview?y.zMax*.44:y.z)-distance*cs;
  const project=(x,z,a=0)=>{
   const d=(x-x0)*sn+(z-z0)*cs,k=f/Math.max(.45,d);
   if(overview){
    const depth=.8*d+.6*(eye-a),scale=Math.min(w/(2*y.xMax+20),h/(y.zMax+30))*y.zMax/Math.max(1,depth);
    return {x:w*.5+scale*((x-x0)*cs-(z-z0)*sn),y:h*.38+scale*(.8*(eye-a)-.6*d),d:depth,k:scale}
   }
   return {x:w*.5+k*((x-x0)*cs-(z-z0)*sn),y:hz+(eye-a)*k,d,k}
  };
  const fill=(col,...p)=>{
   if(p.every(q=>q.d<.6))return;
   c.beginPath();for(const q of p)c.lineTo(q.x,q.y);
   c.fillStyle=col;c.fill()
  };
  const rect=(col,x,z,s,d)=>fill(col,project(x-s/2,z-d/2),project(x+s/2,z-d/2),project(x+s/2,z+d/2),project(x-s/2,z+d/2));
  function line(col,a,b,width){
   if(a.d<.5||b.d<.5)return;
   c.lineWidth=Math.max(1,width*(a.k+b.k)*.5);c.strokeStyle=col;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()
  }
  function text(p,title,size,col){
   if(p.d<2)return;
   c.save();c.translate(p.x,p.y);c.font='italic 900 '+size+'px Drive, sans-serif';c.textAlign='center';c.lineWidth=size*.13;c.strokeStyle='#091323';c.strokeText(title,0,0);c.fillStyle=col;c.fillText(title,0,0);c.restore()
  }
  const gradient=(top,bottom,a,b)=>{let g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,top);g.addColorStop(1,bottom);return g};
  c.fillStyle=gradient(day?'#45679b':'#10142c',deck?'#1d2430':day?'#ffdcab':'#834662',0,hz);c.fillRect(0,0,w,hz+1);
  if(['bay','mid'].includes(id)){
   const skyline=document.querySelector('#sky img');
   if(skyline.naturalWidth)c.drawImage(skyline,0,0,w,hz*1.25)
  }else if(!deck){
   for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(-1,hz);
    for(let a=0;a<=w+3;a+=3){const t=a/f+yaw;c.lineTo(a,hz-h*(id==='shore'?.04:.15)*(1+.29*Math.sin(t*9+j)+.32*Math.cos(t*14+j)+.05*Math.sin(121*t)+.16*Math.sin(t*31))*(1-j*.38))}
    c.lineTo(w,hz);c.fillStyle=snow?['#fcdddd','#8195b7'][j]:day?['#8093a2','#4a6471'][j]:['#2e2643','#171c35'][j];c.fill()
   }
  }
  c.fillStyle=gradient(snow?'#b3c8df':day?'#737982':'#464058',snow?'#edf4ff':day?'#505667':'#141b29',hz,h);c.fillRect(0,hz,w,h);
  for(let i=-8;i<=y.zMax;i+=4)for(let j=-y.xMax;j<y.xMax;j+=4){
   const p=project(j,i);
   if(p.d<3||Math.abs(p.x-w/2)>w/2+p.k*5)continue;
   line('#14182c35',project(j,i),project(j+4,i),.03);
   line('#14182c35',project(j,i),project(j,i+4),.03);
   if(i%12===0)line('#fde6ad64',project(j,i),project(j+2,i),.095)
  }
  for(const t of y.tracks)for(const side of [-1,1])rect('#11172980',t.x+side*.73*Math.cos(t.a),t.z-side*.73*Math.sin(t.a),.23,.59);
  const jobs=[];
  function face(x,z,X,Z,bottom,top,col){
   const a=project(x,z,bottom),b=project(X,Z,bottom);
   if(Math.min(a.d,b.d)<.45)return;
   jobs.push([(a.d+b.d)/2,()=>fill(col,a,b,project(X,Z,top),project(x,z,top))])
  }
  function fence(x,z,X,Z,i){
   face(x,z,X,Z,0,.93,snow?'#dce9f2':i%2?'#263547':'#35455b');
   face(x,z,X,Z,.73,.83,color);
   if(i%3===0){
    const a=project(x,z,4.9);
    jobs.push([a.d,()=>{
     line('#142439',project(x,z),a,.12);
     if(a.d>1){Chassis.halo(c,a.x,a.y,a.k*1.6,a.k*1.6,'255,194,109',.78);line('#fff5cc',a,project(x,z,4.63),.21)}
    }])
   }
  }
  for(let t of [-1,1]){
   for(let j=-9;j<y.zMax;j+=4)fence(t*y.xMax,j,t*y.xMax,j+4,(j+9)/4);
   for(let j=-y.xMax;j<y.xMax;j+=4)fence(j,t>0?y.zMax:-9,j+4,t>0?y.zMax:-9,(j+y.xMax)/4)
  }
  if(deck)for(let i=-8;i<y.zMax;i+=5){
   for(const j of [-18,-6,6,18])line('#c9faff',project(j,i,6.4),project(j,i+3,6.4),.23)
  }
  for(const b of y.blocks){
   const {x,z,w:W,d:D,h:H,type}=b,p=project(x,z);
   if(p.d<.8||Math.abs(p.x-w/2)>w/2+p.k*(W+D))continue;
   if(type==='fir'){
    jobs.push([p.d,()=>{
     line('#4d3935',p,project(x,z,H*.7),.48);
     for(let j=0;j<6;j++){
      const base=project(x,z,1+H*j*.115),end=project(x,z,H*(.53+.093*j)),rad=H*(.26-.026*j)*p.k;
      fill(j%2?'#19393b':'#244d4d',{...base,x:p.x-rad},end,{...base,x:p.x+rad});
      if(snow)fill('#e4f5ff',{...base,x:p.x-rad*.88,y:base.y-rad*.25},end,{...base,x:p.x+rad*.88,y:base.y-rad*.24})
     }
    }]);continue
   }
   const post=type==='post',crate=type==='crate';
   for(const axis of [0,1]){
    const sign=Math.sign(axis?x0-x:z0-z)||1;
    if(Math.abs(axis?x0-x:z0-z)<(axis?W:D)/2)continue;
    const length=axis?D:W;
    const panel=(u,v,lo,hi,col)=>{
     const a=x+(axis?sign*W*.5:u-length/2),b=z+(axis?u-length/2:sign*D*.5);
     face(a,b,a+(axis?0:v-u),b+(axis?v-u:0),lo,hi,col)
    };
    for(let u=0;u<length;u+=.8){
     const end=Math.min(length,u+.8);
     panel(u,end,0,H,crate?axis?'#842e26':'#aa4b34':post?'#707a8b':axis?'#222c42':'#36435a');
     panel(u,Math.min(u+.08,end),.06,H,'#17203380');
     if(!post&&!crate&&u>1&&end<length-1)panel(u,end-.07,.6,2.35,type==='stall'?(u%2<1?'#ff9772':'#ec5772'):'#19253c');
     panel(u,end,H-.47,H-.3,color);
     if(post)panel(u,end,.6,1.48,'#edac39')
    }
   }
   const name=type==='shop'?site.name:type==='stall'?'市場  •  MARKET':type==='post'?'P2':type==='crate'?'13':type==='pump'?'GAS':type==='beach'?'RESCUE':'SERVICE';
   jobs.push([p.d-Math.max(W,D)*.57,()=>text(project(x,z,H-.95),name.toUpperCase(),Math.max(8,p.k*.59),color)])
  }
  const todo=lot&&!overview?[]:y.goals.filter(q=>!q.hit);
  function marker(q,label,col,radius){
   const p=project(q.x,q.z);
   if(p.d<2)return;
   for(let j=0;j<24;j++){
    const a=j*Math.PI/12,b=a+.215;
    line(col,project(q.x+radius*Math.sin(a),q.z+radius*Math.cos(a)),project(q.x+radius*Math.sin(b),q.z+radius*Math.cos(b)),.15)
   }
   jobs.push([p.d,()=>{
    const u=project(q.x,q.z,2.65+.16*Math.sin(y.t*3));
    text(u,label,overview?Math.max(14,Math.min(w,h)*.035):Math.min(w*.05,Math.max(w*.016,p.k*.8)),col);
    if(y.discovery&&p.d>3&&Math.abs(p.x-w/2)<w/2+3*p.k)Chassis.draw(c,{x:(p.x-w/2)/p.k,y:eye,z:p.d,f,cx:w/2,hz,grade:0},NS.models[site.car],-2.37-yaw,0,0,false,false,false,1,preview,day)
   }])
  }
  if(y.discovery)marker(prize,preview?'':site.marker,color,y.radius);
  else if(!todo.length)marker(y.home,r.mode==='gym'?'STOP':'DEPOT','#deff36',5);
  else for(const q of todo)marker(q,String(1+y.goals.indexOf(q)),q===todo[0]||r.mode==='market'?color:'#9eacc4',y.radius);
  for(const q of y.cones)if(!q.hit){
   const p=project(q.x,q.z);
   if(p.d>1)jobs.push([p.d,()=>{line('#ff6327',p,project(q.x,q.z,.75),.33);line('#fff',project(q.x,q.z,.4),project(q.x,q.z,.52),.34)}])
  }
  jobs.sort((a,b)=>b[0]-a[0]);for(const [,draw] of jobs)draw();
  if(preview||lot)return;
  Chassis.draw(c,{x:0,y:eye,z:8,f,cx:w/2,hz,grade:0},r.model,Math.min(.62,Math.max(-.62,y.a-y.dir)),0,r.s,r.brake,false,false,1,true,day);
  const size=Math.min(w*.24,h*.28),k=size/Math.max(y.xMax*2,y.zMax+9);
  c.save();c.translate(w*.042+size/2,h*.37+size*.5);c.scale(k,-k);c.translate(0,-(y.zMax-9)*.5);
  c.fillStyle='#0c1629d9';c.fillRect(-y.xMax,-9,2*y.xMax,y.zMax+9);
  c.strokeStyle='#afc5dc';c.lineWidth=1/k;c.strokeRect(-y.xMax,-9,2*y.xMax,y.zMax+9);
  for(const b of y.blocks){c.fillStyle='#657381';c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)}
  for(const q of todo.length?todo:[y.home]){
   c.fillStyle=!todo.length?'#dfff44':q===todo[0]||r.mode==='market'?color:'#647794';c.beginPath();c.arc(q.x,q.z,Math.max(2.5,size*.035/k),0,7);c.fill()
  }
  c.translate(y.x,y.z);c.rotate(-y.a);c.scale(size/k/100,size/k/100);c.fillStyle='white';c.beginPath();c.moveTo(0,6);c.lineTo(-4,-4);c.lineTo(0,-2);c.lineTo(4,-4);c.fill();c.restore()
 }
 return {draw}
})();
