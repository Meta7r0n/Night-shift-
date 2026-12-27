'use strict';
const Trials=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const sand=s=>s%440>=220&&s%440<366;
 function init(r){
  r.region=r.event.origin||r.venue.origin||r.venue.id;
  r.snow=r.region==='denver';r.coast=r.region==='shore';r.fuji=r.region==='fuji';
  r.manual=['hill','stop'].includes(r.mode);
  r.ev=r.model.id===41;
  r.penalty=0;r.checks=[];r.trial=r.venue.secret&&!r.rally;
  if(r.ev)r.limits=[95];
  if(!r.trial)return;
  const {mode,goal,tier,length}=r.event;
  r.ai=[];r.x=0;r.place=1;
  if(mode==='pursuit'){
   r.ai=[{s:17,x:0,yaw:0,id:[2,4,8,9][tier-1],v:0,i:0}];r.follow=0;r.matched=0
  }
  if(mode==='market'||mode==='gym')openLot(r,false);
  if(mode==='frost'){
   const bends=[];
   for(let s=12;s<length-8;s+=2){
    const f=r.route.curve(s);
    if(Math.abs(f)>.002&&Math.abs(f)>=Math.abs(r.route.curve(s-2))&&Math.abs(f)>Math.abs(r.route.curve(s+2)))bends.push({s,x:Math.sign(f)*1.75,side:Math.sign(f)})
   }
   r.checks=bends.slice(0,goal)
  }
  if(mode==='hill'||mode==='tide')for(let j=1;j<=4;j++){
   const s=length*j/4;r.checks.push({s,x:0,due:mode==='hill'?goal*(.11+.89*j/4):s/goal+2.7})
  }
 }
 function openLot(r,discovery){
  const market=r.mode==='market',gym=r.mode==='gym',tier=r.event.tier||1;
  const y=r.yard={discovery,x:0,z:0,a:0,dir:0,v:0,t:0,xMax:market?59:gym?29:22,zMax:market?93:gym?61:45,
   blocks:[],goals:[],cones:[],tracks:[],home:{x:0,z:0},radius:market?5:4};
  r.v=r.vx=r.steer=r.slide=r.yaw=r.s=0;r.boost=false;r.gear=1;
  const block=(x,z,w,d,h,type)=>y.blocks.push({x,z,w,d,h,type});
  const gate=(x,z)=>y.goals.push({x,z});
  if(discovery){
   const id=r.venue.site.origin;
   const side=['bay','summit','denver','woods','mid'].includes(id)?1:-1;
   gate(7*side,32);
   const prop={bay:'crate',mid:'stall',pier:'post',summit:'fir',fuji:'fir',shore:'beach',woods:'fir',desert:'pump',denver:'fir'}[id];
   for(let j=0;j<3;j++)block(-side*15,5+11*j,prop==='crate'?9:4,5,prop==='fir'?11:4,prop);
   for(let j=0;j<2;j++)block(17*side,10+j*12,4,5,prop==='fir'?9:3,prop);
   block(-side*7,40,17,6,6,'shop');block(side*13,41,11,5,4,'garage');
   y.radius=6;r.t=0
  }else if(market){
   for(const x of [-34,0,34])for(const z of [21,50,79])block(x,z,20,15,5+Math.abs(x%5)+z%3,'stall');
   if(tier>=2)block(-17,50,11,4,2,'crate');
   if(tier>=3)block(34,35,17,5,3,'crate');
   if(tier===4)block(-33,65,18,4,3,'crate');
   const stops=[[-51,20],[51,36],[17,81],[-51,83],[51,70],[0,35],[-17,17]];
   for(const [x,z] of stops.slice(0,r.event.goal))gate(x,z)
  }else{
   block(0,37,2,2,5,'post');block(0,17,2,2,5,'post');
   const layout=[
    [[-6,10],[6,20],[-6,30],[6,41],[-6,51]],
    [[8,12],[9,36],[0,47],[-10,36],[0,26],[10,36]],
    [[9,17],[0,27],[-10,37],[0,49],[10,37],[0,27],[-10,17],[0,6]],
    [[-18,13],[-8,34],[0,47],[12,37],[0,26],[-11,17],[0,6],[14,18]]
   ][tier-1];
   for(const [x,z] of layout)gate(x,z);
   for(const p of y.goals)for(const t of [-1,1]){
    const q={x:p.x+(p.x?t*4.8:0),z:p.z+(p.x?0:t*4.8)};
    if(!y.cones.some(b=>dist(q,b)<1))y.cones.push(q)
   }
   y.home={x:tier===1?10:tier===2?19:tier===3?-17:20,z:tier===1?53:tier===2?47:6}
  }
 }
 function lotTick(r,dt,k){
  const y=r.yard;
  y.t+=dt;
  if(!y.discovery){
   r.t+=dt;
   if(r.t<0)return
  }
  const throttle=k.gas&&!k.brake,turn=Number(!!k.right)-Number(!!k.left);
  r.steer+=(turn-r.steer)*dt*10;
  r.gas=throttle;r.brake=!!k.brake;
  y.hold=k.brake&&Math.abs(y.v)<.3?(y.hold||0)+dt:0;
  const reverse=k.brake&&(y.hold>.48||y.v<0);
  const cap=y.discovery?11:r.mode==='gym'?16:23;
  const power=throttle?9:reverse?-6:0;
  y.v=power?clamp(y.v+power*dt,-6,cap):Math.sign(y.v)*Math.max(0,Math.abs(y.v)-dt*(k.brake?16:4.8));
  const drift=k.slide&&y.v>4;
  y.a+=r.steer*clamp(y.v/4,-1,1)*(drift?2.9:1.86)*dt;
  y.dir+=(y.a-y.dir)*(drift?3.5:13)*dt;
  const nx=y.x+Math.sin(y.dir)*y.v*dt,nz=y.z+Math.cos(y.dir)*y.v*dt;
  const clear=(x,z)=>Math.abs(x)<y.xMax-1.3&&z> -7&&z<y.zMax-1.3&&!y.blocks.some(b=>Math.abs(x-b.x)<b.w*.5+1.4&&Math.abs(z-b.z)<b.d*.5+1.4);
  if(clear(nx,y.z))y.x=nx;
  if(clear(y.x,nz))y.z=nz;
  if((y.x!==nx||y.z!==nz)&&Math.abs(y.v)>2)y.v*=.92;
  r.slide=drift?r.steer:0;r.v=Math.abs(y.v);r.rpm=.16+r.v/cap*.8;r.gear=y.v<0?'R':1+Math.floor(r.v/9);
  r.s+=r.v*dt;
  if(drift&&(!y.tracks.length||dist(y,y.tracks.at(-1))>.65)){
   y.tracks.push({x:y.x,z:y.z,a:y.a});if(y.tracks.length>96)y.tracks.shift()
  }
  if(y.discovery){
   if(dist(y,y.goals[0])<y.radius)r.parked=true;
   return
  }
  for(const q of y.cones)if(!q.hit&&dist(q,y)<1.22){q.hit=true;r.penalty+=2;r.cues.push('bump');r.message('+2 s · Cone',1)}
  const todo=y.goals.filter(p=>!p.hit);
  if(todo.length){
   const p=r.mode==='gym'?todo[0]:todo.find(p=>dist(p,y)<y.radius);
   if(p&&dist(p,y)<y.radius){p.hit=true;r.clean++;r.cues.push('beep')}
  }else if(dist(y,y.home)<5&&(r.mode==='market'||r.v<1.2)){
   r.value=r.t+r.penalty;r.done=true;r.cues.push('finish')
  }
 }
 function lead(r,dt){
  const a=r.ai[0],tier=r.event.tier,curve=r.route.curve;
  const gapBefore=a.s-r.s,center=r.event.goal*.54;
  // Look through Fuji's hairpins. Give the player room to recover after
  // clipping a wall without parking the lead car whenever the gap grows.
  const bend=Math.max(...[6,28,51].map(d=>Math.abs(curve(a.s+d))));
  const pace=Math.min(57+4*tier,Math.sqrt(30/Math.max(.004,bend)));
  const target=clamp(pace+(center-gapBefore)*.65,15,79);
  a.brake=a.v>target+1;
  a.v+=clamp((target-a.v)*1.65,-14,Math.max(2,10.7-a.v*.113))*dt;
  a.s+=a.v*dt;
  const line=s=>(1+.2*tier)*Math.sin(s*.011)*(.95-Math.min(.8,Math.abs(curve(s))*30));
  a.x=line(a.s);a.yaw=curve(a.s)*3+(line(a.s+1)-a.x);
  const gap=a.s-r.s;
  r.inRange=gap>=6&&gap<=r.event.goal;
  r.offset=line(r.s)-r.x;
  const tolerance=2.16-.22*tier;
  r.onLine=Math.abs(r.offset)<tolerance;
  if(r.inRange){
   r.follow+=dt;
   r.matched+=dt*clamp(1+(tolerance-Math.abs(r.offset))/1.65,0,1)
  }
  if(Math.abs(gap)<4.3&&Math.abs(r.x-a.x)<1.95&&r.cd<=0){
   r.penalty+=5;r.contact(r.x>a.x?-1:1,.42);r.message('Contact · −5',1)
  }
 }
 function update(r){
  const e=r.event;
  if(r.mode==='stop'){
   if(r.s>=e.gate&&r.beam==null){
    r.beam=r.v*3.6;r.cues.push('beep');
    if(r.beam<e.goal)r.failed='Below '+e.goal+' km/h at the beam'
   }
   if(r.beam!=null&&r.v<.3){
    if(r.s<r.target-e.box)r.failed='Stopped before the box';
    else if(r.s<=r.target)r.value=Math.abs(r.target-e.box*.5-r.s)
   }
   if(r.s>r.target)r.failed='Overshot the box';
   if(r.failed||r.value!=null){r.done=true;r.cues.push('finish')}
   return
  }
  for(const g of r.checks)if(!g.passed&&r.s>=g.s){
   g.passed=true;
   const delta=r.t+(r.mode==='hill'?r.penalty:0)-(r.s-g.s)/Math.max(1,r.v)-g.due;
   if(r.mode==='tide'){r.penalty+=Math.abs(delta);r.message(Math.abs(delta).toFixed(1)+' s '+(delta<0?'early':'late'),1.1)}
   if(r.mode==='hill'&&delta<=0)r.message('Split '+(r.clean+1)+' · '+(-delta).toFixed(1)+' s ahead',1.1);
   if(r.mode==='hill'&&delta>0){r.failed='Missed split '+(r.clean+1);r.done=true;return}
   if(r.mode==='frost'&&(Math.abs(r.x-g.x)>3.1||r.slide*g.side<.2)){r.message('Missed drift gate',.85);continue}
   r.clean++;r.cues.push('beep')
  }
  if(r.s>=r.target){
   if(r.mode==='hill')r.value=r.t+r.penalty-(r.s-r.target)/r.v;
   if(r.mode==='tide')r.value=r.penalty;
   if(r.mode==='pursuit')r.value=Math.max(0,Math.round((60*r.follow+40*r.matched)/r.t)-r.penalty);
   if(r.mode==='frost')r.value=r.clean
  }
 }
 // SVX braking distance under load plus reaction and throttle travel.
 const stopCue=v=>v*v/39.5+v*.29;
 return {init,openLot,lotTick,lead,update,sand,stopCue}
})();
if(typeof module!=='undefined')module.exports=Trials;
