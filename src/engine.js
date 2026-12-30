'use strict';
// Nightshift. Distances in meters, velocities in meters per second.
const NS=(()=>{
 const C=typeof module!=='undefined'?require('./career.js'):Career;
 const U=typeof module!=='undefined'?require('./underground.js'):Underground,T=typeof module!=='undefined'?require('./trials.js'):Trials;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
 const spec=typeof module!=='undefined'?require('./specs.js'):MotorBook;
 const models=[
 ['kpgc10','KPGC10','Hakosuka',1971,[181,191,204],6,7,7],
 ['kpgc110','KPGC110','Kenmeri',1973,[205,23,34],7,6,6],
 ['r32','R32','R32',1991,[16,76,218],8,8,8],
 ['r33','R33','R33',1995,[94,37,143],9,8,8],
 ['r34','R34','R34',1999,[24,114,228],9,9,9],
 ['r35','R35','R35',2025,[220,225,231],10,10,8],
 // Original IDs and save key stay stable. Each edition branches from its parent.
 ['bnr32','Nismo','R32 Nismo',1990,[90,101,119],8,9,9,2],
 ['400r','400R','R33 400R',1996,[248,183,12],9,9,8,3],
 ['ztune','Z-tune','R34 Z-tune',2005,[183,192,201],10,9,10,4],
 ['nismo','Nismo','R35 Nismo',2024,[208,14,31],10,10,10,5],
 // Append-only save IDs. The last fields separate the edition parent,
 // showroom trim, platform code and road-car unlock path.
 ['alsid','ALSID','ALSID-2',1960,[108,193,175],6,6,6,null,'Deluxe','ALSID',17],
 ['s50','S50','S50D-1',1963,[151,157,144],6,7,7,null,'1500 DX','S50',0],
 ['c111','C111','C111 Hardtop',1975,[240,235,216],7,7,6,null,'GTX-E','C111',13],
 ['c210','C210','C210 Coupé',1978,[98,119,143],7,6,7,null,'GT-ES','C210',14],
 ['dr30','DR30','DR30 Coupé',1981,[183,190,201],7,7,7,null,'2000 RS','DR30',15],
 ['r31','R31','R31 Coupé',1986,[235,238,240],7,8,7,null,'GTS-X','R31',2],
 ['hcr32','HCR32','HCR32 Sedan',1990,[159,181,206],8,7,8,null,'GTS-t','HCR32',2],
 ['blra','BLRA','BLRA-3 Coupé',1962,[223,207,177],6,7,6,null,'Sport','BLRA',11],
 ['iron','RS-X','Iron Mask Turbo',1984,[226,38,28],8,8,7,14,'RS-X','DR30'],
 ['gtsr','GTS-R','R31 GTS-R',1987,[20,41,89],8,8,9,15,'GTS-R','R31'],
 ['groupa','No.12','R32 Group A',1990,[7,98,227],10,10,9,2,'GT-R','R32'],
 ['delivery','Drift','Midnight Delivery',1980,[14,141,141],8,9,6,22,'Concept','C211'],
 ['glvan','GL Van','VBC211 Van',1980,[233,228,205],6,6,6,null,'1600 GL','C211',13],
 ['22b','22B','22B STI',1998,[12,100,221],9,10,10,null,'22B STI','GC8'],
 ['brat','BRAT','Brataroo',1978,[240,236,221],10,10,9,null,'9500 Turbo','BRAT']
 ].map(([file,code,nick,year,rgb,speed,accel,grip,link,trim='GT-R',chassis,requires],id)=>{
  const parent=link??undefined,family=parent??id,make=file==='22b'||file==='brat'?'Subaru':[10,11,17].includes(id)?'Prince':'Nissan';
  return {id,file,code,nick,year,rgb,speed,accel,grip,parent,family,make,trim,requires,
   secret:make==='Subaru',title:(file==='brat'?'Brataroo ':file==='22b'?'Impreza ':family===5?'':'Skyline ')+trim,abbr:chassis??(id===0?'C10':id===1?'C110':parent?'R'+(30+family):code),
   vmax:49+speed*2.9+(id===9?1.6:0),torque:.74+accel*.033+(id===7||id===9?.02:0),...spec(file)}
 });
 models.push(...U.cars);
 const byYear=(a,b)=>a.year-b.year||a.id-b.id;
 const impreza=models.find(m=>m.file==='22b');
 const lineage=models.filter(m=>!m.secret&&m.parent===undefined).sort(byYear);
 const editions=models.filter(m=>m.parent!==undefined).sort(byYear);
 const {venues,events,bay:{curve,heading,at,height}}=typeof module!=='undefined'?require('./tracks.js'):Routes;
 function time(sec){const ms=Math.round(sec*1000);return Math.floor(ms/60000)+':'+String((ms/1000|0)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')}
 function prerequisite(id){if(models[id].secret)return null;return models[id].parent??models[id].requires??(id===2?2:id<2?id+1:id-1)}
 function reachable(save,id){return !!models[id]&&!models[id].secret&&!save.owned.includes(id)&&(id===2&&!!save.prestige||save.owned.includes(prerequisite(id)))}
 function unlock(save,id){if(!reachable(save,id)||!save.keys)return false;save.keys--;save.owned.push(id);save.active=id;return true}
 function discover(save,race){
  const {rewardCar,trials}=race.venue;
  if(race.demo||!race.parked||!race.spur||!trials||!models[rewardCar]?.secret)return false;
  const fresh=!save.owned.includes(rewardCar);
  if(fresh)save.owned.push(rewardCar);
  save.active=rewardCar;save.venue=trials;return fresh
 }
 function migrate(save){
  // Keep V1.1 medals, but give the steeper climb and new pursuit scoring
  // their own personal bests. Do not compare incompatible times or scores.
  const legacy=!save.legacyTrials;
  if(legacy){
   save.legacyTrials={};
   for(const id of ['hill','pursuit']){
    venues.find(v=>v.id===id).events.forEach((e,i)=>{
     const pb=save.records[e.key];
     if(!pb)return;
     const t=[44,67,92,135][i],medals=id==='hill'?[t,t*.88,t*.75]:[18+i*4,45+i*4,70+i*3];
     save.legacyTrials[e.key]={...pb,medal:U.medal({...e,medals},pb.value)};
     delete save.records[e.key]
    })
   }
  }
  if(save.practicePier===undefined&&C.stage(save)<9){
   const prior=venues.find(v=>v.id==='pier').events.filter(e=>e.afterHours&&save.wins[e.key]);
   if(prior.length)save.practicePier=prior.map(e=>e.id)
  }
  const settled=C.settle(save,legacy);
  save.keys=Math.min(save.keys,models.filter(m=>!m.secret&&!save.owned.includes(m.id)).length);
  return settled
 }
 function reward(save,race){
  if(race.demo||!race.done||race.paid||race.spur)return {record:false,key:false};
  race.paid=true;
  if(race.failed)return {record:false,key:false};
  if(!save.legacyTrials)migrate(save);
  const ev=race.event.key,score=race.value??(race.solo?race.points:race.t);
  const prev=save.records[ev],record=!prev||(race.solo||race.event.high?score>prev.value:score<prev.value);
  if(record)save.records[ev]={value:score,car:race.model.id};
  if(race.rally||race.mode==='circuit'||race.event.loop){
   const lap=Math.min(...race.splits);
   save.records[ev].lap=Math.min(prev?.lap??Infinity,lap)
  }
  const firstWin=race.won&&!save.wins[ev];
  if(race.won&&race.event.afterHours){
   if(C.stage(save)<9){
    save.practicePier??=[];
    if(!save.practicePier.includes(race.event.id))save.practicePier.push(race.event.id)
   }else if(save.practicePier)save.practicePier=save.practicePier.filter(id=>id!==race.event.id)
  }
  if(race.won&&!race.venue.secret)save.wins[ev]=(save.wins[ev]||0)+1;
  save.finishes++;
  const career=C.pay(save,race,U.medal(race.event,score),firstWin,!prev);
  const remaining=models.filter(m=>!m.secret&&!save.owned.includes(m.id)).length;
  save.keys=Math.min(save.keys,remaining);
  const key=!race.venue.secret&&save.keys<remaining;
  if(key)save.keys++;
  return {record,key,career,...U.progress(save,venues)}
 }
 // Championship stamps and full mastery are deliberately separate.
 function mastery(s){
  const missing=[];
  let total=0;
  for(const v of venues)for(const e of v.events){
   total++;
   const gold=e.mode==='drift'?C.tiers(e)[2]:0;
   const ok=v.secret?U.rank(s,e)===3:C.stamped(s,e)&&(
    v.id==='pier'?s.pierMedals?.[e.id]===3:!gold||s.records[e.key]?.value>=gold);
   if(!ok)missing.push({v,e,gold})
  }
  return {missing,total,count:total-missing.length,complete:missing.length===0}
 }
 const films=[
  {title:'Skyline Years',need:1,copy:'Eight generations from the harbor to the snow'},
  {title:'Midnight Run',need:3,copy:'Tunnel passes, city lights and a Mojave finish'},
  {title:'Countersteer',need:6,copy:'Mountain slides and a Pier 9 finale'}
 ];
 const allSecrets=s=>U.sites.every(site=>s.owned.includes(site.car));
 function opening(s,slot){
  const cars=s.owned.filter(id=>!models[id].secret);
  const film=films[s.film]?.need<=cars.length?s.film:0;
  const star=slot===0&&mastery(s).complete?
    C.model(s,models[cars.includes(s.star)?s.star:cars.includes(s.active)?s.active:cars[0]]):null;
  return {cars,film,star}
 }
 const blank=()=>({credits:1200,builds:{},chapter:0,owned:[2],active:2,keys:0,records:{},wins:{},finishes:0,mph:false,auto:true,audio:true,cam:0,music:true});
 const nao={name:'Nao',car:7},sol={name:'Sol',car:0},june={name:'June',car:8};
 const league={summit:nao,fuji:sol,shore:june,woods:nao,desert:sol,denver:june};
 class Race{
  constructor(id,eventId,venueId='bay',save=null){
   this.venue=venues.find(v=>v.id===venueId);
   this.event=this.venue.events.find(e=>e.id===eventId);
   if(this.event.loop)this.venue={...this.venue,turnout:null};
   this.fuji=venueId==='fuji';this.coast=venueId==='shore';this.route=this.event.route;this.garage=!!this.event.gates;
   this.turnIntent=0;this.bonuses=0;this.gateIndex=0;this.hits=0;this.clean=0;this.knocked=new Set();this.outside=false;
   const mode=this.event.mode;
   this.rally=mode==='rally';this.woods=venueId==='woods'||venueId==='rally';
   this.trophy=venueId==='trophy';this.desert=venueId==='desert'||this.trophy;
   this.backcountry=this.woods||this.desert;
   this.lap=1;this.splits=[];this.lastSplit=0;this.air=0;this.vy=0;this.jumps=0;this.bump=0;this.kick=0;
   this.model=C.model(save,models[id]);this.mode=mode;
   this.drag=mode==='drag';this.solo=mode==='drift';this.target=this.event.length;this.t=-3.1;
   this.s=0;this.x=this.solo||this.rally?0:-2.25;this.v=0;this.vx=0;this.rpm=.16;this.gear=1;
   this.steer=0;this.yaw=0;this.slide=0;this.roll=0;this.brake=false;this.gas=false;
   this.points=0;this.pending=0;this.chain=0;this.mult=1;this.tank=.72;this.boost=false;this.burst=0;
   this.shock=0;this.wall=0;this.cd=0;this.shiftLock=0;this.pop=0;this.cool=0;
   this.done=false;this.note='';this.noteUntil=-1;this.count=4;this.cues=[];this.perfect=0;
   const opponents=models.filter(m=>!m.secret&&m.id!==id).sort((a,b)=>Math.abs(a.year-this.model.year)-Math.abs(b.year-this.model.year)).map(m=>m.id);
   this.ai=opponents.slice(0,this.solo||this.rally?0:this.drag||this.fuji?1:3).map((car,i)=>({s:i?7:0,x:i===1?-2.25:2.25,v:0,id:car,i}));
   const driver=this.event.loop&&league[venueId];
   if(driver){
    this.rival=this.ai[this.fuji?0:1];
    const other=this.ai.find(a=>a.id===driver.car);
    if(other)other.id=this.rival.id;
    Object.assign(this.rival,{name:driver.name,id:driver.car})
   }
   this.place=this.solo?1:1+this.ai.filter(a=>a.s>0).length;
   this.limits=this.trophy?[16,26,36,47,59,72]:this.rally?[14,23,32,42,54]:(this.model.gears===6?[20,31,44,57,70,80]:[21,34,48,62,75]).map(n=>n*this.model.vmax/(this.model.gears===6?78:72))
   if(this.event.afterHours){
    this.x=0;this.ai=[];this.place=1;
    if(mode==='duel'){
     this.ai=[{s:10,x:2.25,v:0,id:opponents[0],i:0}];this.place=2
    }
    if(mode==='relay'){this.deadline=this.event.budget;this.extensions=0}
   }
   this.setControls(save);
   T.init(this)
  }
  setControls(prefs){
   this.responseRate={soft:.68,sharp:1.45}[prefs?.steering]||1;
   this.assist=!!prefs?.assist;
   const pace={relaxed:.9,expert:1.05}[prefs?.pace]||1;
   this.paceFactor=pace*(prefs?.prestige&&!this.demo?1.06:1)
  }
  message(note,duration=1){this.note=note;this.noteUntil=this.t+duration}
  // The access road is untimed. The two long approaches guide the car to
  // the lot. The driver has to reach the parked car to claim it.
  enterSpur(){
   this.spur=true;this.route=this.venue.spur;this.target=this.route.length;
   // Switch to local coordinates, preserving the chase view and turn-in.
   this.ai=[];this.x=.65;this.bump=0;this.vx=this.s=this.pending=this.chain=0;
   this.shock=this.cd=this.wall=this.pop=this.shiftLock=this.cool=0;
   this.boost=false;this.cues.push('rustle');
   if(!this.backcountry)T.openLot(this,true)
  }
  approach(dt){
   const cruise=Math.min(21,Math.sqrt(Math.max(0,11*(this.target-this.s))));
   this.v=cruise<21?cruise:damp(this.v,21,2.3,dt);
   this.s+=dt*this.v;this.brake=this.v<20||this.v>24;
   while(this.gear>1&&this.v<this.limits[this.gear-2]*.8)this.gear--;
   while(this.gear<this.model.gears&&this.v>this.limits[this.gear-1]*.92)this.gear++;
   this.rpm=damp(this.rpm,clamp(this.v/this.limits[this.gear-1],.14,1),8,dt);
   this.x=damp(this.x,0,3,dt);this.yaw=damp(this.yaw,this.route.curve(this.s+5)*3,5,dt);
   this.steer=damp(this.steer,0,6,dt);this.slide=damp(this.slide,0,6,dt);
   this.roll=damp(this.roll,0,6,dt);this.burst=damp(this.burst,0,6,dt);
   if(this.s>=this.target-.01){this.s=this.target;this.v=0;T.openLot(this,true)}
  }
  pace(){
   const u=this.route.local(this.s),next=this.event.calls.find(c=>c.end>=u);
   if(!next||next.at-u>Math.max(65,this.v*2.7))return '';
   return next.dir+(next.gear?' '+next.gear:'')+(next.at>u?' · '+Math.ceil((next.at-u)/5)*5+' m':'')
  }
  get lowGear(){return (this.rally||this.manual)&&this.gear>1&&this.v<this.limits[this.gear-2]*.78}
  gravel(dt,bend,slip){
   const route=this.route,u=route.local(this.s);
   const j=route.jumps.find(x=>u>=x&&u<x+2);
   const key=this.lap+':'+j;
   if(j!==undefined&&key!==this.lastJump){
    this.lastJump=key;
    if(this.v>11){this.vy=this.trophy?Math.min(6.35,this.v*.158):Math.min(5.6,this.v*.136);this.jumps++;this.cues.push('lift')}
   }
   const m=this.model,rough=1+(10-m.shocks)*.07;
   this.kick*=Math.exp(-(6+m.shocks*.5)*dt);
   if(this.vy||this.air){
    this.vy-=9.81*dt;this.air+=this.vy*dt;
    if(this.air<=0){
     this.kick=Math.min(.16,-this.vy*.034)*rough;this.air=this.vy=0;
     this.shock=this.kick*2;this.v*=1-.034*rough*Math.abs(this.steer);this.cues.push('land')
    }
   }
   this.bump=route.bumps(this.s)*rough*Math.min(1,this.v*.043)-this.kick;
   // Loose gravel, engine lugging and a speed penalty for ploughing
   // straight through hairpins. Rotate the car to carry speed.
   const excess=Math.max(0,this.v*this.v*Math.abs(bend)-(slip>.27?22:15));
   return this.air?0:Math.min(19,excess*.59)+.85+(10-m.offroad)*.24+.28*this.event.tier+slip*.94
  }
  shift(direction=1){
   if(this.rally||this.manual){
    if(this.t<0||this.done||this.shiftLock>0)return;
    const gear=this.gear+direction;
    if(gear<1||gear>this.limits.length)return;
    if(this.v>this.limits[gear-1]){this.message('Brake first',.62);return}
    if(direction>0&&this.rpm<.49){this.message('Build revs',.62);return}
    this.gear=gear;this.shiftLock=.16;this.pop=.105;this.cues.push('shift');return
   }
   if(!this.drag||this.t<0||this.done||this.shiftLock>0||this.gear>=this.model.gears)return;
   if(this.rpm<.55){this.message('Build more revs',.6);return}
   const hit=this.rpm>=.82&&this.rpm<=.96;
   this.gear++;this.shiftLock=hit?.09:.31;this.pop=.13;
   if(hit){this.perfect++;this.v+=1.15;this.message('Perfect shift',.72)}
   else {this.message(this.rpm<.82?'Early shift':'Late shift',.72);this.v*=.976}
   this.cues.push('shift')
  }
  contact(dir,strength){
   this.shock=strength*(1+.035*(7-this.model.shocks));this.cd=.52;this.wall=dir;this.v*=.79;this.vx=-dir*3.25;this.slide*=.2;
   if(this.mode==='hill'){
    this.penalty+=2.5;this.message('Guardrail · +2.5 s',1.2)
   }
   if(this.pending>1)this.message('Drift lost',.86);
   this.pending=0;this.chain=0;this.cues.push('bump')
  }
  bank(){
   if(this.pending>5){this.points+=Math.round(this.pending);this.message('+'+Math.round(this.pending).toLocaleString('en-US')+'  banked',.85)}
   this.chain=0;this.pending=0
  }
  // Check every crossing once, including gates crossed within a long frame.
  gates(){
   const cones=this.event.gates;
   while(this.gateIndex<cones.length&&cones[this.gateIndex].s<=this.s+2.3){
    const i=this.gateIndex++,gate=cones[i],dx=this.x+1.1*Math.sin(this.yaw)-gate.center;
    const gap=gate.width-Math.abs(dx),hit=Math.abs(gap)<1.15+.75*Math.abs(Math.sin(this.yaw));
    const missed=gap<0;
    if(hit||missed){
     if(hit)this.knocked.add(2*i+(dx>0?1:0));
     if(this.cd<=0&&(hit||!this.outside)){
      this.hits++;this.shock=.24;this.cd=.32;this.v*=.9;this.wall=0;
      this.cues.push('bump');
      if(this.mode==='circuit'){this.penalty++;this.message('Penalty · +1 s',.76)}
      else if(this.event.afterHours&&!this.solo)this.message(hit?'Cone hit':'Outside cones',.76);
      else this.message(hit?'Cone hit · Combo lost':'Outside cones · Combo lost',.76)
     }
     this.chain=this.pending=0;this.outside=missed;this.recover=dx>0?'Left':'Right'
    }else{
     this.clean++;this.outside=false;
     if(gate.clock){
      this.deadline+=this.event.extension;this.extensions++;
      this.message('+'+this.event.extension+' s',.85);this.cues.push('beep')
     }
     if(gate.bonus&&Math.abs(this.slide)>.32&&this.v>10&&this.cd<=0){
      this.bonuses++;this.pending+=100;this.cool=.5
     }
    }
   }
  }
  rivals(dt){
   if(this.mode==='pursuit')return T.lead(this,dt);
   for(const a of this.ai){
    const i=a.i;
    if(this.drag){
     if(this.t>.17)a.v+=dt*((this.desert?9.32:this.fuji?9.52:this.coast?9.42:this.venue.id==='summit'?9.29:this.venue.id==='mid'?9.36:9.8)-.106*a.v)
    }else{
     let lane;
     if(this.mode==='duel'){
      const ramp=this.route.ramp(a.s+10),turn=this.route.curve(a.s+12);
      const pace=(ramp?14.9:turn?18.3:21.0)+(this.model.speed-8)*.34;
      a.brake=a.v>pace+.35;
      a.v+=dt*clamp((pace-a.v)*2,-7,8);
      lane=turn?2.45:1.55+1.1*Math.sin(a.s*.035)
     }else{
     const bend=this.route.curve(a.s+38);
     const pace=this.event.loop?
      Math.max(this.snow?23:29,(this.snow?[38,41,35][i]:this.fuji?54:[56,61,52][i])-Math.abs(bend)*(this.snow?655:1220)):
      this.fuji?Math.max(26,57-Math.abs(bend)*1250):[58,64,55][i]+3.2*Math.sin(a.s*.008+i*1.2)-Math.abs(bend)*1460;
     // Nao holds speed in turns, Sol pushes on straights, June saves the last lap.
     const push=a!==this.rival?0:a.name==='Nao'?Math.min(1.6,Math.abs(bend)*120):
      a.name==='Sol'?(Math.abs(bend)<.001?2:0):a.s>=2*this.route.lap?2:0;
     a.v+=dt*clamp((pace+push-a.v)*1.3,-10,8.85+i*.14-a.v*.08);
     lane=(i===1?-1:1)*(2.48+1.1*Math.sin(.011*a.s+2*i))+bend*95;
     if(this.fuji)lane=clamp(1.2+1.3*Math.sin(.017*a.s)+bend*80,-3.35,3.35);
     if(i===2&&a.s>350)lane=4.38+Math.sin(a.s*.015)*.7;
     for(const other of this.ai)if(other!==a&&other.s>a.s&&other.s<a.s+12&&Math.abs(other.x-lane)<2.1)lane=-3.9;
     }
     if(a.s<this.s&&this.s-a.s<14&&Math.abs(this.x-lane)<2.15)lane=this.x>0?-2.95:2.95;
     // Keep rivals on the paved lanes beside the logging road.
     const fork=!this.event.afterHours&&this.venue.turnout;
     if(fork&&a.s>=fork.start-48&&a.s<fork.end)lane=Math.min(lane,3.6);
     const dx=clamp((lane-a.x)*2.1,-4,4);a.x+=dx*dt;a.yaw=dx*.019;
     if(Math.abs(this.s-a.s)<4.25&&Math.abs(this.x-a.x)<1.98&&this.t>.5){
      const dir=a.x>this.x?1:-1;
      if(this.cd<=0){
       this.v*=this.s<a.s?.91:.99;this.vx=-dir*3.1;this.shock=.4;this.cd=.45;this.cues.push('bump');
       if(this.s>=a.s)a.v*=.86;
      }
      const limit=this.fuji?4:5.65;a.x=clamp(a.x+dir*2.6*dt,-limit,limit);this.x-=dir*dt*1.5;
     }
    }
    a.s+=dt*a.v*this.paceFactor;
    if(!a.finished&&a.s>=this.target)a.finished=this.t-(a.s-this.target)/(a.v*this.paceFactor);
   }
   this.place=1+this.ai.filter(a=>a.s>this.s).length
  }
  tick(dt,k){
   if(this.done||this.parked)return;
   if(this.yard){T.lotTick(this,dt,k);return}
   if(this.spur){this.approach(dt);return}
   this.t+=dt;
   const newCount=Math.ceil(-this.t);
   if(newCount!==this.count&&newCount>=0){this.count=newCount;this.cues.push(newCount?'beep':'go')}
   this.brake=!this.drag&&k.brake;this.gas=(this.rally||this.manual||k.gas)&&!this.brake;
   if(this.t<0){this.rpm=damp(this.rpm,this.gas?.68+.055*Math.sin(this.t*24):.15,9,dt);return}
   this.cd-=dt;this.shiftLock-=dt;this.pop-=dt;this.shock=Math.max(0,this.shock-2.4*dt);this.cool-=dt;
   if(this.assist&&(this.drag||this.manual||this.rally)&&this.shiftLock<=0){
    if(this.lowGear)this.shift(-1);
    else if(this.gas&&this.rpm>=.88)this.shift()
   }
   let {model:m,v}=this;
   let bend=this.route.curve(this.s+(this.garage?2:5)),input=this.drag||this.mode==='stop'?0:Number(!!k.right)-Number(!!k.left);
   this.steer=damp(this.steer,input,input?7*this.responseRate:10,dt);
   const ice=this.snow&&this.route.ice(this.s),sand=this.mode==='tide'&&T.sand(this.s);
   const traction=this.snow?(ice?.49:.7)+(m.offroad-6)*.018:sand?.7:1;
   const sliding=!this.drag&&k.slide&&v>11&&(Math.abs(this.steer)>.23||Math.abs(this.slide)>.45&&Math.abs(bend)>.0022);
   const side=Math.abs(this.steer)>.23?Math.sign(this.steer):Math.sign(bend);
   this.slide=damp(this.slide,sliding?side:0,sliding?4.3:this.snow?3.45:5.8,dt);
   const slip=Math.abs(this.slide),power=m.torque;
   this.boost=(this.mode==='sprint'||this.mode==='era')&&k.boost&&this.gas&&this.tank>.002&&v>6;
   this.burst=damp(this.burst,this.boost?1:0,7,dt);
   if(this.boost){this.tank=Math.max(0,this.tank-dt*(this.ev?.17:.24));if(this.tank<.003)this.tank=0}
   if(this.ev&&this.brake)this.tank=Math.min(1,this.tank+dt*this.v*.006);
   let max=this.garage?(this.route.ramp(this.s)?16:20)+(m.speed-8)*.4:m.vmax+(this.boost?12:0);
   const drive=this.rally?(this.air?.03:this.lowGear?.28:this.trophy?1.28:1.03):this.lowGear?.35:traction;
   if(this.snow){
    const curve=Math.max(...[5,15,30].map(d=>Math.abs(this.route.curve(this.s+d))));
    max=Math.min(46,Math.sqrt(18/Math.max(.005,curve)))
   }
   const acc=this.gas?drive*Math.max(0,(9.7-v*.066-v*v*.00081)*power)*(this.shiftLock>0?.07:1):-2.75-v*.035;
   const brakeForce=(10.5+m.braking*.5)*traction;
   let dragLoss=Math.abs(this.steer)*v*.021+slip*(2.3+v*.05)+(this.brake?brakeForce:0);
   // Tires straddling the loose edge of the highway scrub speed.
   // The exit remains reachable in every car, even with low gravel grip.
   if(this.backcountry&&!this.rally&&!this.drag){
    const loose=clamp((Math.abs(this.x)-5.92)*1.8,0,1);
    dragLoss+=loose*(10-m.offroad)*.35;
    this.bump=loose*Math.sin(this.s*1.34)*.007*(11-m.shocks)
   }
   if(this.boost)dragLoss-=12;
   if(this.mode==='hill'){
    dragLoss+=9.81*this.route.grade(this.s)+(this.lowGear?.9:0);
    // Excess entry speed scrubs the fronts and pushes the car wide.
    const excess=v-Math.sqrt((23+slip*4)/Math.max(.004,Math.abs(bend)));
    if(excess>0)dragLoss+=Math.min(28,excess*1.9)
   }
   if(this.mode==='pursuit'&&this.gas){
    const a=this.ai[0],gap=a.s-this.s;
    if(gap>0&&gap<this.event.goal){
     const closing=v-a.v-(gap-12)*.86;
     dragLoss+=clamp(closing*4,0,29)
    }
   }
   if(sand)dragLoss+=1.7+Math.max(0,v-31)*.6;
   if(this.snow)dragLoss-=slip*1.65;
   if(this.rally)dragLoss=this.gravel(dt,bend,slip)+Math.abs(this.steer)*.27+(this.brake?this.air?.3:brakeForce+1:0);
   // Engine braking on the pass eases turn-in on touch auto-gas.
   // Entering a hairpin under boost still pushes the car out wide.
   if(this.fuji&&!this.drag){
    const curvature=Math.max(Math.abs(bend),Math.abs(this.route.curve(this.s+30)),Math.abs(this.route.curve(this.s+51)));
    const safe=Math.sqrt(30/Math.max(.005,curvature));
    if(v>safe)dragLoss+=Math.min(19,(v-safe)*1.18)
   }
   if(v>max)dragLoss+=(v-max)*1.6;
   const limit=this.limits[this.gear-1];
   if(!this.drag&&!this.rally&&!this.manual&&!this.ev&&this.shiftLock<=0){
    if(v>limit*.93&&this.gear<m.gears){this.gear++;this.shiftLock=.115;this.pop=.085;this.cues.push('shift')}
    else if(this.gear>1&&v<this.limits[this.gear-2]*.71){this.gear--;this.shiftLock=.12}
   }
   this.v=clamp(v+(acc-dragLoss)*dt,0,this.drag||this.rally||this.manual?limit:this.garage?Math.max(max,v-dt*5):m.vmax+12);
   if(this.demo)this.peak=Math.max(this.peak,this.v);
   const rev=this.v/this.limits[this.gear-1];
   this.rpm=damp(this.rpm,clamp(Math.max(this.gas?.28:.13,rev)+slip*.105,.12,1),16,dt);
   if(this.drag&&rev>.997)this.rpm=.989+.011*Math.sin(this.t*62);
   let response=clamp(this.v/(this.garage?12:18),0,1);
   let push=bend*this.v*this.v*(this.garage?.231:this.fuji?.205:this.venue.id==='summit'?.285:.34)*(1.28-m.grip*.04);
   let steerPower=(7.8+(m.grip-7)*.33+.015*this.v)*response;
   // Hold a controllable drift through the constant-radius parking turns.
   // Countersteering retains full authority for the exit and the slalom.
   if(this.garage&&bend*this.steer>0)steerPower=mix(steerPower,Math.max(4.2,Math.abs(push)+1.25),slip*.85);
   if(this.rally){
    push=bend*this.v*this.v*(.28-.115*slip);
    steerPower*=.88+.24*slip
   }
   if(this.mode==='hill')push*=1.06-.17*slip;
   if(this.snow)push*=.71;
   let targetX=steerPower*(this.snow?.58+traction*.54:traction)*(this.steer*(1-slip*.28)+this.slide*.25)-push;
   this.vx=damp(this.vx,targetX,this.air?.13:this.snow?traction*3.65:(this.rally?4.6:5.1+.16*m.grip+.11*(m.stability-8))*(1-.6*slip),dt);
   this.x+=this.vx*dt;
   this.yaw=damp(this.yaw,(this.steer*.122+this.slide*(this.snow?.64:.47))*response,8,dt);
   this.roll=damp(this.roll,(this.steer+this.slide*.65)*.044*response*(1+.045*(8-m.stability)),3.25+.25*m.shocks,dt);
   const edge=this.rally?5.22-.41*this.event.tier:this.garage?8.26:this.fuji?4.17:6.37;
   const fork=!this.event.afterHours&&!this.drag&&!this.venue.secret&&this.venue.turnout,nose=this.s+2.2;
   const softRight=fork&&nose>=fork.start-18&&this.s<fork.end;
   if(softRight){
    // Keep the shoulder soft on a slightly early approach. A short touch
    // release is fine, but countersteering immediately cancels the exit.
    this.turnIntent=input>0 ? .38 : input<0?0:Math.max(0,this.turnIntent-dt);
    if(this.x>edge){
     const open=fork.open(nose)||fork.open(this.s);
     if(open&&this.turnIntent>0&&this.x>=fork.threshold&&this.vx>0){
      this.enterSpur();return
     }
     if(!open||!this.turnIntent){
      this.x=edge;this.vx=Math.min(this.vx,0)
     }
    }
   }
   if(this.x < -edge||this.x>edge&&!softRight){
    let dir=Math.sign(this.x);this.x=dir*edge;
    if(this.cd<=0&&this.v>5)this.contact(dir,.85);
    else {this.vx=-dir*1.1;this.v*=1-.7*dt}
   }
   if(this.garage){
    this.gates();
    if(this.mode==='relay'&&this.t>=this.deadline&&this.s+this.v*(this.deadline-this.t+dt)<this.target){
     this.t=this.deadline;this.failed='Out of time';this.won=false;this.done=true;this.cues.push('bump');return
    }
   }
   if((!this.garage||this.solo)&&!this.rally&&!this.trial&&!this.outside&&slip>.32&&this.v>10&&this.cd<0&&sliding){
    this.chain+=dt;this.mult=Math.min(4,1+Math.floor(this.chain/1.25));
    const inTurn=Math.abs(bend)>.0016&&Math.sign(bend)===Math.sign(this.slide);
    this.pending+=dt*slip*this.v*(this.garage?(inTurn?5:3):inTurn?4:1)*this.mult;
    this.tank=clamp(this.tank+dt*slip*.2,0,1);this.cool=.5;
   }else if(this.cool<=0&&this.pending>0)this.bank();
   this.s+=this.v*dt;this.rivals(dt);
   if(this.trial){T.update(this);if(this.done)return}
   if((this.rally||this.mode==='circuit'||this.event.loop)&&this.s>=this.lap*this.route.lap){
    const stamp=this.t-(this.s-this.lap*this.route.lap)/this.v+(this.mode==='circuit'?this.penalty:0);
    this.splits.push(stamp-this.lastSplit);this.lastSplit=stamp;
    if(this.lap<this.event.laps){
     this.message('Lap '+this.lap+' · '+time(this.splits.at(-1)),1.75);
     this.lap++;this.cues.push('beep')
    }
   }
   if(this.s>=this.target){
    this.t-=(this.s-this.target)/this.v;this.s=this.target;this.bank();
    this.place=1+this.ai.filter(a=>a.finished&&a.finished<this.t).length;
    if(this.mode==='circuit')this.value=this.t+this.penalty;
    this.won=this.mode==='circuit'?this.value<=this.event.limit:this.rally?false:this.solo?this.points>=this.event.goal:this.place===1;this.done=true;this.cues.push('finish')
   }
  }
 }
 // Loaners use factory parts and their own closed instance of the course.
 const demoCars=[2,0,7,4,5],demoRoutes=['bay','summit','shore'];
 function testDrive(id,venueId,prefs){
  if(!demoCars.includes(id)||!demoRoutes.includes(venueId))throw RangeError('Unknown test drive');
  const race=new Race(id,'sprint',venueId);
  race.demo=true;race.ai=[];race.place=1;race.x=0;race.peak=0;
  race.venue={...race.venue,turnout:null,site:null,trials:null};
  race.setControls(prefs);
  return race
 }
 return {allSecrets,mastery,films,opening,league,demoCars,demoRoutes,testDrive,Career:C,migrate,rank:U.rank,progress:save=>U.progress(save,venues),medal:U.medal,sites:U.sites,Race,discover,impreza,time,clamp,damp,mix,curve,heading,at,height,models,lineage,editions,events,venues,blank,reward,prerequisite,reachable,unlock}
})();
if(typeof module!=='undefined')module.exports=NS;
