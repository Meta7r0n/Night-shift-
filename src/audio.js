'use strict';
const Sound=(()=>{
 let motorBus,effectsBus,musicBus;
 let surf,ctx,master,voices,wind,skid,blower,motor,compress,pulse,drumTime,step,active=false,bgm=true;
 function node(type,parent){
  const gain=ctx.createGain();gain.gain.value=0;gain.connect(parent);
  const n=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
  if(type==='noise'){n.buffer=wind;n.loop=true}else n.type=type;
  n.connect(gain);n.start();return {n,g:gain.gain}
 }
 function filter(type,freq,q=1,bus=effectsBus){
  const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;f.connect(bus);return f
 }
 function wake(enabled,music,prefs={}){
  active=enabled;bgm=music;
  try{
   if(!ctx&&!enabled)return;
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;
    compress=ctx.createDynamicsCompressor();master.connect(compress);compress.connect(ctx.destination);
    [motorBus,effectsBus,musicBus]=Array.from({length:3},()=>{
     const bus=ctx.createGain();bus.connect(master);return bus
    });
    wind=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);let buf=wind.getChannelData(0);
    for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
    motor=filter('lowpass',350,.7,motorBus);
    voices=['sawtooth','triangle','sawtooth','sine','sine'].map(t=>node(t,motor));
    surf=node('noise',filter('bandpass',660,.62));
    skid=node('noise',filter('bandpass',1850,5));blower=node('noise',filter('lowpass',1250,.35));pulse=node('sine',motorBus)
   }
   if(ctx.state==='suspended'&&enabled)ctx.resume().catch(()=>{});
   const set=(bus,level)=>bus.gain.setTargetAtTime(level,ctx.currentTime,.035);
   set(master,enabled?.56*(prefs.masterVol??100)/100:0);
   set(motorBus,(prefs.motorVol??100)/100);set(effectsBus,(prefs.effectsVol??100)/100);
   set(musicBus,music?(prefs.musicVol??100)/100:0)
  }catch(e){active=false}
 }
 function tone(type,f1,f2,duration,vol,delay=0,bus=effectsBus){
  if(!active||!ctx)return;
  const t=ctx.currentTime+delay,n=type==='noise'?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain();
  if(type==='noise')n.buffer=wind;
  else{n.type=type;n.frequency.setValueAtTime(f1,t);n.frequency.exponentialRampToValueAtTime(f2,t+duration)}
  n.connect(g);g.connect(bus);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  n.start(t);n.stop(t+duration+.02);n.onended=()=>{n.disconnect();g.disconnect()}
 }
 function cue(tag){
  if(!active||!ctx)return;
  switch(tag){
   case 'select':tone('triangle',540,920,.1,.14);break;
   case 'go':tone('square',855,865,.52,.13);break;
   case 'beep':tone('sine',490,490,.26,.32);break;
   case 'shift':tone('noise',0,0,.22,.076);tone('triangle',113,25,.18,.25);break;
   case 'rustle':tone('noise',0,0,.6,.23);break;
   case 'lift':tone('noise',0,0,.26,.07);break;
   case 'land':tone('sine',105,28,.23,.57);tone('noise',0,0,.24,.22);break;
   case 'bump':tone('noise',0,0,.26,.3);tone('sine',110,32,.35,.46);break;
   case 'unlock':case 'finish':[220,329.63,440,659.25].forEach((v,i)=>tone('triangle',v,v,.56,.27,i*.085));break;
  }
 }
 function music(){
  const beat=(...args)=>tone(...args,musicBus);
  let now=ctx.currentTime;if(!Number.isFinite(drumTime)||drumTime<now-.25)drumTime=now;
  while(drumTime<now+.08){
   let s=step%16,m=(step>>4)%4,base=[55,55,65.41,49][m],d=Math.max(.001,drumTime-now);
   if([0,7,10].includes(s))beat('sine',142,37,.21,.47,d);
   if(s===4||s===12){beat('noise',0,0,.16,.105,d);beat('sine',201,135,.105,.18,d)}
   if(s%2===0||s===15)beat('noise',0,0,s%4===2?.079:.036,.044,d);
   if([0,3,6,10,14].includes(s))beat('triangle',base,base*(s===6?2:1),.32,.29,d);
   if([2,9,11].includes(s)){let f=base*(s===9?6:s===2?4:8);beat('sine',f,f,.37,.077,d);beat('sine',f,f,.32,.036,d+.22)}
   step++;drumTime+=60/136/4
  }
 }
 function mix(r){
  if(!ctx||!voices)return;
  const t=ctx.currentTime,live=!!r&&active;
  if(live&&bgm&&r.t>-.05)music();
  let f=live?(r.model.secret?35:r.model.year<1970?29:r.model.year<1985?34:42)+r.rpm*(r.model.secret?134:r.model.family===5?151:173):55;
  if(live&&r.ev)f=155+r.v*8.2;
  let amp=live?(r.gas?.95:.63)*(r.shiftLock>0?.44:1):0;
  voices.forEach(({g,n},i)=>{
   g.setTargetAtTime(amp*(live&&r.ev?[.012,.023,.009,.006,.011]:[.084,.117,.04,.10,.034])[i],t,.055);
   if(live)n.frequency.setTargetAtTime(f*[1,.501,1.011,.333,2.02][i],t,.036)
  });
  // Breaking waves under the countdown, fading into engine and wind noise.
  const beach=live&&r.coast&&(r.s<1560||r.s>=2010);
  surf.g.setTargetAtTime(live&&(r.spur||r.rally||r.snow)&&!r.air?Math.min(.13,r.v*.0035)*(1+.24*Math.cos(r.s*2)):beach?(.083+.046*Math.sin(1.32*r.t))/(1+r.v*.06):0,t,.22);
  blower.g.setTargetAtTime(live?r.v*.00092+(r.boost?.15:0):0,t,.08);
  skid.g.setTargetAtTime(live?Math.abs(r.slide)*.205+(r.brake&&r.v>9?.055:0):0,t,.04);
  if(live){motor.frequency.setTargetAtTime(270+f*(r.gas?5.2:3.3),t,.08);pulse.n.frequency.setTargetAtTime(740+f*3,t,.06)}
  pulse.g.setTargetAtTime(live&&r.gas&&r.v>20?.012*r.rpm:0,t,.07)
 }
 function reset(){step=0;drumTime=ctx?.currentTime||0}
 return {wake,cue,mix,reset}
})();
