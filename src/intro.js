'use strict';
// Film a clean view from each route without starting a career event.
function createIntro(button,canvas,studio,done){
 const mark=button.querySelector('.studioMark'),g=canvas.getContext('2d');
 // Cast by model file, independently of the active driver and unlocked garage.
 const skyline=file=>NS.models.find(m=>m.file===file&&!m.secret&&m.make==='Nissan');
 const letters=[];
 if(mark.lastChild?.nodeType===3){
  const word=document.createElement('span');
  word.setAttribute('aria-hidden','true');
  for(const char of mark.lastChild.data){
   const letter=document.createElement('span');
   letter.textContent=char===' '?'\u00a0':char;
   letter.style.display='inline-block';word.append(letter);letters.push(letter)
  }
  mark.lastChild.replaceWith(word)
 }
 const cuts=[[
  ['bay',0,'kpgc10','kpgc110'],
  ['mid',0,'kpgc110','dr30'],
  ['pier',1,'dr30'],
  ['summit',0,'r31'],
  ['fuji',0],
  ['shore',0,'r32','r33'],
  ['woods',1,'r33'],
  ['desert',0,'r34','r33'],
  ['denver',1,'ztune']
 ],[
  ['mid',1,'r34','r32'],['bay',1,'r33'],['pier',0,'r32'],
  ['summit',1,'400r'],['mid',0,'r31','dr30'],['bay',0,'r34','r33'],
  ['pier',1,'ztune'],['summit',0,'r32'],['desert',1,'r34','r31']
 ],[
  ['denver',0,'r32'],['fuji',1,'r31'],['shore',1,'r33'],
  ['woods',1,'dr30'],['summit',1,'kpgc110'],['denver',1,'400r'],
  ['mid',1,'r34'],['fuji',0,'ztune'],['pier',1,'kpgc10']
 ]];
 let script=cuts[0],star;
 const venues=NS.venues.filter(v=>!v.secret);
 const coupe=skyline('r34');
 const reveal=2,opening=reveal+4.05,shot=2.05,dissolve=.57,garage=opening+shot*script.length;
 const fade=garage+dissolve+3,end=fade+.85;
 const smooth=x=>{x=NS.clamp(x,0,1);return x*x*(3-2*x)};
 let frame,elapsed,last,w,h,still,index,current,prior,poses,shade,lastPaint;
 document.addEventListener('visibilitychange',()=>{last=0});
 // Layer soft lobes into one cached cloud instead of shading each wisp at run time.
 const cloud=Chassis.canvas(144,144),fog=cloud.getContext('2d');
 for(let i=0;i<28;i++){
  const a=i*2.4,d=34*Math.sqrt(i/28),x=72+d*Math.cos(a),y=72+d*Math.sin(a);
  const r=26+9*Math.cos(i*7),fill=fog.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,i%3?'#bac9deb0':'#eef7ffb0');fill.addColorStop(1,'#b6c7e200');
  fog.fillStyle=fill;fog.fillRect(x-r,y-r,r*2,r*2)
 }
 function stop(){
  cancelAnimationFrame(frame);frame=null;poses=[];prior=current=null;
  button.style.opacity='';mark.style.cssText='';canvas.width=canvas.height=1
 }
 function scene(i){
  if(i===script.length)return {image:studio};
  const [location,angle,file,rival]=script[i],v=venues.find(v=>v.id===location);
  // Two replaceable leads in every cut. Keep the tuned build on the player mesh.
  const featured=star&&(i===0||i===8);
  const hero=featured?star:file&&skyline(file);
  const opponent=rival&&skyline(hero.file===rival?file:rival);
  const r=new NS.Race((hero||coupe).id,v.events[0].id,v.id);
  if(hero)r.model=hero;
  r.ai=[];
  const image=Chassis.canvas(w,h);
  City.init(image,1/Math.min(devicePixelRatio||1,2),{width:w,height:h});
  const at=u=>Flyover.shot(r,(angle+u*.999)*Flyover.duration(r)/3).camera;
  const length=at(1).s-at(0).s;
  const direction=Math.sign(r.route.curve(at(.55).s));
  let lastAge;
  function render(age){
   if(still&&lastAge!==undefined)return;
   const u=still?.54:Math.min(1,age/shot),p=smooth(u);
   const dt=lastAge===undefined?0:Math.min(.08,age-lastAge);
   lastAge=age;
   const fly=at(u);
   r.t=age;r.s=fly.s;r.v=length/shot;
   if(hero){
    // Track the slide through the apex, then catch the countersteer on exit.
    const slide=direction*smooth((u-.04)/.37)*(1-smooth((u-.65)/.35));
    const drift=opponent?location==='desert'?slide*.84:0:slide;
    r.slide=drift;r.yaw=drift*(r.snow?.68:.55);r.roll=-drift*.036;
    r.x=direction*(.8-1.5*p);
    if(opponent){
     const other={id:opponent.id,s:r.s,x:1.52,yaw:0};
     r.ai=[other];
     switch(location){
      case 'bay': // Dive from the bridge cables to the bumpers.
       r.x=-1.45+.72*p;other.s+=13-14*p;
       Object.assign(fly,{back:11.3-10*p,up:4.28-5*p,side:-1.15+1.6*p,drop:.105-.08*p});break;
      case 'mid': // A rival cuts into frame from behind on the left.
       r.x=1.2;other.x=-1.45;other.s+=-8+25*u;
       Object.assign(fly,{back:2.7,up:-1.52,side:-2.6+2*p,drop:.012});break;
      case 'shore': // Rise above the parallel pair and pull out to the ocean.
       r.x=-1.42;other.x=1.42;other.s+=2.5*Math.cos(u*Math.PI);
       Object.assign(fly,{back:3+13*p,up:-.4+10*p,side:2.3-5*p,drop:.04+.16*p});break;
      case 'desert': // Follow a staggered tandem drift under the moon.
       r.x-=.48;other.s+=8.8-2.4*p;other.x=direction*(.55-2*p)+.46;
       other.yaw=direction*.44*Math.sin(Math.PI*(.18+.82*u));other.brake=u<.7;
       Object.assign(fly,{back:2.5-1.8*p,up:-1.15+.75*p,side:1.65-3.25*p,drop:.04});break
     }
    }else{
     const pull=script===cuts[2]&&i%2?1-p:p;
     fly.back=(r.garage?.7:1.3)+pull*3.2;
     fly.up=r.garage?-.48:.6-1.12*pull;
     fly.side=direction*(1.2-2.5*pull);
     fly.drop=.04
    }
   }
   City.render(r,{cam:1,still:true,fly,opening:true,sceneryOnly:!hero},dt)
  }
  return {image,hero,render,venue:v,featured}
 }
 function cover(img,zoom,focus=.5){
  const sw=img.naturalWidth||img.width,sh=img.naturalHeight||img.height;
  if(!sw||!sh)return;
  const k=Math.max(w/sw,h/sh)*zoom;
  g.drawImage(img,(w-sw*k)*focus,(h-sh*k)*.52,sw*k,sh*k)
 }
 function preparePose(){
  const p=poses.length/15,el=Chassis.canvas(1,1);
  Chassis.showroom(el,coupe,1.98-.77*smooth(p),true,1.08,{width:700,height:298,spin:29*p});
  poses.push(el)
 }
 function drift(t){
  const size=Math.min(w*.89,h*1.23),road=h*.5+size*.148;
  const xAt=p=>-size*.57+(w+1.14*size)*(.86*p+.14*p*p);
  const p=(t-reveal-2.52)/1.48,x=xAt(p);
  mark.style.opacity=smooth(t/.48)*(1-smooth((p-.32)/.32));
  if(p<0){
   // The slash emblem powers on first. Each glyph settles on the film clock.
   for(const [i,letter] of letters.entries()){
    const u=smooth((t-.34-i*.125)/.32);
    letter.style.opacity=u;
    letter.style.transform='translateY('+((1-u)*.42)+'em)';
    letter.style.color=u===1?'':'#dcff38'
   }
   return
  }
  const trail=x-size*.29;
  mark.style.clipPath='inset(0 0 0 '+(100*smooth((p-.3)/.4))+'%)';
  Chassis.halo(g,x,road,size*.82,size*.13,'51,112,209',.52);
  Chassis.halo(g,trail,road-size*.077,size*.54,size*.019,'255,43,22',.89);
  // Emit from the rear contact patch. Older clouds spread and rise.
  for(let i=0;i<66;i++){
   const born=i/64,age=p-born;
   if(age<0||age>1.28)continue;
   const a=i*2.39996,r=size*(.046+age*(.41+.16*Math.sin(7*a)));
   const dx=xAt(born)-size*.29-age*size*.23+Math.cos(a)*r*.46;
   const dy=road-size*.024-r*(.63+.56*Math.sin(a));
   g.globalAlpha=.56*(1-age/1.28);
   g.drawImage(cloud,dx-r*1.35,dy-r,r*2.7,2*r);
   g.globalAlpha=1
  }
  if(p<=1&&poses.length){
   const car=poses[Math.round(p*(poses.length-1))];
   g.drawImage(car,x-size/2,h*.5-size*.218,size,size*298/700)
  }
 }
 function paint(t){
  g.clearRect(0,0,w,h);
  if(t<opening+dissolve)drift(t);
  if(t<opening)return;
  const i=Math.min(script.length,Math.floor((t-opening)/shot)),age=t-opening-i*shot;
  const blend=smooth(age/dissolve),final=i===script.length;
  if(i!==index){prior=current;current=scene(i);index=i}
  current.render?.(age);
  function view(shotView,n,seconds){
   const dock=n===script.length,progress=still?0:smooth(seconds/(dock?4.42:shot+dissolve));
   const push=still?0:.055*smooth((seconds-shot)/dissolve);
   cover(shotView.image,dock?1.075-.075*progress:1+push,dock?.74:.5)
  }
  if(prior&&blend<1)view(prior,i-1,age+shot);else prior=null;
  g.globalAlpha=blend;view(current,i,age);g.globalAlpha=1;
  g.fillStyle=shade;g.fillRect(0,0,w,h);
  const unit=Math.min(w/780,h/530)*(w>h?.88:1),left=w*.067,y=h*(w>h?.905:.812);
  g.save();g.globalAlpha=smooth((age-.16)/.4)*(1-smooth((age-(final?3:1.72))/.33));
  g.translate(left,y);g.transform(1,0,-.12,1,0,0);
  g.fillStyle='#deff39';g.fillRect(0,-76*unit,53*unit,6*unit);
  g.font='700 '+(18*unit)+'px Text, sans-serif';
  const caption=current.featured?'PLAYER 01    /    '+current.hero.nick.toUpperCase():current.hero?current.hero.year+'    /    '+current.hero.nick.toUpperCase():'FUJI    /    JAPAN';
  g.fillText(final?'NIGHTSHIFT   /   HOME':caption,70*unit,-66*unit,w*.72);
  g.fillStyle='#fff';g.font='700 '+(59*unit)+'px Drive, sans-serif';
  g.fillText(final?'THE GARAGE':current.venue.name.toUpperCase(),0,0,w*.83);g.restore();
  if(t>=fade)button.style.opacity=1-smooth((t-fade)/.85)
 }
 function tick(now){
  if(document.hidden){last=0;frame=requestAnimationFrame(tick);return}
  if(last)elapsed+=Math.min(.5,(now-last)/1000);
  last=now;
  if(elapsed>=end){done();return}
  if(elapsed>opening+dissolve&&now-lastPaint<30){frame=requestAnimationFrame(tick);return}
  lastPaint=now;
  const d=Math.min(devicePixelRatio||1,2,Math.sqrt(670000/(button.clientWidth*button.clientHeight)));
  const width=Math.round(button.clientWidth*d),height=Math.round(button.clientHeight*d);
  if(width!==w||height!==h){
   w=canvas.width=width;h=canvas.height=height;index=-1;prior=current=null;
  shade=g.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#030a184d');shade.addColorStop(.52,'#05091200');shade.addColorStop(1,'#010612d9');
  }
  try{
   if((elapsed<reveal+2.5||!poses.length)&&poses.length<16)preparePose();
   paint(elapsed)
  }catch(error){console.warn('Intro unavailable',error);done();return}
  frame=requestAnimationFrame(tick)
 }
 function play(reduced,options={}){
  script=cuts[options.film]||cuts[0];star=options.star;
  stop();still=reduced;lastPaint=last=elapsed=w=h=0;mark.style.opacity=0;
  frame=requestAnimationFrame(tick)
 }
 return {play,stop}
}
