'use strict';
// Project the car in local right, up and forward coordinates.
const Chassis=(()=>{
 const tau=Math.PI*2;
 function canvas(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
 const lights=new Map();
 function halo(c,x,y,w,h,color,power=1){
  if(!lights.has(color)){
   const el=canvas(144,144),q=el.getContext('2d'),g=q.createRadialGradient(72,72,0,72,72,71.8);
   [1,.63,.23,.072,0].forEach((v,i)=>g.addColorStop([0,.08,.27,.54,1][i],'rgba('+color+','+v+')'));
   q.fillStyle=g;q.fillRect(0,0,144,144);lights.set(color,el);
  }
  let a=c.globalAlpha;c.globalAlpha*=NS.clamp(power,0,1);
  c.drawImage(lights.get(color),x-w,y-h,w*2,h*2);c.globalAlpha=a;
 }
 const decals=new Map();
 function decal(name,m){
  const key=name==='plate'||name==='edition'?name+m.id:name;
  if(decals.has(key))return decals.get(key);
  let plate=name==='plate',badge=name==='badge',w=badge?144:400,h=plate?192:badge?144:44;
  let el=canvas(w,h),q=el.getContext('2d');
  q.textAlign='center';q.lineJoin='round';
  if(name==='mill'){
   q.fillStyle='#eef1df';q.fillRect(0,0,w,h);q.fillStyle='#152520';q.font='bold 39px monospace';q.fillText('MILL 22B',200,36)
  }else if(name==='banner'){
   q.font='italic 700 43px Drive, Arial';q.fillStyle='#0641ad';q.fillText('N I G H T S H I F T',200,38)
  }else if(plate){
   q.fillStyle='#d2d9db';q.fillRect(0,0,w,h);
   q.strokeStyle='#253335';q.lineWidth=9;q.strokeRect(2,2,w-4,h-4);
   q.fillStyle='#173535';q.font='bold 36px Arial,sans-serif';q.fillText('横 浜   '+(300+m.id),200,54);
   q.font='bold 98px monospace';q.fillText((['10','11','32','33','34','35'][m.family]||m.abbr.replace(/\D/g,'').slice(-2)||String(m.id))+'-'+String(m.year).slice(2),204,157);
   for(let x of [35,365]){q.beginPath();q.arc(x,31,9,0,tau);q.fill()}
  }else if(badge){
   q.shadowColor='black';q.shadowBlur=6;q.font='900 62px Arial,sans-serif';q.fillStyle='#e9f0f9';q.fillText('GT',72,52);
   q.strokeStyle='#e8eaf1';q.lineWidth=9;q.font='italic 1000 111px Arial,sans-serif';q.strokeText('R',68,131);q.fillStyle='#ed1332';q.fillText('R',68,131)
  }else if(name==='subaru'){
   q.font='bold 40px Arial,sans-serif';q.fillStyle='#e3e6f2';q.fillText('S U B A R U',200,36)
  }else if(name==='edition'){
   q.shadowColor='#04060a';q.shadowBlur=5;q.shadowOffsetY=3;q.fillStyle='#edf5ff';
   q.font='italic 900 43px Arial,sans-serif';q.fillText(m.code.toUpperCase(),180,37);
   q.fillStyle='#ff1a31';q.fillRect(272,11,33,25)
  }else{
   q.font='bold 41px Arial,sans-serif';q.shadowColor='#08101e';q.shadowOffsetY=4;q.shadowBlur=5;q.fillStyle='#c2d4db';q.fillText('S K Y L I N E',200,37)
  }
  decals.set(key,el);return el
 }
 // Vinyl lettering is anchored in body space. Map each end independently
 // so the text follows the door in perspective during an orbit or a slide.
 const vinyl={
  26:[['TURBO  4×4',2.16,.55,1.42,.123,'#c9dcef']],
  24:[['SUBARU',2.29,.413,.77,.114,'#091120'],['9500',2.01,.684,.285,.124,'#111324']],
  18:[['2000 RS-TURBO',1.956,.302,.834,.092,'#edb65c']],
  20:[['12',2.695,.534,.363,.435,'#0c1327'],['NIGHTSHIFT',1.602,.744,1.54,.133,'white'],['RACING',1.939,.431,.73,.127,'white'],['GT',3.68,.699,.215,.071,'white']],
  21:[['MIDNIGHT',2.78,.591,.77,.142,'white'],['D E L I V E R Y',2.78,.466,.76,.072,'#ffc14c']]
 };
 function livery(c,m,geo,o,P){
  const sa=Math.sin(o.angle);
  if(Math.abs(sa)<.32)return;
  let marks=vinyl[m.id];
  if(m.gold)marks=[[m.gold,2.18,.57,1.48,.185,'#ffc837'],['/////   N I G H T S H I F T   /////',2.18,.375,2.18,.104,'#fff']];
  if(m.custom?.decal==='works'){
   const z=geo.rz+(geo.fz-geo.rz)*.611;
   marks=[['NIGHTSHIFT',z,.568,.911,.174,'#fff'],['W  O  R  K  S',z,.428,.725,.08,'#ffbc35']]
  }
  if(m.custom?.decal==='labz'){
   const z=geo.rz+(geo.fz-geo.rz)*.55;
   marks=[['LOBSTER LABZ',z+Math.sign(sa)*.108,.565,.91,.166,'#fff6e9']]
  }
  if(!marks)return;
  const sign=Math.sign(sa);
  c.save();c.textBaseline='middle';c.textAlign='center';
  for(const [title,z,y,width,h,color] of marks){
   c.font=(title==='12'?'':'italic ')+'900 96px Drive, sans-serif';
   const span=c.measureText(title).width;
   const l=P(sign*(geo.w-.012),y,z-sign*width/2),r=P(sign*(geo.w-.012),y,z+sign*width/2);
   c.save();c.fillStyle=color;
   c.transform((r[0]-l[0])/span,(r[1]-l[1])/span,0,h*(l[2]+r[2])/144,(r[0]+l[0])/2,(r[1]+l[1])/2);
   if(m.custom?.decal==='works'){
    c.strokeStyle='#091222';c.lineWidth=12;c.lineJoin='round';c.strokeText(title,0,0)
   }
   c.fillText(title,0,0);c.restore()
  }
  c.restore()
 }
 const layer=canvas(1,1),ctx=layer.getContext('2d');
 let chunk;
 function composite(c,m,o,frame,dx=0,dy=0){
  if(!frame)return;
  const {rgba,w,h,P,x,y,geo,ss}=frame;
  if(layer.width<w||layer.height<h||layer.width*layer.height>5e5&&(o.night||o.sun)&&w*h<2.5e5){
   layer.width=Math.ceil(w/128)*128;layer.height=Math.ceil(h/128)*128;
   chunk=ctx.createImageData(layer.width,layer.height);chunk.ints=new Uint32Array(chunk.data.buffer)
  }
  for(let i=0;i<h;i++)chunk.ints.set(rgba.subarray(i*w,(i+1)*w),i*layer.width);
  ctx.clearRect(w,0,4,h+4);ctx.clearRect(0,h,w+4,4);
  ctx.putImageData(chunk,0,0,0,0,w,h);
  c.save();c.translate(dx,dy);
  const rear=Math.cos(o.angle),light=o.light||1;
  if(o.sun){
   // Project the contact shadow in the same coordinate system as the car.
   const ground=(x,z)=>P(x,-.012-(o.air||0),z);
   const half=geo.w-.045;
   c.fillStyle=o.air?'#0b182948':'#0b182993';c.beginPath();
   for(const [px,pz] of [[-half-.26,.38],[-half-.43,geo.L-.54],[-half-.19,geo.L],[half-.05,geo.L-.08],[half,.59],[half-.13,.39]]){
    const [u,v]=ground(px,pz);c.lineTo(u,v)
   }
   c.closePath();c.fill()
  }
  if(!o.night){
   // Render a second view from the virtual camera below the concrete.
   // Diffuse it at low resolution so that the reflected tyres meet the floor.
   if(!o.fast&&!o.sun){
    const ref=Finish.draw(m,{...o,level:0,oy:-o.oy,ss:.33});
    if(ref){
     const ground=canvas(ref.w,ref.h),g=ground.getContext('2d');
     const data=g.createImageData(ref.w,ref.h);new Uint32Array(data.data.buffer).set(ref.rgba);g.putImageData(data,0,0);
     c.save();c.scale(1,-1);c.globalAlpha=.135;
     if('filter' in c)c.filter='blur(2px)';
     c.drawImage(ground,ref.x,ref.y,ref.w/ref.ss,ref.h/ref.ss);c.restore()
    }
   }
   // Soft skylight occlusion under the floor pan and contact shadows at
   // all four tyres. The footprint changes with viewing angle.
   for(let j=0;j<13;j++)for(let side of [-1,1]){
    const [u,v,f]=P(side*.48,-(o.air||0),.18+(geo.L-.36)*j/12);
    halo(c,u,v+.015*f,1.42*f,.292*f,'0,1,6',.91/(1+4*(o.air||0)))
   }
   if(!o.air)for(let side of [-1,1])for(let z of [geo.rz,geo.fz]){
    let [u,v,f]=P(side*(geo.w-.089),0,z);
    halo(c,u,v,.64*f,.115*f,'0,0,1',1);halo(c,u,v,.46*f,.065*f,'0,0,1',1)
   }
  }
  if(o.night&&light<1)c.globalAlpha=.89+light*.11;
  c.drawImage(layer,0,0,w,h,x,y,w/ss,h/ss);
  c.globalAlpha=1;
  if(o.f/o.oz>26){
   livery(c,m,geo,o,P);
   for(let [name,u,v,z,bx,by,dir] of geo.labels){
    if(-dir*rear<.328||name==='banner'&&rear>-.56)continue;
    const center=P(u,v,z),p=P(u+dir*bx/2,v,z),q=P(u-dir*bx/2,v,z),image=decal(name,m);
    c.save();c.transform((q[0]-p[0])/image.width,(q[1]-p[1])/image.width,0,by*center[2]/image.height,center[0],center[1]);
    c.drawImage(image,-image.width*.5,-image.height*.5);c.restore()
   }
  }
  c.globalCompositeOperation='lighter';
  if(rear>.25){
   for(let pos of geo.lights){
    const [u,v,k]=P(...pos),a=NS.clamp((rear-.28)*2,0,1)*(o.sun?(o.brake?.62:.09):o.night?1:.6);
    halo(c,u,v,k*.345,k*.316,'255,5,11',a*(o.brake?.94:.55));
    halo(c,u,v,k*.49,k*.104,'255,21,12',a*(o.brake?.61:.27));
    if(o.brake)halo(c,u,v,k*.88,k*.041,'255,97,40',a*.47)
   }
   if(o.boost||o.flame)for(let pos of geo.pipes){
    let [u,v,k]=P(...pos),len=(o.boost?.52:.31)*k*(1+.13*Math.sin(3*o.s));
    const hue=o.boost?'32,110,255':'255,77,10';
    halo(c,u,v,.39*k,len*.63,hue,.9);halo(c,u,v,k*.115,k*.099,'189,233,255',.96);
    c.save();c.translate(u,v);c.rotate(-Math.sin(o.angle)*.92);
    halo(c,0,len*.239,.133*k,len*.63,hue);halo(c,0,len*.18,.063*k,len*.396,'197,224,250',.87);c.restore()
   }
  }else if(rear<-.34&&!o.night){
   const amber=m.custom?.lights==='amber',ice=m.custom?.lights==='ice';
   for(let p of geo.lamps){
    let [u,v,k]=P(...p);
    halo(c,u,v,k*.37,k*.22,amber?'255,109,9':ice?'36,193,255':'118,183,255',(amber||ice)?.7:.45);
    halo(c,u,v,k*.54,k*.018,amber?'255,156,11':ice?'43,221,255':'158,202,255',.48)
   }
  }
  c.restore()
 }
 function draw(c,pos,m,angle,roll,s,brake,boost,flame,light,player,sun=false){
  let k=pos.f/pos.z;
  const level=player?1:k>87?1:0;
  let o={angle,roll,ox:pos.x,oy:pos.y,oz:pos.z+1.6,pivot:1.6,cx:pos.cx,cy:pos.hz,f:pos.f,
   spin:s/Finish.model(m.id,level,m.custom).R,level,night:!sun,sun,grade:pos.grade,air:pos.air,brake,boost,flame,s,light,
   ss:player?NS.clamp(242/k,1.11,1.95):1};
  composite(c,m,o,Finish.draw(m,o))
 }
 function showroom(el,m,angle,fast,eye=1.51,pose=null){
  const rect=pose||el.getBoundingClientRect();
  if(rect.width<1||rect.height<1)return;
  const ratio=Math.min(fast?1:2,window.devicePixelRatio||1,Math.sqrt((fast?550000:1840000)/(rect.width*rect.height)));
  const W=Math.round(rect.width*ratio),H=Math.round(rect.height*ratio);
  if(el.width!==W||el.height!==H){el.width=W;el.height=H}
  const c=el.getContext('2d');c.clearRect(0,0,W,H);
  c.imageSmoothingQuality=fast?'low':'high';
  const geo=Finish.model(m.id,fast?1:2,m.custom);
  const distance=11.7+3*Math.cos(2*angle)**6;
  const f=Math.min(W*(.224+.083*Math.cos(angle)**6),H*.54)*distance;
  const o={angle,fast,spin:pose?.spin||0,oy:eye,oz:distance,pivot:geo.L/2,cx:0,cy:0,f,level:fast?1:2,ss:fast?1:Math.min(2,Math.max(1,1950/W))};
  const view=Finish.project(geo,o);
  o.f*=Math.min(1,W*.969/(view.x1-view.x0),H*.796/(view.y1-view.y0));
  let frame=Finish.draw(m,o);
  if(!frame)return;
  const x=W*.5-frame.x-.5*frame.w/frame.ss,y=H*(.541-.084*NS.clamp(frame.h/frame.ss/H-.62,0,.4))-frame.y-.5*frame.h/frame.ss;
  composite(c,m,o,frame,x,y)
 }
 return {draw,showroom,canvas,halo}
})();
