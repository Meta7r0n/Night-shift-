'use strict';
// Bayside Express. Distances in meters, velocities in meters per second.
const NS=(()=>{
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
 const models=[
 ['kpgc10','KPGC10','Hakosuka',1971,[181,191,204],6,7,6],
 ['kpgc110','KPGC110','Kenmeri',1973,[205,23,34],7,6,6],
 ['r32','R32','R32',1991,[16,76,218],8,8,8],
 ['r33','R33','R33',1995,[94,37,143],8,9,7],
 ['r34','R34','R34',1999,[24,114,228],9,9,9],
 ['r35','R35','R35',2025,[220,225,231],10,10,9],
 // Original IDs and save key stay stable. Each edition branches from its parent.
 ['bnr32','Nismo','R32 Nismo',1990,[90,101,119],8,9,9,2],
 ['400r','400R','R33 400R',1996,[248,183,12],9,9,8,3],
 ['ztune','Z-tune','R34 Z-tune',2005,[183,192,201],10,9,10,4],
 ['nismo','Nismo','R35 Nismo',2024,[208,14,31],10,10,10,5]
 ].map(([file,code,nick,year,rgb,speed,accel,grip,parent],id)=>{
  const family=parent??id;
  return {id,file,code,nick,year,rgb,speed,accel,grip,parent,family,title:family===5?'GT-R':'Skyline GT-R',
   abbr:id===0?'C10':id===1?'C110':parent?'R'+(30+family):code,
   vmax:49+speed*2.9+(id===9?1.6:0),torque:.74+accel*.033+(id===7||id===9?.02:0),gears:family===5?6:5}
 });
 const length=2580;
 const events=[
 {id:'sprint',label:'Sprint',icon:'flag',length,meta:'2.58 km  ·  4 drivers',copy:'Beat three rivals to the harbor. Drift through bends to refill nitrous.',target:'Finish first'},
 {id:'drag',label:'Drag',icon:'drag',length:402.336,meta:'¼ mile  ·  Duel',copy:'Hold the gas from the countdown. Shift in the green to beat your rival.',target:'Win the duel'},
 {id:'drift',label:'Drift',icon:'drift',length,meta:'2.58 km  ·  Solo',copy:'Steer and hold Drift. Straighten out to bank points before you hit a wall.',target:'Bank 3,000 pts'}];
 const bends=[[434,639,.76],[690,943,-1.14],[1010,1150,.56],[1170,1350,.76],[1420,1620,-.84],[1705,1850,-.53],[1880,2030,.59],[2090,2240,-.68],[2245,2400,.7]];
 function heading(s){
  let a=0;
  for(const [start,end,turn] of bends){
   if(s<=start)break;
   if(s>=end)a+=turn;
   else {a+=turn*(.5-.5*Math.cos((s-start)/(end-start)*Math.PI));break}
  }return a
 }
 function curve(s){
  for(const [start,end,turn] of bends){
   if(s<start)return 0;
   if(s<end)return .5*Math.PI*turn/(end-start)*Math.sin((s-start)*Math.PI/(end-start))
  }return 0
 }
 function height(s){return 2.6*Math.sin(s*.0065)+1.55*Math.sin(s*.014-1.8)+.65*Math.sin(s*.022)}
 const path=[];let px=0,pz=-80;
 for(let s=-80;s<length+740;s+=2){
  let a=heading(s);path.push({x:px,z:pz,y:height(s),a,cos:Math.cos(a),sin:Math.sin(a)});
  px+=2*Math.sin(heading(s+1));pz+=2*Math.cos(heading(s+1))
 }
 function at(s){
  let t=clamp((s+80)*.5,0,path.length-1.01),i=t|0,p=path[i],n=path[i+1];t-=i;
  return {x:mix(p.x,n.x,t),z:mix(p.z,n.z,t),y:mix(p.y,n.y,t),a:mix(p.a,n.a,t),cos:mix(p.cos,n.cos,t),sin:mix(p.sin,n.sin,t)}
 }
 function time(sec){const ms=Math.round(sec*1000);return Math.floor(ms/60000)+':'+String((ms/1000|0)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')}
 function prerequisite(id){return models[id].parent??(id===2?2:id<2?id+1:id-1)}
 function reachable(save,id){return !!models[id]&&!save.owned.includes(id)&&save.owned.includes(prerequisite(id))}
 function unlock(save,id){if(!reachable(save,id)||!save.keys)return false;save.keys--;save.owned.push(id);save.active=id;return true}
 function reward(save,race){
  if(!race.done||race.paid)return {record:false,key:false};
  race.paid=true;
  const ev=race.mode,score=ev==='drift'?race.points:race.t;
  const prev=save.records[ev],record=!prev||(ev==='drift'?score>prev.value:score<prev.value);
  if(record)save.records[ev]={value:score,car:race.model.id};
  if(race.won)save.wins[ev]=(save.wins[ev]||0)+1;
  save.finishes++;
  const key=save.owned.length+save.keys<models.length;
  if(key)save.keys++;
  return {record,key}
 }
 const blank=()=>({owned:[2],active:2,keys:0,records:{},wins:{},finishes:0,mph:false,auto:true,audio:true,cam:0,music:true});
 class Race{
  constructor(id,mode){
   this.model=models[id];this.mode=mode;this.event=events.find(e=>e.id===mode);
   this.drag=mode==='drag';this.solo=mode==='drift';this.target=this.event.length;this.t=-3.1;
   this.s=0;this.x=this.solo?0:-2.25;this.v=0;this.vx=0;this.rpm=.16;this.gear=1;
   this.steer=0;this.yaw=0;this.slide=0;this.roll=0;this.brake=false;this.gas=false;
   this.points=0;this.pending=0;this.chain=0;this.mult=1;this.tank=.72;this.boost=false;this.burst=0;
   this.shock=0;this.wall=0;this.cd=0;this.shiftLock=0;this.pop=0;this.cool=0;
   this.done=false;this.note='';this.noteUntil=-1;this.count=4;this.cues=[];this.perfect=0;
   const opponents=[3,4,1,2,0,5].filter(n=>n!==id);
   this.ai=opponents.slice(0,this.solo?0:this.drag?1:3).map((car,i)=>({s:i?7:0,x:i===1?-2.25:2.25,v:0,id:car,i}));
   this.place=this.solo?1:1+this.ai.filter(a=>a.s>0).length;
   this.limits=(this.model.gears===6?[20,31,44,57,70,80]:[21,34,48,62,75]).map(n=>n*this.model.vmax/(this.model.gears===6?78:72))
  }
  message(note,duration=1){this.note=note;this.noteUntil=this.t+duration}
  shift(){
   if(!this.drag||this.t<0||this.done||this.shiftLock>0||this.gear>=this.model.gears)return;
   if(this.rpm<.55){this.message('Build more revs',.6);return}
   const hit=this.rpm>=.82&&this.rpm<=.96;
   this.gear++;this.shiftLock=hit?.09:.31;this.pop=.13;
   if(hit){this.perfect++;this.v+=1.15;this.message('Perfect shift',.72)}
   else {this.message(this.rpm<.82?'Early shift':'Late shift',.72);this.v*=.976}
   this.cues.push('shift')
  }
  contact(dir,strength){
   this.shock=strength;this.cd=.52;this.wall=dir;this.v*=.79;this.vx=-dir*3.25;this.slide*=.2;
   if(this.pending>1)this.message('Drift lost',.86);
   this.pending=0;this.chain=0;this.cues.push('bump')
  }
  bank(){
   if(this.pending>5){this.points+=Math.round(this.pending);this.message('+'+Math.round(this.pending).toLocaleString('en-US')+'  banked',.85)}
   this.chain=0;this.pending=0
  }
  rivals(dt){
   for(const a of this.ai){
    const i=a.i;
    if(this.drag){
     if(this.t>.17)a.v+=dt*(9.8-.106*a.v)
    }else{
     const bend=curve(a.s+38);
     const pace=[58,64,55][i]+3.2*Math.sin(a.s*.008+i*1.2)-Math.abs(bend)*1460;
     a.v+=dt*clamp((pace-a.v)*1.3,-10,8.85+i*.14-a.v*.08);
     let lane=(i===1?-1:1)*(2.48+1.1*Math.sin(.011*a.s+2*i))+bend*95;
     if(i===2&&a.s>350)lane=4.38+Math.sin(a.s*.015)*.7;
     for(const other of this.ai)if(other!==a&&other.s>a.s&&other.s<a.s+12&&Math.abs(other.x-lane)<2.1)lane=-3.9;
     if(a.s<this.s&&this.s-a.s<14&&Math.abs(this.x-lane)<2.15)lane=this.x>0?-2.95:2.95;
     const dx=clamp((lane-a.x)*2.1,-4,4);a.x+=dx*dt;a.yaw=dx*.019;
     if(Math.abs(this.s-a.s)<4.25&&Math.abs(this.x-a.x)<1.98&&this.t>.5){
      const dir=a.x>this.x?1:-1;
      if(this.cd<=0){
       this.v*=this.s<a.s?.91:.99;this.vx=-dir*3.1;this.shock=.4;this.cd=.45;this.cues.push('bump');
       if(this.s>=a.s)a.v*=.86;
      }
      a.x=clamp(a.x+dir*2.6*dt,-5.65,5.65);this.x-=dir*dt*1.5;
     }
    }
    a.s+=dt*a.v;
    if(!a.finished&&a.s>=this.target)a.finished=this.t-(a.s-this.target)/a.v;
   }
   this.place=1+this.ai.filter(a=>a.s>this.s).length
  }
  tick(dt,k){
   if(this.done)return;
   this.t+=dt;
   const newCount=Math.ceil(-this.t);
   if(newCount!==this.count&&newCount>=0){this.count=newCount;this.cues.push(newCount?'beep':'go')}
   this.brake=!this.drag&&k.brake;this.gas=k.gas&&!this.brake;
   if(this.t<0){this.rpm=damp(this.rpm,this.gas?.68+.055*Math.sin(this.t*24):.15,9,dt);return}
   this.cd-=dt;this.shiftLock-=dt;this.pop-=dt;this.shock=Math.max(0,this.shock-2.4*dt);this.cool-=dt;
   let {model:m,v}=this;
   let bend=curve(this.s+5),input=this.drag?0:Number(!!k.right)-Number(!!k.left);
   this.steer=damp(this.steer,input,input?7:10,dt);
   const sliding=!this.drag&&k.slide&&v>11&&(Math.abs(this.steer)>.23||Math.abs(this.slide)>.45&&Math.abs(bend)>.0022);
   const side=Math.abs(this.steer)>.23?Math.sign(this.steer):Math.sign(bend);
   this.slide=damp(this.slide,sliding?side:0,sliding?4.3:5.8,dt);
   const slip=Math.abs(this.slide),power=m.torque;
   this.boost=this.mode==='sprint'&&k.boost&&this.gas&&this.tank>.002&&v>6;
   this.burst=damp(this.burst,this.boost?1:0,7,dt);
   if(this.boost){this.tank=Math.max(0,this.tank-dt*.24);if(this.tank<.003)this.tank=0}
   let max=m.vmax+(this.boost?12:0);
   const acc=this.gas?Math.max(0,(9.7-v*.066-v*v*.00081)*power)*(this.shiftLock>0?.07:1):-2.75-v*.035;
   let dragLoss=Math.abs(this.steer)*v*.021+slip*(2.3+v*.05)+(this.brake?14.5:0);
   if(this.boost)dragLoss-=12;
   if(v>max)dragLoss+=(v-max)*1.6;
   const limit=this.limits[this.gear-1];
   if(!this.drag&&this.shiftLock<=0){
    if(v>limit*.93&&this.gear<m.gears){this.gear++;this.shiftLock=.115;this.pop=.085;this.cues.push('shift')}
    else if(this.gear>1&&v<this.limits[this.gear-2]*.71){this.gear--;this.shiftLock=.12}
   }
   this.v=clamp(v+(acc-dragLoss)*dt,0,this.drag?limit:m.vmax+12);
   const rev=this.v/this.limits[this.gear-1];
   this.rpm=damp(this.rpm,clamp(Math.max(this.gas?.28:.13,rev)+slip*.105,.12,1),16,dt);
   if(this.drag&&rev>.997)this.rpm=.989+.011*Math.sin(this.t*62);
   let response=clamp(this.v/18,0,1);
   let push=bend*this.v*this.v*.34*(1.28-m.grip*.04);
   let steerPower=(7.8+(m.grip-7)*.33+.015*this.v)*response;
   let targetX=steerPower*(this.steer*(1-slip*.28)+this.slide*.25)-push;
   this.vx=damp(this.vx,targetX,(5.1+.16*m.grip)*(1-.6*slip),dt);
   this.x+=this.vx*dt;
   this.yaw=damp(this.yaw,(this.steer*.122+this.slide*.47)*response,8,dt);
   this.roll=damp(this.roll,(this.steer+this.slide*.65)*.044*response,5,dt);
   if(Math.abs(this.x)>6.37){
    let dir=Math.sign(this.x);this.x=dir*6.37;
    if(this.cd<=0&&this.v>5)this.contact(dir,.85);
    else {this.vx=-dir*1.1;this.v*=1-.7*dt}
   }
   if(slip>.32&&this.v>10&&this.cd<0&&sliding){
    this.chain+=dt;this.mult=Math.min(4,1+Math.floor(this.chain/1.25));
    const inTurn=Math.abs(bend)>.0016&&Math.sign(bend)===Math.sign(this.slide);
    this.pending+=dt*slip*this.v*(inTurn?4:1)*this.mult;
    this.tank=clamp(this.tank+dt*slip*.2,0,1);this.cool=.5;
   }else if(this.cool<=0&&this.pending>0)this.bank();
   this.s+=this.v*dt;this.rivals(dt);
   if(this.s>=this.target){
    this.t-=(this.s-this.target)/this.v;this.s=this.target;this.bank();
    this.place=1+this.ai.filter(a=>a.finished&&a.finished<this.t).length;
    this.won=this.solo?this.points>=3000:this.place===1;this.done=true;this.cues.push('finish')
   }
  }
 }
 return {Race,time,clamp,damp,mix,curve,heading,at,height,models,events,blank,reward,prerequisite,reachable,unlock}
})();
if(typeof module!=='undefined')module.exports=NS;
