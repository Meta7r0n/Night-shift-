'use strict';
(()=>{
 const $=id=>document.getElementById(id),all=sel=>Array.from(document.querySelectorAll(sel));
 const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
 const {models,time}=NS;
 const storeId='nightshift-gtr-v1',num=n=>Math.round(n).toLocaleString('en-US');
 let save=NS.blank(),local=true;
 try{
  const s=JSON.parse(localStorage.getItem(storeId));
  if(s&&Array.isArray(s.owned)&&s.owned.includes(2)&&s.owned.includes(s.active)&&models[s.active])Object.assign(save,s)
 }catch(e){local=false}
 function persist(){try{localStorage.setItem(storeId,JSON.stringify(save))}catch(e){local=false}}
 let toastTimer;
 function toast(str){$('toast').textContent=str;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400)}
 const found=id=>save.owned.includes(id);
 const available=()=>NS.venues.filter(v=>!v.secret||found(v.car));
 const specialCar=m=>m.secret||m.parent!==undefined;
 const specials=()=>[...models.filter(m=>m.secret&&found(m.id)),...NS.editions];
 let selected=save.active,tab='garage',state='home',r=null,popup='';
 let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 function audioIcons(){
  all('.audio').forEach(b=>{b.innerHTML=icon(save.audio?'sound':'mute');b.title=save.audio?'Mute sound':'Enable sound';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',save.audio)})
 }
 const wake=()=>Sound.wake(save.audio,save.music);
 all('.audio').forEach(b=>b.onclick=()=>{save.audio=!save.audio;persist();audioIcons();wake();Sound.cue('select')});
 audioIcons();
 if(!document.fullscreenEnabled&&!document.documentElement.webkitRequestFullscreen)$('full').hidden=true;
 $('full').onclick=async()=>{
  try{
   if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)
  }catch(e){toast('Fullscreen is unavailable in this window')}
 };
 const hero=$('hero'),spin=$('turntable');
 const defaultAngle=-2.385,defaultHeight=1.51;
 let angle=defaultAngle,eye=defaultHeight,drag,lastTap=0,pending=0,lastBase=models[save.active].secret?2:models[save.active].family,lastSpecial=specialCar(models[save.active])?save.active:6;
 function showCar(fast=false){
  cancelAnimationFrame(pending);
  if(state!=='home'||tab!=='garage')return;
  const tall=window.innerWidth/window.innerHeight<1.1;
  const upper=tall?$('ratings').getBoundingClientRect().bottom:document.querySelector('header').getBoundingClientRect().bottom;
  const lower=$('rail').getBoundingClientRect().top;
  spin.style.top=upper+'px';spin.style.height=Math.max(50,lower-upper)+'px';
  Chassis.showroom(hero,models[selected],angle,fast,eye)
 }
 const redraw=(fast=false)=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>showCar(fast))};
 window.addEventListener('resize',()=>redraw());
 if(document.fonts)document.fonts.ready.then(()=>redraw());
 if(window.ResizeObserver){
  const observer=new ResizeObserver(()=>redraw());observer.observe($('rail'));observer.observe($('spec'))
 }
 hero.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  hero.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,eye};
  hero.classList.add('grabbed')
 };
 hero.onpointermove=e=>{
  if(drag&&drag.id===e.pointerId){angle=drag.angle+(e.clientX-drag.x)*5.8/hero.clientWidth;
   eye=NS.clamp(drag.eye+(e.clientY-drag.y)*4.2/hero.clientHeight,.735,3.35);redraw(true)}
 };
 hero.onpointerup=hero.onpointercancel=hero.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(e.type==='pointerup'&&e.pointerType==='touch'&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6){
   const now=performance.now();if(lastTap&&now-lastTap<370){angle=defaultAngle;eye=defaultHeight}lastTap=now
  }
  drag=null;hero.classList.remove('grabbed');redraw()
 };
 hero.ondblclick=()=>{angle=defaultAngle;eye=defaultHeight;redraw()};
 $('orbit').onclick=()=>{angle=(Math.round(angle*4/Math.PI)+1)*Math.PI/4;eye=Math.abs(Math.cos(angle))<.01?.83:defaultHeight;redraw()};
 const cars=()=>specialCar(models[selected])?specials():NS.lineage;
 function step(dir){
  const list=cars(),at=list.indexOf(models[selected]);
  choose(list[(at+dir+list.length)%list.length].id)
 }
 $('earlier').onclick=()=>step(-1);
 $('later').onclick=()=>step(1);
 let swipe=null;
 $('timeline').addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
 $('timeline').addEventListener('touchend',e=>{
  if(swipe===null)return;
  const dx=e.changedTouches[0].clientX-swipe;swipe=null;
  if(Math.abs(dx)>34){e.preventDefault();step(dx<0?1:-1)}
 },{passive:false});
 $('base').onclick=()=>{if(specialCar(models[selected]))choose(lastBase)};
 $('special').onclick=()=>{if(!specialCar(models[selected]))choose(lastSpecial)};
 function garage(){
  const m=models[selected],owned=save.owned.includes(selected),can=NS.reachable(save,selected);
  const special=specialCar(m);
  if(special)lastSpecial=m.id;
  else{
   lastBase=m.id;
   if(models[lastSpecial].parent!==m.id)lastSpecial=NS.editions.find(a=>a.parent===m.id)?.id??lastSpecial
  }
  hero.setAttribute('aria-label',m.year+' '+m.make+' '+m.title+(m.trim===m.nick?'':' '+m.nick)+' in the harbor workshop');
  $('base').setAttribute('aria-pressed',!special);$('special').setAttribute('aria-pressed',special);
  $('timeline').classList.toggle('special',special);
  $('manufacturer').textContent=m.year+'  '+m.make+'  /  '+m.nick;
  $('name').innerHTML=(m.file==='brat'?'Brataroo':m.secret?'Impreza':m.family===5?'Nissan':'Skyline')+' <em>'+m.trim+'</em>';
  $('name').classList.toggle('long',m.trim.length>4);
  const list=cars(),count=special?4:5,index=list.indexOf(m);
  const first=NS.clamp(index-Math.floor(count/2),0,list.length-count);
  $('base').textContent='Lineage · '+NS.lineage.length;
  $('special').textContent='Editions · '+specials().length;
  $('ratings').innerHTML=[['Top speed',m.speed],['Accel.',m.accel],['Handling',m.grip]].map(([k,v])=>
   '<div class="rating">'+k+'<div class="scale" aria-label="'+v+' out of 10"><i style="width:'+10*v+'%"></i></div></div>').join('');
  $('keys').innerHTML=save.owned.length===NS.lineage.length+specials().length?icon('cup')+'Complete':icon('key')+save.keys+(save.keys===1?' key':' keys');
  $('timeline').innerHTML=list.slice(first,first+count).map(a=>{
   const i=a.id;
   let has=save.owned.includes(i),next=save.keys&&NS.reachable(save,i);
   return '<button aria-label="'+a.year+' '+a.nick+(has?', available':', locked')+'" aria-pressed="'+(selected===i)+'" class="era '+(has?'open ':'')+(selected===i?'pick ':'')+(next?'available':'')+'" data-car="'+i+'"><b>'+(special?a.code:a.abbr)+(has?'':icon(next?'key':'lock'))+'</b><span>'+(special?a.abbr+' · ':'')+a.year+'</span></button>'
  }).join('');
  all('[data-car]').forEach(b=>b.onclick=()=>choose(+b.dataset.car));
  const prev=models[NS.prerequisite(selected)];
  const hint=$('requirement');
  hint.textContent=owned?'':!save.keys?'Finish a race to earn a key':'Spend 1 key on the '+m.nick;
  if(!owned&&!can){
   const jump=document.createElement('button');
   jump.textContent='Unlock '+prev.nick+' first ›';
   jump.onclick=()=>choose(prev.id);
   hint.replaceChildren(jump)
  }
  const btn=$('raceBtn');
  btn.innerHTML=owned?icon('flag')+'Race':can&&save.keys?icon('key')+'Unlock':'Drive '+(models[save.active].parent!==undefined?models[save.active].code:models[save.active].abbr);
  btn.onclick=()=>{
   if(owned)home('events');
   else if(can&&NS.unlock(save,selected)){persist();Sound.cue('unlock');toast(m.nick+' unlocked');garage()}
   else home('events')
  }
  showCar()
 }
 function choose(i){
  if(i<0||i>=models.length||models[i].secret&&!found(i))return;
  selected=i;if(save.owned.includes(i)){if(venue.secret&&i!==venue.car){venue=NS.venues.find(v=>v.id===venue.origin);save.venue=venue.id}save.active=i;persist()}
  Sound.cue('select');garage()
 }
 function score(mode,value){return mode==='drift'?num(value)+' pts':time(value)}
 let venue=available().find(v=>v.id===save.venue)||NS.venues.find(v=>v.id==='desert');
 function selectVenue(container,records){
  $('home').dataset.route=venue.id;
  const head=$(container),words=venue.name.split(' '),accent=words.pop();
  head.innerHTML='<div class="routes" role="group" aria-label="Select course">'+
   available().map(v=>'<button data-route="'+v.id+'" aria-pressed="'+(v===venue)+'">'+v.short+'</button>').join('')+
   '</div><div class="district"><div class="eyebrow"><i></i>'+(venue.id==='desert'||venue.id==='trophy'?'Southern California':venue.id==='woods'||venue.secret?'Northern California':'Yokohama')+' &nbsp; / &nbsp; '+(records?'Personal records':venue.area)+'</div><h1>'+words.join(' ')+' <em>'+accent+'</em></h1></div>';
  head.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   venue=NS.venues.find(v=>v.id===b.dataset.route);
   save.venue=venue.id;persist();Sound.cue('select');
   if(records)recordsView();else eventsView();
   head.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  })
 }
 function eventsView(){
  selectVenue('raceCourses',false);
  $('eventGrid').classList.toggle('layouts',venue.id==='pier'||venue.secret);
  const a=venue.secret?models[venue.car]:models[save.active];
  $('change').textContent=venue.secret?venue.short+' controls':'Change car';
  $('change').onclick=venue.secret?settings:$('brand').onclick;
  $('choice').textContent=a.year+'  /  '+(a.secret?'Subaru ':'')+a.nick+(a.nick.includes(a.trim)?'':' '+a.trim);
  $('eventGrid').innerHTML =venue.events.map(e=>{
   let pb=save.records[e.key];return '<button class="event" data-event="'+e.id+'">'+icon(e.icon)+'<div class="raceType">'+e.label+'</div><div class="raceMeta">'+e.meta+'</div><p>'+e.copy+'</p><div class="raceMeta go">'+(pb&&venue.secret?e.target+' · ':'')+(pb?'PB  '+score(e.mode,pb.value):e.target)+'</div></button>'
  }).join('');
  all('[data-event]').forEach(b=>b.onclick=()=>start(b.dataset.event))
 }
 function recordsView(){
  selectVenue('recordCourses',true);
  $('bests').innerHTML =venue.events.map(e=>{
   let a=save.records[e.key],n=save.wins[e.key]||0;
   return '<div class="row"><b>'+e.label+'</b><b><em>'+(a?score(e.mode,a.value):'—')+'</em></b><span class="rank">'+(a?models[a.car].nick:'No runs')+'</span><span class="rank '+(n?'gold':'')+'">'+(venue.secret?(a?.lap?'Lap '+time(a.lap):e.target):n?icon('cup')+' '+n+(n===1?' win':' wins'):e.target)+'</span></div>'
  }).join('');
  $('stats').innerHTML='<span>'+save.finishes+' finishes</span><span>'+save.owned.length+' / '+(NS.lineage.length+specials().length)+' cars</span>'
 }
 function home(next){
  stopLoop();state='home';tab=next;r=null;$('shade').classList.remove('discovery');clear();Sound.mix(null);hideModal();$('road').hidden=true;$('home').hidden=false;
  $('home').dataset.page=tab;
  all('[data-tab]').forEach(b=>{let active=b.dataset.tab===tab;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);$(b.dataset.tab).hidden=!active});
  if(next==='garage'){selected=save.active;garage()}
  else if(next==='events')eventsView();else recordsView()
 }
 $('brand').onclick=()=>home('garage');$('change').onclick=$('brand').onclick;
 $('toRace').onclick=()=>home('events');
 all('[data-tab]').forEach(b=>b.onclick=()=>home(b.dataset.tab));
 function modal(id,title,content,kicker,exit){
  popup=id;$('shade').hidden=false;
  $('sheet').innerHTML=(exit?'<button id="dismiss" class="ic close" aria-label="Close">'+icon('close')+'</button>':'')+
   '<div class="eyebrow"><i></i>'+kicker+'</div><h2 id="dialogtitle">'+title+'</h2>'+content;
  $('sheet').scrollTop=0;
  if(exit)$('dismiss').onclick=exit;
  $('home').inert=$('road').inert=true
 }
 function hideModal(){
  const specs=popup==='specs';
  popup='';$('shade').hidden=true;$('home').inert=$('road').inert=false;
  if(specs){
   $('shade').classList.remove('specView');$('details').setAttribute('aria-expanded','false');
   $('details').focus({preventScroll:true})
  }
 }
 // Front is at the top. Lit wheels show which axles receive torque.
 function axles(awd){
  const pair=(at,lit)=>`<g transform="translate(0 ${at})" fill="${lit?'var(--acid)':'#64717e'}">
   <rect x="6" width="8" height="19" rx="2"/><rect x="50" width="8" height="19" rx="2"/>
   <path d="M14 9.5H50" stroke="${lit?'var(--acid)':'#64717e'}" stroke-width="2.4"/></g>`;
  return `<svg class="axles" viewBox="0 0 64 116" aria-hidden="true">
   <path stroke="#8494a5" fill="#16202a" d="M10 43L10 16Q10 5 21 4H43Q54 5 54 16V43L56 50V75L54 80V105Q53 111 44 111H20Q11 111 10 105V80L8 75V50Z"/>
   <path stroke="#46576a" d="M15 38Q32 33 49 38L46 50H18ZM18 74H46L49 83H15ZM14 50V74M50 50V74"/>
   ${pair(16,awd)}${pair(81,true)}
   <path d="M32 26V90" stroke="var(--acid)" stroke-width="3"/>
   <rect x="23" y="17" width="18" height="18" rx="2" fill="#34421b" stroke="var(--acid)"/>
   <path d="M28 21H36M28 26H36M28 31H36" stroke="var(--acid)"/>
   <circle cx="32" cy="90" r="4" fill="var(--acid)" stroke="none"/>
  </svg>`
 }
 function carDetails(){
  const m=models[selected],awd=m.drive==='AWD';
  const marks=[['Top speed',m.speed],['Acceleration',m.accel],['Handling',m.grip],
   ['Braking',m.braking],['Stability',m.stability],['Shocks',m.shocks],['Off-road',m.offroad]];
  const meters=marks.map(([label,v])=>`<div class="measure"><span>${label}</span><div class="scale"><i style="width:${v*10}%"></i></div><b>${v}</b></div>`).join('');
  const gearing=Array.from({length:m.gears},(_,i)=>`<i>${i+1}</i>`).join('');
  $('shade').classList.add('specView');$('details').setAttribute('aria-expanded','true');
  modal('specs',`${m.title} <em>${m.nick===m.trim?m.abbr:m.nick}</em>`,`
    <p>${m.note}</p>
    <div class="specGrid">
     <section><h3>Powertrain</h3>
      <div class="powertrain">
       ${axles(awd)}
       <div><b>${m.engine==='Prince'?'Naturally aspirated':m.engine}</b><span>${m.layout}</span>
       <b>${m.drive} · ${awd?'All wheels':'Rear wheels'}</b><span>Front engine · ${awd?'4 driven wheels':'2 driven wheels'}</span></div>
      </div>
      <div class="boxLabel">In-game gearbox <b>${m.gears}-speed</b></div>
      <div class="gears" aria-hidden="true">${gearing}</div>
     </section>
     <section><h3>Driving ratings <span>Out of 10</span></h3>${meters}</section>
    </div>
    <div class="specFoot">Stability helps the car straighten out. Shocks soften bumps and landings. Off-road grip reduces speed loss on dirt.</div>`,
    m.year+'  /  '+m.make+'  /  '+m.abbr,hideModal);
  $('dismiss').focus({preventScroll:true})
 }
 $('details').onclick=carDetails;
 const ctrl=(a,b)=>'<div class="control"><span>'+a+'</span><strong>'+b+'</strong></div>';
 function prefs(){
  return [['mph','Speed units',save.mph?'MPH':'KM/H'],['cam','Chase camera',save.cam?'Wide':'Close'],
   ['touch','On-screen controls',touch?'On':'Off'],['auto','Touch auto-gas',save.auto?'On':'Off'],['music','Race music',save.music?'On':'Off']].map(([k,name,val])=>
    '<div class="control"><span>'+name+'</span><button data-opt="'+k+'">'+val+'</button></div>').join('')
 }
 function bindPrefs(){
  all('[data-opt]').forEach(b=>b.onclick=()=>{
   const k=b.dataset.opt;if(k==='touch')touch=!touch;else save[k]=k==='cam'?1-save[k]:!save[k];persist();wake();
   $('prefs').innerHTML=prefs();bindPrefs();if(r)layout()
  })
 }
 function settings(){
  let text=touch?
    '<p>Steer with your left thumb. Hold Drift while turning, then release it to bank points. Auto-gas works in Sprint and Drift. For Drag, hold Gas and tap Shift + in the green.</p>':
    ctrl('Steer','A / D  or  ← / →')+ctrl('Gas and brake','W / S  or  ↑ / ↓')+ctrl('Drift or drag shift','Space')+ctrl('Nitrous in Sprint','Shift')+ctrl('Pause / restart','Esc / R');
  if(models.some(m=>m.secret&&found(m.id)))text='<p><em>Off-road trials</em> · Auto-gas. '+(touch?'Tap + to shift up and − to shift down. Hold Brake to slow. Steer and hold Drift to rotate.':'E shifts up, Q shifts down. Brake with S and drift with Space while steering.')+' The number after a turn is the suggested gear. Brake before downshifting.</p>'+text;
  modal('settings','Controls',text+'<div id="prefs">'+prefs()+'</div><p>Drag sideways to rotate and vertically to change height. Tap the rotate icon for fixed angles. Double-tap the car to reset. Street finishes earn keys. Swipe the car row or tap the arrows to browse. Check the unlock hint above the button for each car.</p><div class="dim">'+(local?'Progress saves in this browser':'Session only · storage unavailable')+'</div>','Nightshift  /  0.12',hideModal);bindPrefs()
 }
 $('help').onclick=settings;
 $('shade').onclick=e=>{if(e.target===$('shade')&&['specs','settings'].includes(popup))hideModal()};
 const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyW:'gas',ArrowUp:'gas',ArrowDown:'brake',KeyS:'brake',ShiftLeft:'boost',ShiftRight:'boost',Space:'slide'};
 const down=new Set(),fingers=new Map(),pressed={};
 function controls(){
  const held=new Set([...down].map(k=>keyMap[k]).concat([...fingers.values()]));
  for(let k of ['gas','brake','left','right','boost','slide'])pressed[k]=held.has(k);
  if(touch&&save.auto&&r&&!r.drag)pressed.gas=true;
  return pressed
 }
 function clear(){down.clear();fingers.clear();all('[data-act]').forEach(b=>b.classList.remove('pressed'))}
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch&&!popup){touch=true;if(r)layout()}},true);
 all('[data-act]').forEach(b=>{
  b.onpointerdown=e=>{
   if(state!=='race'||r.spur)return;
   e.preventDefault();b.setPointerCapture(e.pointerId);const k=b.dataset.act;fingers.set(e.pointerId,k);b.classList.add('pressed');
   if(k==='up'||k==='higher')r.shift();if(k==='lower')r.shift(-1)
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
   fingers.delete(e.pointerId);if(![...fingers.values()].includes(b.dataset.act))b.classList.remove('pressed')
  }
 });
 window.addEventListener('keyup',e=>down.delete(e.code));
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.code;
  if(state==='found'){if(key==='Escape')home('garage');return}
  if(state==='race'&&r.rally&&(key==='KeyE'||key==='KeyQ')){
   e.preventDefault();if(!e.repeat)r.shift(key==='KeyE'?1:-1);return
  }
  if(key==='Escape'||key==='KeyP'){
   if(e.repeat)return;
   if(popup==='settings'||popup==='specs')hideModal();else if(state==='pause')resume();else if(state==='race')pause();else if(tab!=='garage')home('garage');
   return
  }
  if(state!=='home'&&key==='KeyR'&&!e.repeat){start(r.event.id);return}
  if(state==='race'&&key in keyMap){
   e.preventDefault();down.add(key);if(r.drag&&key==='Space'&&!e.repeat)r.shift()
  }else if(state==='home'&&!popup){
   if(tab!=='garage'&&(key==='ArrowRight'||key==='ArrowLeft')){
    e.preventDefault();const list=available(),next=(list.indexOf(venue)+(key==='ArrowRight'?1:list.length-1))%list.length;
    $(tab).querySelectorAll('[data-route]')[next].click();return
   }
   if(tab==='garage'&&(key==='KeyQ'||key==='KeyE')){angle+=key==='KeyE'?.202:-.202;redraw()}
   if(tab==='garage'&&(key==='ArrowRight'||key==='ArrowLeft')){e.preventDefault();step(key==='ArrowRight'?1:-1)}
   if(key==='Enter'&&!e.repeat&&!document.activeElement.matches('button')){if(tab==='garage')$('raceBtn').click();else if(tab==='events')start(venue.events[0].id)}
  }
 });
 document.addEventListener('contextmenu',e=>{if(r)e.preventDefault()});
 window.addEventListener('blur',()=>{clear();if(state==='race')pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(state==='race')pause()}});
 let prevTime=0,raf=0,quality=1,slow=0,watchdog=0;
 // Throttled animation frames in embedded views get a timer fallback.
 function stopLoop(){cancelAnimationFrame(raf);clearTimeout(watchdog)}
 function schedule(){
  raf=requestAnimationFrame(()=>{clearTimeout(watchdog);loop(performance.now())});
  watchdog=setTimeout(()=>{cancelAnimationFrame(raf);loop(performance.now())},34)
 }
 function layout(){
  if(!r)return;
  if(state==='found'){drawLot();return}
  $('road').className=((r.fuji||r.coast||r.woods)?'view daylight ':'view ' )+r.mode+(touch?' touch':'')+(save.auto||r.rally?' auto':'')+(r.spur?' spur':'');
  $('scene').setAttribute('aria-label',r.event.label+' at '+venue.name);
  $('unit').textContent=save.mph?'MPH':'KM/H';
  $('guide').innerHTML=r.rally?'<b>A D</b> Steer　<b>S</b> Brake　<b>Q E</b> − / +　<b>SPACE</b> Drift　<b>ESC</b> Pause':r.drag?'<b>W</b> Gas　<b>SPACE</b> Shift up　<b>ESC</b> Pause':
   '<b>W S</b> Gas / brake　<b>A D</b> Steer　<b>SPACE</b> Drift　'+(r.solo?'':'<b>SHIFT</b> N₂O　')+'<b>ESC</b> Pause';
  City.init($('scene'),quality);City.render(r,save);hud()
 }
 window.addEventListener('resize',layout);
 function start(mode){
  if(venue.secret){
   if(!found(venue.car))return;
   save.active=venue.car;persist()
  }
  wake();Sound.reset();clear();hideModal();$('toast').hidden=true;
  if(document.activeElement?.blur)document.activeElement.blur();
  state='race';r=new NS.Race(save.active,mode,venue.id);quality=1;slow=0;
  $('road').hidden=false;$('home').hidden=true;layout();run()
 }
 function run(){stopLoop();prevTime=performance.now();schedule()}
 function pause(){
  if(state!=='race')return;
  state='pause';clear();stopLoop();Sound.mix(null);
  modal('pause','Paused','<div id="prefs">'+prefs()+'</div><div class="actions"><button class="primary" id="resume">Resume</button><button class="primary alt" id="restart">Restart</button><button class="under" id="leave">Exit to garage</button></div>',venue.name+' / '+r.event.label+' / '+time(Math.max(0,r.t)),resume);
  $('resume').onclick=resume;$('restart').onclick=()=>start(r.event.id);$('leave').onclick=()=>home('garage');bindPrefs()
 }
 function resume(){hideModal();wake();state='race';run()}
 $('pauseBtn').onclick=pause;
 // At the stop, switch to a three-quarter view of the actual parked
 // model. The same mesh and lighting run in the garage and in play.
 function drawLot(){
  const scene=$('scene');City.init(scene,1);
  const c=scene.getContext('2d'),w=scene.width,h=scene.height;
  (r.desert?Desert:Redwoods).lot(c,w,h);
  const f=r.desert?Math.min(w*1.46,h*1.88):Math.min(w*1.58,h*2.38);
  Chassis.draw(c,{x:0,y:1.72,z:7.5,cx:w*.5+(r.desert?f*.082:0),hz:h*.5-f*.1,f,grade:0},models[r.venue.rewardCar],-2.28,0,0,false,false,false,1,true,true)
 }
 function discover(){
  state='found';stopLoop();clear();Sound.mix(null);
  const fresh=NS.discover(save,r);persist();Sound.cue('unlock');
  venue=available().find(v=>v.id===r.venue.trials);$('road').classList.add('spur');
  $('shade').classList.add('discovery');
  modal('found',r.desert?'Subaru Brataroo <em>9500&nbsp;Turbo</em>':'Subaru Impreza <em>22B STI</em>',
   '<div class="actions"><button class="primary" id="trials">'+venue.short+' trials</button><button class="primary alt" id="inspect">Garage</button></div>',
   (r.desert?'Oasis Fuel':'Mill 22')+'  /  '+(fresh?(r.desert?'Truck':'Car')+' + '+venue.events.length+' trials unlocked':'Service park')+(local?'':' · Session only'));
  $('trials').onclick=()=>home('events');$('inspect').onclick=()=>home('garage');
  drawLot()
 }
 function finish(){
  state='done';stopLoop();clear();Sound.mix(null);const result=NS.reward(save,r);persist();
  let eventScore=r.solo?r.points:r.t;
  let head=r.rally?(result.record?'Personal best':'Trial complete'):r.solo?(r.won?'Target cleared':'Drift complete'):['','1st place','2nd place','3rd place','4th place'][r.place];
  let stats=ctrl(r.solo?'Drift score':'Finish time',score(r.mode,eventScore))+ctrl('Personal best',score(r.mode,save.records[r.event.key].value)+(result.record?'  •  New':''));
  if(r.rally){
   const best=Math.min(...r.splits);
   r.splits.forEach((v,i)=>stats+=ctrl('Lap '+(i+1)+(v===best?' · Fastest':''),time(v)));
   stats+=ctrl('Best lap ever',time(save.records[r.event.key].lap))
  }
  if(r.drag)stats+=ctrl('Perfect shifts',r.perfect+' / '+(r.gear-1));
  if(r.venue.id==='desert'&&!r.drag&&!found(venue.rewardCar))stats+='<p>Trail clue · Follow the amber fuel arrows off the right shoulder at Coyote Wash.</p>';
  if(r.venue.id==='woods'&&!r.drag&&!found(venue.rewardCar))stats+='<p>Trail clue · Where the rail ends at Old Mill, blue markers lead off the road.</p>';
  if(r.solo)stats+=ctrl('Target',num(r.event.goal)+' pts');
  if(r.garage)stats+=ctrl('Clean gates',r.clean+' / '+r.event.gates.length)+ctrl('Cone or boundary penalties',r.hits);
  if(r.event.apex)stats+=ctrl('Blue gates drifted',r.bonuses+' / '+r.event.gates.filter(g=>g.bonus).length);
  if(result.key){
   const picks=models.filter(m=>NS.reachable(save,m.id)).map(m=>m.nick);
   const options=picks.length===3?picks.slice(0,2).join(', ')+', or '+picks[2]:picks.join(' or ');
   stats+='<p><em>'+icon('key')+'  Key earned.</em> '+(picks.length>3?picks.length+' cars are ready to unlock in the garage.':'Unlock the '+options+' in the garage.')+'</p>'
  }else if(save.keys&&!r.rally)stats+='<p><em>'+save.keys+' '+(save.keys===1?'key':'keys')+' ready.</em> Visit the garage to unlock a car.</p>';
  if(!local)stats+='<p>Progress is available for this session only.</p>';
  modal('results',head,stats+'<div class="actions"><button id="back" class="primary">Garage</button><button class="primary alt" id="again">Race again</button><button class="under" id="switch">Change event</button></div>',venue.name+' / '+r.event.label+' / '+r.model.nick);
  $('back').onclick=()=>home('garage');$('again').onclick=()=>start(r.event.id);$('switch').onclick=()=>home('events')
 }
 const show=(id,value)=>{const el=$(id);if(el.textContent!==String(value))el.textContent=value};
 let prior='';
 function hud(){
  let pos=r.rally?'Lap '+r.lap+' <small>/ '+r.event.laps+'</small>':r.solo?num(r.points)+' <small>/ '+num(r.event.goal)+'</small>':r.place+' <small>/ '+(r.ai.length+1)+'</small>';
  if(pos!==prior){$('position').innerHTML=pos;prior=pos}
  show('timer',time(Math.max(r.t,0)));const segment=r.garage?(r.route.ramp(r.s)?'Ramp to P'+(r.route.level(r.s)-1):r.s<320?'Rooftop':'Deck P'+r.route.level(r.s)):r.event.label;
  const pass=venue.id==='summit'&&!r.drag;
  const altitude=Math.round(r.route.height(r.s)*(save.mph?3.28084:1));
  const pin=r.route.hairpins?.findIndex(([a,b])=>r.s>=a-90&&r.s<=b);
  const lookout=pin>=0?'Hairpin '+(pin+1)+' / 6':segment;
  show('pace',r.rally&&r.t>=0?r.pace():'');
  show('gateStatus',r.rally?time(Math.max(0,r.t-r.lastSplit))+' LAP':r.desert?(r.spur?'Oasis Fuel':r.drag?'Salt Flats':venue.district(r.s)):r.woods?(r.spur?'Mill 22':r.drag?'Logging straight':venue.district(r.s)):r.coast?venue.district(r.s):r.fuji?num(altitude)+(save.mph?' ft':' m')+' ALT':r.event.apex?r.bonuses+' blue  /  '+r.hits+' hits':r.garage?r.clean+' / '+r.event.gates.length+' clean':pass?Math.round((r.route.height(r.s)-r.route.height(r.target))*(save.mph?3.28084:1))+(save.mph?' ft':' m')+' drop left':'');
  show('progressText',lookout+'  /  '+Math.floor(r.s/r.target*100)+'%');
  $('travel').style.width=(r.s/r.target*100)+'%';
  show('speed',Math.round(r.v*(save.mph?2.236936:3.6)));show('gear',r.gear);
  const green=r.rpm>=.82&&r.rpm<=.96,shift=(r.drag||r.rally)&&r.gear<r.model.gears&&r.t>=0;
  $('rpm').style.background=green?'var(--acid)':r.rpm>.96?'#ff5157':'#f5faff';
  $('rpm').style.width=r.rpm*100+'%';$('nitro').style.width=r.tank*100+'%';
  show('shiftCue',r.lowGear?(touch?'SHIFT −':'Q  −'):shift&&r.rpm>=.82?(r.rally&&!touch?'E  +':'SHIFT +'):r.boost?'NITROUS':'');
  let text='',hint='';
  if(r.t<0){
   text=Math.min(3,Math.ceil(-r.t));
   hint=r.drag?(touch?'Hold Gas  /  Tap Shift + in green':'Hold W  /  Space to shift in green'):touch?(save.auto?'Auto-gas  /  Steer with your left thumb':'Hold Gas  /  Steer with your left thumb'):(r.solo?'W  Gas  /  Steer + Space to drift':'Hold W for gas  /  A D to steer')
  }else if(r.t<.74)text='GO!';
  else if(r.v<1&&!r.gas)hint=touch?'Hold Gas':'Hold W or ↑ to accelerate';
  else if(shift&&r.rpm>=.82){text='Shift +';hint=touch?'Tap Shift +':'Press Space'}
  else if(r.pending>5){text='+'+num(r.pending);hint='Drift   ×'+r.mult+'   /   Release to bank'}
  else if(r.noteUntil>r.t)hint=r.note;
  else if(r.solo&&r.s>(r.garage?35:315)&&r.s<(r.garage?100:570)&&!r.points)hint=touch?'Steer + Drift':'Steer + Space';
  if(r.garage&&r.t<0)hint=(touch?(save.auto?'Auto-gas':'Hold Gas'):'Hold W')+'  /  Drift between cones';
  if(r.event.apex&&r.t<0)hint='Drift through blue gates  /  +100 pts';
  if(r.garage&&r.outside&&r.t>1)hint='Steer '+r.recover+' to rejoin';
  if(r.rally){
   if(touch){
    $('pedals').classList.toggle('upNow',shift&&r.rpm>=.82);
    $('pedals').classList.toggle('downNow',r.lowGear)
   }
   if(r.t<0)hint=touch?'Auto-gas · Tap − / + to shift · Steer + Drift':'Auto-gas · Q / E to shift · Space to drift';
   else if(r.t>=.74){text='';hint=r.noteUntil>r.t?r.note:''}
  }
  if(r.spur){text='';hint=''}
  show('big',text);show('hint',hint)
 }
 function loop(now){
  if(state!=='race')return;
  let elapsed=Math.max(0,(now-prevTime)/1000);prevTime=now;
  if(elapsed>.055)slow++;else slow=Math.max(0,slow-1);
  if(slow>17&&quality>.65){quality*=.8;City.init($('scene'),quality);slow=0}
  let dt=Math.min(elapsed,.14),k=controls();
  for(let t=0;t<dt;t+=1/120)r.tick(Math.min(1/120,dt-t),k);
  for(let tag of r.cues)Sound.cue(tag);r.cues.length=0;Sound.mix(r);
  if(r.parked){discover();return}
  if(r.spur&&!$('road').classList.contains('spur')){clear();$('road').classList.add('spur')}
  City.render(r,save,dt);if(!r.spur)hud();
  if(r.done){finish();return}
  schedule()
 }
 home('garage');if(!local)toast('Browser storage unavailable. Session only.')
})();
