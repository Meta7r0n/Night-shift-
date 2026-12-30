'use strict';
(()=>{
 const $=id=>document.getElementById(id),all=sel=>Array.from(document.querySelectorAll(sel));
 const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
 const {models,time}=NS;
 const num=n=>Math.round(n).toLocaleString('en-US');
 const book=DriverSaves.open(),save={};
 let local=book.local;
 // The launcher, options and garage share one stable reference. Never let a
 // newly loaded driver inherit optional fields from a previous one.
 function readDriver(){
  for(const key of Object.keys(save))delete save[key];
  Object.assign(save,JSON.parse(JSON.stringify(book.current.save)));
  local=book.local;
  $('driverName').textContent=book.current.name
 }
 readDriver();
 function persist(manual=false){
  book.save(save,manual);
  if(local&&!book.local)toast(book.notice);
  local=book.local
 }
 let closeBay;
 const built=id=>Career.model(save,models[id]);
 function refreshAwards(){
  const {cleared}=NS.progress(save);
  for(const site of NS.sites)models[site.car].gold=save.liveries.includes(site.car)?site.marker:'';
  return cleared
 }
 refreshAwards();
 let toastTimer;
 function toast(str){$('toast').textContent=str;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400)}
 const found=id=>save.owned.includes(id);
 const available=()=>NS.venues.filter(v=>!v.secret||found(v.car));
 const specialCar=m=>m.secret||m.parent!==undefined;
 const fleet=()=>models.filter(m=>m.secret&&found(m.id));
 const specials=()=>NS.editions;
 const medals=['Unranked','Bronze','Silver','Gold'];
 const rank=e=>NS.rank(save,e);
 let lastUnderground=models[save.active].secret?save.active:null;
 let selected=save.active,tab='garage',state='launch',r=null,popup='';
 const useTouch=()=>save.input==='touch'||save.input!=='keyboard'&&(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0);
 let touch=useTouch();
 const motion=()=>$('app').classList.toggle('quiet',save.still??matchMedia('(prefers-reduced-motion: reduce)').matches);
 motion();
 function audioIcons(){
  all('.audio').forEach(b=>{b.innerHTML=icon(save.audio?'sound':'mute');b.title=save.audio?'Mute sound':'Enable sound';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',save.audio)})
 }
 const wake=()=>Sound.wake(save.audio,save.music,save);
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
 let angle=defaultAngle,eye=defaultHeight,drag,lastTap=0,pending=0,lastBase=models[save.active].secret?2:models[save.active].family,lastSpecial=models[save.active].parent!==undefined?save.active:6;
 function showCar(fast=false){
  cancelAnimationFrame(pending);
  if(state!=='home'||tab!=='garage')return;
  const tall=window.innerWidth/window.innerHeight<1.1;
  const upper=tall?$('ratings').getBoundingClientRect().bottom:document.querySelector('header').getBoundingClientRect().bottom;
  const lower=$('rail').getBoundingClientRect().top;
  spin.style.top=upper+'px';spin.style.height=Math.max(50,lower-upper)+'px';
  if(models[selected].secret)workshop();
  Chassis.showroom(hero,built(selected),angle,fast,eye)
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
 const cars=()=>models[selected].secret?fleet():specialCar(models[selected])?specials():NS.lineage;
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
 $('special').onclick=()=>{if(models[selected].parent===undefined)choose(lastSpecial)};
 $('underground').onclick=()=>choose(lastUnderground??fleet()[0].id);
 function workshop(){
  const el=$('workshop'),c=el.getContext('2d');
  el.width=1440;el.height=860;
  const grad=c.createLinearGradient(0,0,0,860);
  for(const [p,col] of [[0,'#060a10'],[.54,'#2a363e'],[.55,'#10171c'],[.73,'#414b50'],[1,'#070c10']])grad.addColorStop(p,col);
  c.fillStyle=grad;c.fillRect(0,0,1440,860);
  for(let i=0;i<20;i++){
   c.fillStyle='#141e26';c.fillRect(i*86,0,3,476);
   c.fillStyle='#182027';c.fillRect(0,i*88,1440,2);
   c.fillStyle='#152027';c.fillRect(0,480+i*i*2,1440,2)
  }
  for(const x of [70,430,1180,1370]){
   c.fillStyle='#10191e';c.fillRect(x-16,0,44,480);
   c.fillStyle='#caffe9';c.fillRect(x,156,6,232);Chassis.halo(c,x,278,90,370,'69,243,222',.42);
   Chassis.halo(c,x,578,87,175,'73,241,220',.17)
  }
  for(let i=0;i<6;i++){c.fillStyle=i===2?'#975430':'#111923';c.fillRect(0,90+i*8,1440,6)}
  for(let i=0;i<9;i++){c.fillStyle=found(NS.sites[i].car)?'#a3ffcd':'#435459';c.fillRect(727+i*39,229,31,5)}
  c.fillStyle='#7fa197';c.font='italic 70px Drive';c.fillText('UNDERGROUND',720,213);
  c.fillStyle='#101617';for(let i=0;i<4;i++)c.fillRect(1220,441-i*24,98,21)
 }
 function garage(){
  const m=built(selected),owned=save.owned.includes(selected),can=NS.reachable(save,selected);
  const special=specialCar(m);
  $('home').classList.toggle('work',m.secret);
  $('underground').hidden=!fleet().length;
  $('underground').setAttribute('aria-pressed',m.secret);
  if(m.secret)lastUnderground=m.id;
  else if(special)lastSpecial=m.id;
  else{
   lastBase=m.id;
   if(models[lastSpecial].parent!==m.id)lastSpecial=NS.editions.find(a=>a.parent===m.id)?.id??lastSpecial
  }
  hero.setAttribute('aria-label',m.year+' '+m.make+' '+m.title+(m.trim===m.nick?'':' '+m.nick)+' in the harbor workshop');
  $('base').setAttribute('aria-pressed',!special);$('special').setAttribute('aria-pressed',special&&!m.secret);
  $('timeline').classList.toggle('special',special);
  $('manufacturer').textContent=m.year+'  '+m.make+'  /  '+m.nick;
  $('name').innerHTML=(m.file==='brat'?'Brataroo':m.id===23?'Impreza':m.secret?'Subaru':m.family===5?'Nissan':'Skyline')+' <em>'+m.trim+'</em>';
  $('name').classList.toggle('long',m.trim.length>4);
  $('name').classList.toggle('wide',m.trim.length>8);
  const list=cars(),count=special?4:5,index=list.indexOf(models[selected]);
  const first=NS.clamp(index-Math.floor(count/2),0,Math.max(0,list.length-count));
  $('base').textContent='Lineage · '+NS.lineage.length;
  $('special').textContent='Editions · '+specials().length;
  $('ratings').innerHTML=[['Top speed',m.speed],['Accel.',m.accel],['Handling',m.grip]].map(([k,v])=>
   '<div class="rating">'+k+'<div class="scale" aria-label="'+v+' on stock scale"><i style="width:'+Math.min(100,10*v)+'%"></i></div></div>').join('');
  $('keys').innerHTML=m.secret?fleet().length+' / 19':save.owned.filter(i=>!models[i].secret).length===NS.lineage.length+specials().length?icon('cup')+'Complete':icon('key')+save.keys+(save.keys===1?' key':' keys');
  $('timeline').innerHTML=list.slice(first,first+count).map(a=>{
   const i=a.id;
   let has=save.owned.includes(i),next=save.keys&&NS.reachable(save,i);
   return '<button aria-label="'+a.year+' '+a.nick+(has?', available':', locked')+'" aria-pressed="'+(selected===i)+'" class="era '+(has?'open ':'')+(selected===i?'pick ':'')+(next?'available':'')+'" data-car="'+i+'"><b>'+(special?a.code:a.abbr)+(has?'':icon(next?'key':'lock'))+'</b><span>'+(special?a.abbr+' · ':'')+a.year+'</span></button>'
  }).join('');
  all('[data-car]').forEach(b=>b.onclick=()=>choose(+b.dataset.car));
  const prev=models[NS.prerequisite(selected)];
  const hint=$('requirement');
  hint.textContent=m.gold?'Gold livery · '+m.gold:owned?'':!save.keys?'Finish a race to earn a key':'Spend 1 key on the '+m.nick;
  if(!owned&&!can){
   const jump=document.createElement('button');
   jump.textContent='Unlock '+prev.nick+' first ›';
   jump.onclick=()=>choose(prev.id);
   hint.replaceChildren(jump)
  }
  const customize=$('customize');
  customize.hidden=!owned||special;
  customize.innerHTML='Customize<small>'+num(save.credits)+' CR</small>';
  customize.onclick=()=>{
   $('shade').classList.add('bayView');
   modal('build','Workshop <em>'+m.abbr+'</em>',TuningBay.markup,'Lineage / '+m.year+'　'+m.nick,hideModal);
   closeBay=TuningBay.open(save,models[selected],()=>{
    persist();Sound.cue('unlock');
    if(!local)toast('Session only · Save storage unavailable')
   });
   $('dismiss').focus({preventScroll:true})
  };
  const btn=$('raceBtn');
  btn.innerHTML=owned?icon('flag')+'Race':can&&save.keys?icon('key')+'Unlock':'Drive '+(models[save.active].parent!==undefined?models[save.active].code:models[save.active].abbr);
  btn.onclick=()=>{
   if(owned)home('events');
   else if(can&&NS.unlock(save,selected)){
    persist();Sound.cue('unlock');
    const film=NS.films.find(f=>f.need===opening().cars.length);
    toast(m.nick+' unlocked'+(film?' · New intro · '+film.title:''));garage()
   }
   else home('events')
  }
  showCar()
 }
 function choose(i){
  if(i<0||i>=models.length||models[i].secret&&!found(i))return;
  selected=i;if(save.owned.includes(i)){if(venue.secret&&i!==venue.car){venue=NS.venues.find(v=>v.id===venue.origin);save.venue=venue.id}save.active=i;persist()}
  Sound.cue('select');garage()
 }
 function score(mode,value){
  return mode==='stop'?value.toFixed(2)+' m':mode==='tide'?'+'+value.toFixed(2)+' s':mode==='frost'?value+' gates':mode==='pursuit'||mode==='drift'?num(value)+' pts':time(value)
 }
 function targets(e){
  const n=rank(e),next=n===3?3:n+1;
  return (n?medals[n]+'  ·  ':'')+(n===3?(save.records[e.key]?'PB '+score(e.mode,save.records[e.key].value):'Legacy medal'):e.medals[next-1]===Infinity?'Finish':medals[next]+' '+score(e.mode,e.medals[next-1]))
 }
 let venue=available().find(v=>v.id===save.venue)||NS.venues.find(v=>v.id==='bay');
 function selectVenue(container,records){
  $('home').dataset.route=venue.secret&&venue.id!=='trophy'&&venue.id!=='rally'?venue.origin:venue.id;
  if($('home').dataset.route==='denver'){
   const el=$('snowView');
   if(el.width!==1280){el.width=1280;el.height=720;Alpine.lot(el.getContext('2d'),1280,720)}
  }
  const head=$(container),words=venue.name.split(' '),accent=words.pop();
  const mapId=venue.origin||venue.id;
  const area=mapId==='denver'?'Colorado':mapId==='desert'?'Southern California':mapId==='woods'?'Northern California':'Yokohama';
  head.innerHTML='<div class="navline"><button id="walk'+container+'" class="under">World map · '+Career.stage(save)+'/10</button><button class="under" id="hunt'+container+'">Secrets · '+NS.sites.filter(s=>found(s.car)).length+'/9</button></div><div class="routes" role="group" aria-label="Select course">'+
   available().map(v=>'<button data-route="'+v.id+'" aria-pressed="'+(v===venue)+'">'+v.short+'</button>').join('')+
   '</div><div class="district"><div class="eyebrow"><i></i>'+area+' &nbsp; / &nbsp; '+(records?'Personal records':venue.area)+'</div><h1>'+words.join(' ')+' <em>'+accent+'</em></h1></div>';
  head.querySelector('#hunt'+container).onclick=directory;
  head.querySelector('#walk'+container).onclick=season;
  head.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{
   venue=NS.venues.find(v=>v.id===b.dataset.route);
   save.venue=venue.id;persist();Sound.cue('select');
   if(records)recordsView();else eventsView();
   head.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  })
 }
 function directory(){
  const rows=NS.sites.map(s=>{
   const base=NS.venues.find(v=>v.id===s.origin),trial=NS.venues.find(v=>v.id===s.id);
   return '<button class="mission" data-go="'+(found(s.car)?s.id:s.origin)+'"><b>'+base.short+'</b><span>'+(found(s.car)?s.name+' · '+trial.events.filter(rank).length+'/4 medals':'Right · '+s.marker+' · '+s.start+' m')+'</span></button>'
  });
  modal('list','Underground',rows.join('')+'<p>Steer off at the matching sign in a street event. Skip Drag and use Drift Series at Pier 9. Drive to the car in the marked circle. Four silvers earn a second car. Four golds add a livery. Bronze in every series opens Project E-RA.</p>',refreshAwards()+' / 9 series cleared',hideModal);bindList()
 }
 function bindList(){
  all('[data-go]').forEach(b=>b.onclick=()=>{
   if(b.dataset.go==='pier')pierNight=false;
   venue=available().find(v=>v.id===b.dataset.go);save.venue=venue.id;persist();home('events');
   if(b.dataset.run)start(b.dataset.run)
  })
 }
 function film(ids,area){
  Story.play(ids,save,modal,()=>{
   $('shade').classList.remove('cinema');atlas(area)
  },n=>{
   if(save.scenes&(1<<n))return;
   save.scenes=(save.scenes||0)|(1<<n);persist()
  },credits)
 }
 function season(){
  const ids=Story.pending(save);
  if(ids.length)film(ids);else atlas()
 }
 function atlas(active=Math.min(Career.stage(save),Career.chapters.length-1)){
  $('shade').classList.add('careerView');
  modal('list','World <em>map</em>','<div id="worldCount"></div><div id="atlas"><div id="chart" role="group" aria-label="Territories"></div><div id="territory" aria-live="polite"></div></div>',
   'NightShift  /  Career',hideModal);
  function visit(area,event,chapter){
   venue=area;save.venue=area.id;
   if(venue.id==='pier')pierNight=chapter===9||!!event?.afterHours;
   persist();home('events');
   if(event)start(event.id)
  }
  worldMap(save,active,visit,()=>home('garage'),visit,(i,n)=>film(n===undefined?Story.available(save).filter(k=>Math.floor(k/3)===i):[n],i))
 }
 let pierNight=Career.stage(save)>=9;
 function eventsView(){
  Sound.prepare(venue);
  const pier=venue.id==='pier';
  $('pierSeries').hidden=!pier;
  if(pier)for(const b of all('[data-night]')){
   const night=b.dataset.night==='yes',set=venue.events.filter(e=>!!e.afterHours===night);
   b.setAttribute('aria-pressed',String(pierNight===night));
   b.querySelector('span').textContent=set.filter(e=>Career.stamped(save,e)).length+'/'+set.length;
   b.onclick=()=>{pierNight=night;Sound.cue('select');eventsView()}
  }
  const races=pier?venue.events.filter(e=>!!e.afterHours===pierNight):venue.events;
  selectVenue('raceCourses',false);
  $('eventGrid').classList.toggle('layouts',races.length===4);
  const a=venue.secret?models[venue.car]:built(save.active);
  $('change').textContent=venue.secret?venue.short+' controls':'Change car';
  $('change').onclick=venue.secret?settings:()=>home('garage');
  $('choice').textContent=a.year+'  /  '+(a.secret?'Subaru ':'')+a.nick+(a.nick.includes(a.trim)?'':' '+a.trim);
  if(pier&&pierNight&&Career.stage(save)<9)$('choice').textContent='Practice · Career opens after Denver';
  if(a.custom)$('choice').textContent+='  /  Custom';
  if(venue.site&&venue.secret)$('choice').textContent+='  /  Silver ×4 · '+models[venue.site.prize].nick;
  $('eventGrid').innerHTML =races.map(e=>{
   let pb=save.records[e.key];return '<button class="event" data-event="'+e.id+'">'+icon(e.icon)+'<div class="raceType">'+e.label+'</div><div class="raceMeta">'+e.meta+'</div><p>'+e.copy+'</p><div class="raceMeta go">'+(venue.secret?targets(e):pb?'PB  '+score(e.mode,pb.value):e.target)+'</div></button>'
  }).join('');
  all('[data-event]').forEach(b=>b.onclick=()=>start(b.dataset.event))
 }
 function recordsView(){
  selectVenue('recordCourses',true);
  $('bests').innerHTML =venue.events.map(e=>{
   let a=save.records[e.key],legacy=save.legacyTrials[e.key],n=save.wins[e.key]||0;
   return '<div class="row"><b>'+e.label+'</b><b><em>'+(a?score(e.mode,a.value):'—')+'</em></b><span class="rank">'+(a?models[a.car].nick+(e.mode==='circuit'||e.loop?' · Lap '+time(a.lap):''):legacy?'V1.1 · '+score(e.mode,legacy.value):'No runs')+'</span><span class="rank '+(n?'gold':'')+'">'+(venue.secret?(medals[rank(e)]+(a?.lap?' · '+time(a.lap):'')):n?icon('cup')+' '+n+(n===1?' win':' wins'):e.target)+'</span></div>'
  }).join('');
  $('stats').innerHTML='<span>'+save.finishes+' finishes</span><span>'+save.owned.length+' / '+models.length+' cars</span>'
 }
 const credits=createCredits(save,persist);
 const stereo=createStereo(save,wake);
 const opening=()=>NS.opening(save,book.active);
 function filmShelf(){
  const {cars,film,star}=opening(),progress=NS.mastery(save);
  const theme=$('classicTrack')?(NS.allSecrets(save)?
   '<label for="theme">Intro &amp; menu music</label><select id="theme"><option>NightShift</option><option '+(save.classicTheme?'selected':'')+'>Classic · Main Track</option></select>':
   ctrl('Classic intro · Find every secret',NS.sites.filter(site=>found(site.car)).length+' / '+NS.sites.length)):'';
  const choices=NS.films.map(({title,need,copy},i)=>{
   const locked=cars.length<need;
   return '<button class="cut" data-cut="'+i+'" aria-pressed="'+(i===film)+'" '+(locked?'disabled':'')+'><span><b>'+title+'</b><small>'+copy+'</small></span><strong>'+
    (locked?cars.length+' / '+need+' cars':i===film?'▶ Play':'Use + play')+'</strong></button>'
  }).join('');
  const missing=progress.missing.map(({v,e,gold})=>{
   if(v.secret&&!found(v.car))return '';
   const goal=v.secret?'Gold':v.id==='pier'?(!Career.stamped(save,e)&&e.afterHours?'Return + gold':'Gold'):gold?num(gold)+' pts':'1st';
   return ctrl(v.short+' · '+e.label,goal)
  }).join('');
  const hidden=progress.missing.filter(({v})=>v.secret&&!found(v.car)).length;
  const pick=star?'<label for="lead">Opening and closing car</label><select id="lead">'+cars.map(id=>'<option value="'+id+'" '+(star.id===id?'selected':'')+'>'+models[id].year+' · '+models[id].nick+'</option>').join('')+'</select>':
   '<p>'+(book.active===0?'Earn 100% to put your own build in the first and last course shots.':'The featured car is a Player 1 reward.')+'</p>';
  modal('list','Opening <em>films</em>','<section id="filmShelf">'+choices+theme+
   '<p>Collect street cars to unlock films. Playing a cut sets it as this profile’s opening.</p>'+
   '<div class="masterBar"><b>Full completion</b><strong>'+progress.count+' / '+progress.total+' · '+Math.floor(progress.count*100/progress.total)+'%</strong></div>'+
   '<progress value="'+progress.count+'" max="'+progress.total+'"></progress>'+pick+
   (progress.complete?'<button class="mission" id="prestige"><b>Restart career · Prestige</b><span>Keep one Lineage car ›</span></button>':'<details><summary>Remaining goals</summary>'+missing+(hidden?ctrl('Undiscovered trials',hidden+' golds'):'')+'</details>')+'</section>',
   'NightShift  /  Player 0'+(book.active+1),hideModal);
  if($('prestige'))$('prestige').onclick=()=>{hideModal();showProfiles(true)};
  if($('theme'))$('theme').onchange=e=>{save.classicTheme=e.target.selectedIndex===1;persist();wake()};
  if(star)$('lead').onchange=e=>{save.star=+e.target.value;persist()};
  for(const b of all('[data-cut]'))b.onclick=()=>{
   save.film=+b.dataset.cut;persist();hideModal();launcher.intro()
  }
 }
 const launcher=createLauncher({save,built,wake,opening,isTouch:()=>touch,open(action,id,course){
  if(action==='films'){filmShelf();return}
  if(action==='radio'){stereo.open();return}
  if(action==='drive'){start('sprint',id,course);return}
  if(action==='career'){season();return}
  if(action==='options'){settings();return}
  if(action==='credits'){
   modal('credits','NightShift','<p>Created by <em>Lobster Labz</em></p>'+ctrl('Edition','GT-R · 2.13.0')+
    credits.button()+stereo.titles.map((title,i)=>ctrl('Track '+String(i+1).padStart(2,'0'),title)).join('')+ctrl('Cars',models.length)+ctrl('Events',NS.venues.flatMap(v=>v.events).length)+
    '<p>Type by the Barlow and Inter projects. This independent arcade racer uses fictional settings and game-tuned vehicle ratings.</p>',
    'Credits',hideModal);credits.bind();return
  }
  home(action)
 }});
 function activateDriver(){
  readDriver();refreshAwards();clear();
  selected=save.active;playRemainder=0;
  const m=models[selected];
  lastBase=m.secret?2:m.family;lastSpecial=m.parent===undefined?6:selected;
  lastUnderground=m.secret?selected:null;
  angle=defaultAngle;eye=defaultHeight;lastTap=0;drag=swipe=null;pierNight=Career.stage(save)>=9;
  venue=available().find(v=>v.id===save.venue)||NS.venues[0];
  touch=useTouch();motion();audioIcons();wake();
  launcher.show('menu')
 }
 $('profiles').onclick=()=>showProfiles(false);
 function showProfiles(restart){
  driverPanel({restart,
  book,modal,activate:activateDriver,manual:()=>persist(true),
  exit:message=>{hideModal();if(typeof message==='string')toast(message)}
  })
 }
 window.addEventListener('storage',e=>{
  if((!e.key||e.key===DriverSaves.key)&&book.changed()){
   const note='Another tab changed profiles. Export before reloading.';
   toast(note);
   if(popup==='drivers')$('driveStatus').textContent=note
  }
 });
 function titleMenu(screen='menu'){
  removePreview();stopLoop();clear();Sound.mix(null);r=null;state='launch';hideModal();
  $('home').hidden=$('road').hidden=true;$('toast').hidden=true;
  Sound.menu(true);launcher.show(screen)
 }
 function home(next){
  launcher.hide();
  removePreview();stopLoop();state='home';tab=next;r=null;$('shade').classList.remove('discovery');clear();Sound.mix(null);hideModal();$('road').hidden=true;$('home').hidden=false;
  Sound.menu(true);$('home').dataset.page=tab;
  all('[data-tab]').forEach(b=>{let active=b.dataset.tab===tab;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);$(b.dataset.tab).hidden=!active});
  if(next==='garage'){selected=save.active;garage()}
  else if(next==='events')eventsView();else recordsView()
 }
 $('brand').onclick=()=>titleMenu();$('change').onclick=()=>home('garage');
 $('toRace').onclick=()=>home('events');
 all('[data-tab]').forEach(b=>b.onclick=()=>home(b.dataset.tab));
 function modal(id,title,content,kicker,exit){
  popup=id;$('shade').hidden=false;
  $('sheet').innerHTML=(exit?'<button id="dismiss" class="ic close" aria-label="Close">'+icon('close')+'</button>':'')+
   '<div class="eyebrow"><i></i>'+kicker+'</div><h2 id="dialogtitle">'+title+'</h2>'+content;
  $('sheet').scrollTop=0;
  if(exit)$('dismiss').onclick=exit;
  $('launch').inert=$('home').inert=$('road').inert=true;
  if(state==='launch')$('sheet').querySelector('button:not(:disabled)')?.focus({preventScroll:true})
 }
 function hideModal(){
  $('shade').classList.remove('careerView','driverView');
  const wasDrivers=popup==='drivers';
  const specs=popup==='specs',building=popup==='build';
  popup='';$('shade').hidden=true;$('launch').inert=$('home').inert=$('road').inert=false;
  if(state==='launch')launcher.redraw();
  if(wasDrivers){$('sheet').replaceChildren();$('profiles').focus({preventScroll:true})}
  if(building){
   closeBay();closeBay=null;$('shade').classList.remove('bayView');garage();$('customize').focus({preventScroll:true})
  }
  if(specs){
   $('shade').classList.remove('specView');$('details').setAttribute('aria-expanded','false');
   $('details').focus({preventScroll:true})
  }
 }
 // Front is at the top. Lit wheels show which axles receive torque.
 function axles(drive){
  const pair=(at,lit)=>`<g transform="translate(0 ${at})" fill="${lit?'var(--acid)':'#64717e'}">
   <rect x="6" width="8" height="19" rx="2"/><rect x="50" width="8" height="19" rx="2"/>
   <path d="M14 9.5H50" stroke="${lit?'var(--acid)':'#64717e'}" stroke-width="2.4"/></g>`;
  return `<svg class="axles" viewBox="0 0 64 116" aria-hidden="true">
   <path stroke="#8494a5" fill="#16202a" d="M10 43L10 16Q10 5 21 4H43Q54 5 54 16V43L56 50V75L54 80V105Q53 111 44 111H20Q11 111 10 105V80L8 75V50Z"/>
   <path stroke="#46576a" d="M15 38Q32 33 49 38L46 50H18ZM18 74H46L49 83H15ZM14 50V74M50 50V74"/>
   ${pair(16,drive!=='RWD')}${pair(81,drive!=='FWD')}
   <path d="M32 26V90" stroke="var(--acid)" stroke-width="3"/>
   <rect x="23" y="17" width="18" height="18" rx="2" fill="#34421b" stroke="var(--acid)"/>
   <path d="M28 21H36M28 26H36M28 31H36" stroke="var(--acid)"/>
   <circle cx="32" cy="90" r="4" fill="var(--acid)" stroke="none"/>
  </svg>`
 }
 function carDetails(){
  const m=built(selected),awd=['AWD','4WD'].includes(m.drive);
  const marks=[['Top speed',m.speed],['Acceleration',m.accel],['Handling',m.grip],
   ['Braking',m.braking],['Stability',m.stability],['Shocks',m.shocks],['Off-road',m.offroad]];
  const meters=marks.map(([label,v])=>`<div class="measure"><span>${label}</span><div class="scale"><i style="width:${Math.min(v*10,100)}%"></i></div><b>${v}</b></div>`).join('');
  const gearing=Array.from({length:m.gears},(_,i)=>`<i>${i+1}</i>`).join('');
  $('shade').classList.add('specView');$('details').setAttribute('aria-expanded','true');
  modal('specs',`${m.title} <em>${m.nick===m.trim?m.abbr:m.nick}</em>`,`
    <p>${m.note}</p>
    <div class="specGrid">
     <section><h3>Powertrain</h3>
      <div class="powertrain">
       ${axles(m.drive)}
       <div><b>${m.engine==='Prince'?'Naturally aspirated':m.engine}</b><span>${m.layout}</span>
       <b>${m.drive} · ${awd?'All wheels':m.drive==='FWD'?'Front wheels':'Rear wheels'}</b><span>${m.id===41?'Electric':'Front engine'} · ${awd?'4 driven wheels':'2 driven wheels'}</span></div>
      </div>
      <div class="boxLabel">In-game gearbox <b>${m.gears}-speed</b></div>
      <div class="gears" aria-hidden="true">${gearing}</div>
     </section>
     <section><h3>Driving ratings <span>${m.custom?"Stock max 10":"Out of 10"}</span></h3>${meters}</section>
    </div>
    <div class="specFoot">Stability helps the car straighten out. Shocks soften bumps and landings. Off-road grip reduces speed loss on dirt.</div>`,
    m.year+'  /  '+m.make+'  /  '+m.abbr,hideModal);
  $('dismiss').focus({preventScroll:true})
 }
 $('details').onclick=carDetails;
 const ctrl=(a,b)=>'<div class="control"><span>'+a+'</span><strong>'+b+'</strong></div>';
 function mountOptions(help){
  Preferences.mount($('prefs'),save,key=>{
   if(key==='input')touch=useTouch();
   if(key==='still')motion();
   if(key==='audio')audioIcons();
   persist();wake();
   if(r){
    r.setControls(save);
    if(key==='quality')quality=Preferences.resolution(save.quality);
    if(!key.endsWith('Vol'))layout()
   }
  },help,local)
 }
 function settings(){
  let text=touch?
    '<p>Steer with your left thumb. Hold Drift while turning, then release it to bank points. Auto-gas works in Sprint and Drift. For Drag, hold Gas and tap Shift + in the green.</p>':
    ctrl('Steer','A / D  or  ← / →')+ctrl('Gas and brake','W / S  or  ↑ / ↓')+ctrl('Drift or drag shift','Space')+ctrl('Nitrous in Sprint','Shift')+ctrl('Pause / restart','Esc / R');
  if(models.some(m=>m.secret&&found(m.id)))text='<p><em>Off-road trials</em> · Auto-gas. '+(touch?'Tap + to shift up and − to shift down. Hold Brake to slow. Steer and hold Drift to rotate.':'E shifts up, Q shifts down. Brake with S and drift with Space while steering.')+' The number after a turn is the suggested gear. Brake before downshifting.</p>'+text;
  text='<p>At a service sign, steer through the opening on the right. In a yard, hold gas to drive and hold brake to reverse. Use the map to reach the car. Check Secrets in Race for clues.</p>'+text;
  if(venue.secret)text='<p>'+venue.events[0].copy+'</p>'+text;
  modal('settings','Options','<button id="chooseLanguage" class="under">Language / 日本語</button><div id="prefs"></div>','NightShift  /  2.13.0',hideModal);
  $('chooseLanguage').onclick=()=>Language.choose();
  mountOptions(text+'<p>Drag the car in the garage to rotate it. Double-tap to reset. Finish street events to earn keys.</p>')
 }
 $('help').onclick=settings;
 $('shade').onclick=e=>{if(e.target===$('shade')&&['specs','settings','credits','drivers'].includes(popup))hideModal()};
 const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyW:'gas',ArrowUp:'gas',ArrowDown:'brake',KeyS:'brake',ShiftLeft:'boost',ShiftRight:'boost',Space:'slide'};
 const down=new Set(),fingers=new Map(),pressed={};
 function controls(){
  const held=new Set([...down].map(k=>keyMap[k]).concat([...fingers.values()]));
  for(let k of ['gas','brake','left','right','boost','slide'])pressed[k]=held.has(k);
  if(touch&&save.auto&&r&&!r.drag&&!r.yard)pressed.gas=true;
  return pressed
 }
 function clear(){down.clear();fingers.clear();all('[data-act]').forEach(b=>b.classList.remove('pressed'))}
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&save.input!=='keyboard'&&!touch&&!popup){touch=true;if(r)layout()}},true);
 all('[data-act]').forEach(b=>{
  b.onpointerdown=e=>{
   if(state!=='race'||r.spur&&!r.yard)return;
   e.preventDefault();b.setPointerCapture(e.pointerId);const k=b.dataset.act;fingers.set(e.pointerId,k);b.classList.add('pressed');
   if(k==='up'||k==='higher')r.shift();if(k==='lower')r.shift(-1)
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
   fingers.delete(e.pointerId);if(![...fingers.values()].includes(b.dataset.act))b.classList.remove('pressed')
  }
 });
 window.addEventListener('keyup',e=>down.delete(e.code));
 window.addEventListener('keydown',e=>{
  if($('radio').open||$('goldCinema').open)return;
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if($('languageGate').open)return;
  const key=e.code;
  if(state==='race'&&preview&&['Enter','Space','Escape'].includes(key)){
   e.preventDefault();if(!e.repeat)endPreview();return
  }
  if(state==='race'&&preview&&key!=='KeyP'&&key!=='KeyR')return;
  if(popup==='story'){
   if(['Escape','Enter','Space','ArrowRight'].includes(key)){
    if(key!=='Escape'&&key!=='ArrowRight'&&e.target.id==='skipScene')return;
    e.preventDefault();if(!e.repeat)$(key==='Escape'?'skipScene':'advance').click()
   }
   return
  }
  if(state==='launch'&&!popup){launcher.key(e);return}
  if(popup&&e.target.matches('input,select')&&key!=='Escape')return;
  if(state==='found'){if(key==='Escape')home('garage');return}
  if(state==='race'&&(r.rally||r.manual)&&!r.yard&&(key==='KeyE'||key==='KeyQ')){
   e.preventDefault();if(!e.repeat)r.shift(key==='KeyE'?1:-1);return
  }
  if(key==='Escape'||key==='KeyP'){
   if(e.repeat)return;
   if(popup==='drivers'||popup==='credits'||popup==='build'||popup==='settings'||popup==='specs'||popup==='list')hideModal();else if(state==='pause')resume();else if(state==='race')pause();else if(state==='done'&&r?.demo)titleMenu('test');else if(state==='home')titleMenu();else if(state==='done')home('events');
   return
  }
  if((state==='race'||state==='pause'||state==='done')&&key==='KeyR'&&!e.repeat){restart();return}
  if(state==='race'&&key in keyMap){
   e.preventDefault();down.add(key);if(r.drag&&key==='Space'&&!e.repeat)r.shift()
  }else if(state==='home'&&!popup){
   if(tab!=='garage'&&(key==='ArrowRight'||key==='ArrowLeft')){
    e.preventDefault();const list=available(),next=(list.indexOf(venue)+(key==='ArrowRight'?1:list.length-1))%list.length;
    $(tab).querySelectorAll('[data-route]')[next].click();return
   }
   if(tab==='garage'&&(key==='KeyQ'||key==='KeyE')){angle+=key==='KeyE'?.202:-.202;redraw()}
   if(tab==='garage'&&(key==='ArrowRight'||key==='ArrowLeft')){e.preventDefault();step(key==='ArrowRight'?1:-1)}
   if(key==='Enter'&&!e.repeat&&!document.activeElement.matches('button')){if(tab==='garage')$('raceBtn').click();else if(tab==='events')$('eventGrid').querySelector('button').click()}
  }
 });
 document.addEventListener('contextmenu',e=>{if(r)e.preventDefault()});
 window.addEventListener('blur',()=>{clear();if(state==='race')pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(state==='race')pause()}});
 let playRemainder=0,prevTime=0,raf=0,quality=1,slow=0,watchdog=0;
 // Throttled animation frames in embedded views get a timer fallback.
 function stopLoop(){cancelAnimationFrame(raf);clearTimeout(watchdog)}
 function schedule(){
  raf=requestAnimationFrame(()=>{clearTimeout(watchdog);loop(performance.now())});
  watchdog=setTimeout(()=>{cancelAnimationFrame(raf);loop(performance.now())},34)
 }
 function layout(){
  if(!r)return;
  if(state==='found'){drawLot();return}
  const style=r.yard?'drift yard':r.garage?'drift '+r.mode:r.manual?'rally '+r.mode:r.trial?(r.ev?'sprint':'drift')+' trial':r.mode;
  $('road').className=((r.mode==='hill'||r.fuji||r.coast||r.woods||r.snow)?'view daylight ':'view ' )+style+(touch?' touch':'')+(!r.yard&&(save.auto||r.rally||r.manual)?' auto':'')+(r.spur&&!r.yard?' spur':'');
  $('road').classList.toggle('compact',save.hud==='compact');
  $('road').classList.toggle('practice',!!r.demo);
  document.querySelector('#tank b').textContent=r.ev?'EV':'N₂O';
  document.querySelector('[data-act=boost]').textContent=r.ev?'Boost':'N₂O';
  document.querySelector('[data-act=brake]').textContent=r.yard?'Brk / R':'Brake';
  $('scene').setAttribute('aria-label',(r.demo?'Test drive':r.event.label)+' at '+r.venue.name);
  $('unit').textContent=save.mph?'MPH':'KM/H';
  $('guide').innerHTML=r.mode==='stop'?'Auto-gas · E Shift up · S Brake · Esc Pause':r.yard?'W Gas · S Brake / reverse · A D Steer · Space Drift':r.rally||r.manual?'<b>A D</b> Steer　<b>S</b> Brake　<b>Q E</b> − / +　<b>SPACE</b> Drift　<b>ESC</b> Pause':r.drag?'<b>W</b> Gas　<b>SPACE</b> Shift up　<b>ESC</b> Pause':
   '<b>W S</b> Gas / brake　<b>A D</b> Steer　<b>SPACE</b> Drift　'+(r.solo||r.garage||r.trial&&!r.ev?'':'<b>SHIFT</b> N₂O　')+'<b>ESC</b> Pause';
  City.init($('scene'),quality);
  if(preview)drawPreview();else {City.render(r,save);hud()}
 }
 window.addEventListener('resize',layout);
 function restart(){if(!r.demo&&state==='race')persist();if(r.demo)start('sprint',r.model.id,r.venue.id);else start(r.event.id,undefined,undefined,true)}
 let preview=null;
 function removePreview(){
  preview=null;$('courseIntro').hidden=true;$('hud').hidden=false
 }
 function endPreview(){
  if(!preview||state!=='race')return;
  removePreview();clear();$('skipCourse').blur();City.render(r,save);hud();prevTime=performance.now()
 }
 $('skipCourse').onclick=endPreview;
 function drawPreview(){
  const shot=Flyover.shot(r,preview.t),fly=shot.camera,away=shot.index<2;
  if(preview.index!==shot.index){
   preview.index=shot.index;
   $('shotNo').textContent=(r.garage&&r.event.afterHours?'AFTER HOURS':(r.venue.secret?'TRIAL  ·  '+r.event.label:r.venue.short).toUpperCase())+'  /  0'+(shot.index+1)+' — 03';
   const splits=$('briefChecks');
   splits.hidden=shot.index!==1||!['hill','tide'].includes(r.mode);
   if(!splits.hidden)splits.innerHTML=r.checks.map((g,i)=>'<span>G'+(i+1)+' <b>'+Number(g.due.toFixed(2))+'s</b></span>').join('');
   $('shotTitle').textContent=shot.label;$('shotInfo').textContent=shot.detail
  }
  $('brief').style.opacity=shot.fade;
  $('brief').style.transform='translateX('+(-18*(1-shot.fade))+'px)';
  $('cut').style.opacity=shot.shade;
  $('courseProgress').style.transform='scaleX('+preview.t/Flyover.duration(r)+')';
  const view=preview.view;view.s=fly.s;view.x=0;view.ai=[];
  if(fly.lead)view.ai=[{...r.ai[0],s:view.s+fly.lead,x:0}];
  if(r.garage)view.gateIndex=Math.max(0,r.event.gates.findIndex(g=>g.s>=view.s));
  City.render(away?view:r,{...save,fly,sceneryOnly:away})
 }
 function start(mode,loaner,course,retry=false){
  const demo=loaner!==undefined;
  launcher.hide();
  if(!demo&&venue.id==='pier')pierNight=!!venue.events.find(e=>e.id===mode)?.afterHours;
  if(!demo&&venue.secret){
   if(!found(venue.car))return;
   save.active=venue.car;persist()
  }
  const sameRound=retry&&state==='done'&&r?.venue.id==='pier'&&venue.id==='pier'&&mode===r.event.id;
  Sound.mix(null);if(!sameRound)Sound.endRace();Sound.menu(false);wake();clear();hideModal();$('toast').hidden=true;
  if(document.activeElement?.blur)document.activeElement.blur();
  state='race';r=demo?NS.testDrive(loaner,course,save):new NS.Race(save.active,mode,venue.id,save);quality=Preferences.resolution(save.quality);slow=0;
  removePreview();
  if(Flyover.eligible(r,retry,save.still??matchMedia('(prefers-reduced-motion: reduce)').matches)){
   preview={t:0,index:-1,view:Object.create(r)};
   $('courseIntro').hidden=false;$('hud').hidden=true
  }
  Sound.reset(r,sameRound);$('road').hidden=false;$('home').hidden=true;layout();run()
 }
 function run(){stopLoop();prevTime=performance.now();schedule()}
 function pause(){
  if(state!=='race')return;
  state='pause';if(!r.demo)persist();clear();stopLoop();Sound.mix(null);
  modal('pause','Paused','<div class="actions"><button class="primary" id="resume">Resume</button><button class="primary alt" id="restart">Restart</button><button class="under" id="leave">'+(r.demo?'Change test drive':'Exit to garage')+'</button><button class="under" id="exitMain">Main menu</button></div><div id="prefs"></div>',r.venue.name+' / '+(r.demo?'Test Drive':r.event.label)+' / '+time(Math.max(0,r.t)),resume);
  $('resume').onclick=resume;$('restart').onclick=restart;
  $('leave').onclick=()=>r.demo?titleMenu('test'):home('garage');
  $('exitMain').onclick=()=>titleMenu();
  mountOptions('<p>'+$('guide').innerHTML+'</p><p>'+ (r.demo?'Solo run. No credits, records or discoveries.':r.event.copy)+'</p>')
 }
 function resume(){hideModal();wake();state='race';run()}
 $('pauseBtn').onclick=pause;
 // At the stop, switch to a three-quarter view of the actual parked
 // model. The same mesh and lighting run in the garage and in play.
 function drawLot(){
  const scene=$('scene');City.init(scene,1);
  const c=scene.getContext('2d'),w=scene.width,h=scene.height;
  if(r.snow)Alpine.lot(c,w,h);
  else if(!r.backcountry)return Yard.draw(c,w,h,r,true);
  else (r.desert?Desert:Redwoods).lot(c,w,h);
  const f=r.desert?Math.min(w*1.46,h*1.88):Math.min(w*1.58,h*2.38);
  Chassis.draw(c,{x:0,y:1.72,z:7.5,cx:w*.5+(r.desert?f*.082:0),hz:h*.5-f*.1,f,grade:0},models[r.venue.rewardCar],-2.28,0,0,false,false,false,1,true,true)
 }
 function discover(){
  state='found';stopLoop();clear();Sound.mix(null);
  const fresh=NS.discover(save,r);persist();Sound.cue('unlock');
  venue=available().find(v=>v.id===r.venue.trials);$('road').classList.add('spur');
  $('shade').classList.add('discovery');
  modal('found','Subaru <em>'+models[venue.car].nick+'</em>',
   '<div class="actions"><button class="primary" id="trials">'+venue.short+' trials</button><button class="primary alt" id="inspect">Garage</button></div>',
   r.venue.site.name+'  /  '+(fresh&&$('classicTrack')&&NS.allSecrets(save)?'Classic intro unlocked · ':'')+(fresh?(r.desert?'Truck':'Car')+' + '+venue.events.length+' trials unlocked':'Service park')+(local?'':' · Session only'));
  $('trials').onclick=()=>home('events');$('inspect').onclick=()=>home('garage');
  drawLot()
 }
 function finish(){
  state='done';stopLoop();clear();Sound.mix(null);
  if(r.demo){
   modal('results','Test complete',ctrl('Time',time(r.t))+ctrl('Top speed',Math.round(r.peak*(save.mph?2.236936:3.6))+(save.mph?' MPH':' KM/H'))+
    '<p>Practice only. No career rewards or records.</p><div class="actions"><button class="primary" id="tryCar">Change car</button><button class="primary alt" id="again">Retry</button><button class="under" id="exitMain">Main menu</button></div>',r.venue.name+' / '+r.model.nick);
   $('tryCar').onclick=()=>titleMenu('test');$('again').onclick=restart;$('exitMain').onclick=()=>titleMenu();return
  }
  const retryLabel=r.venue.id==='pier'?'Retry round':'Race again';
  const wasGold=Career.medalBook(save).complete,wasComplete=NS.mastery(save).complete;
  const wasChampion=Career.stage(save)===Career.chapters.length;
  const hadFilm=Career.creditsUnlocked(save);
  const before=opening();
  const result=NS.reward(save,r);
  const after=opening();
  const premieres=NS.films.filter(f=>before.cars.length<f.need&&after.cars.length>=f.need);
  const featured=!before.star&&after.star;
  if(featured)save.star=after.star.id;
  persist();
  refreshAwards();
  const pay=result.career;
  const receipt=(!wasComplete&&NS.mastery(save).complete?'<p>Prestige unlocked · Restart career from Profiles.</p>':'')+
   (!save.prestige&&!wasGold&&Career.medalBook(save).complete?ctrl('New paint','Podium gold'):'')+
   (!wasChampion&&Career.stage(save)===Career.chapters.length?ctrl('Champion pack','Two paints + violet lamps'):'')+
   premieres.map(f=>ctrl('New intro',f.title)).join('')+
   (featured?'<p><em>100% · Player 1</em> Choose your lead car in Intros.</p>':'')+(pay?ctrl('Credits earned','+'+num(pay.earned)+' CR')+ctrl('Balance',num(save.credits)+' CR')+
   pay.cleared.map(ch=>'<p><em>Chapter '+(Career.chapters.indexOf(ch)+1)+' cleared</em> · '+ch.reward+(ch.car&&!pay.cars.includes(ch.car)?' (owned · +500 CR)':'')+'</p>').join(''):'');
  if(r.venue.secret){
   const e=r.event,now=r.value??r.t,medal=r.failed?0:NS.medal(e,now),pb=save.records[e.key];
   let body=r.failed?'<p>'+r.failed+'</p>':ctrl(e.mode==='stop'?'From center':e.mode==='tide'?'Schedule error':'Result',score(e.mode,now));
   if(pb)body+=ctrl('Personal best',score(e.mode,pb.value)+(result.record?' · New':''));
   if(r.rally){
    const best=Math.min(...r.splits);
    r.splits.forEach((v,i)=>body+=ctrl('Lap '+(i+1)+(v===best?' · Fastest':''),time(v)));
    body+=ctrl('Best lap ever',time(pb.lap))
   }
   if(r.beam!=null)body+=ctrl('Speed at beam',Math.round(r.beam)+' km/h');
   if(r.penalty&&r.mode==='hill')body+=ctrl('Guardrails','+'+r.penalty+' s');
   if(r.mode==='pursuit')body+=ctrl('Range / line score',Math.round(100*r.follow/r.t)+'% / '+Math.round(100*r.matched/r.t)+'%');
   if(r.penalty&&r.mode==='pursuit')body+=ctrl('Contact','−'+r.penalty+' pts');
   if(r.penalty&&r.mode==='gym')body+=ctrl('Cone penalty',r.penalty+' s');
   if(medal<3)body+=ctrl(medals[medal+1],e.medals[medal]===Infinity?'Finish':score(e.mode,e.medals[medal]));
   if(result.awards?.length)body+='<p>Unlocked · '+result.awards.map(i=>models[i].nick).join(' + ')+'</p>';
   if(r.model.gold)body+='<p>Gold livery · '+r.model.gold+'</p>';
   modal('results',medal?medals[medal]:r.failed?'Try again':'Trial complete',body+receipt+'<div class="actions"><button id="back" class="primary">Trials</button><button class="primary alt" id="again">Retry</button><button class="under" id="returnCar">Garage</button></div>',venue.name+' / '+e.label);
   $('back').onclick=()=>home('events');$('again').onclick=restart;$('returnCar').onclick=()=>home('garage');return
  }
  if(r.failed){
   modal('results',r.failed,ctrl('Distance',Math.floor(r.s)+' m')+ctrl('Cyan gates',r.extensions+' / '+r.event.clocks)+
    '<p>Drive between both cyan cones to add '+r.event.extension+' seconds.</p><div class="actions"><button id="back" class="primary">Events</button><button class="primary alt" id="again">'+retryLabel+'</button></div>',venue.name+' / '+r.event.label);
   $('back').onclick=()=>home('events');$('again').onclick=restart;return
  }
  let eventScore=r.value??(r.solo?r.points:r.t);
  let head=r.solo?(r.won?'Target cleared':'Drift complete'):['','1st place','2nd place','3rd place','4th place'][r.place];
  let stats=ctrl(r.solo?'Drift score':'Finish time',score(r.mode,eventScore))+ctrl('Personal best',score(r.mode,save.records[r.event.key].value)+(result.record?'  •  New':''));
  if(r.mode==='circuit'||r.event.loop){
   if(!r.event.loop){
    head=r.won?'Target cleared':'Over time';
   stats+=ctrl('Target',time(r.event.limit))+ctrl('Cone penalties','+'+r.penalty+' s');
   }
   r.splits.forEach((split,i)=>stats+=ctrl('Lap '+(i+1),time(split)));
   stats+=ctrl('Best lap',time(save.records[r.event.key].lap))
  }
  if(r.mode==='relay'){
   head='Relay cleared';
   stats+=ctrl('Cyan gates',r.extensions+' / '+r.event.clocks)+ctrl('Time left',time(Math.max(0,r.deadline-r.t)))
  }
  if(r.mode==='duel')stats+=ctrl(r.won?'Winning margin':'Behind rival',r.won&&!r.ai[0].finished?(r.target-r.ai[0].s).toFixed(1)+' m':time(Math.abs(r.ai[0].finished-r.t)));
  if(r.drag)stats+=ctrl('Perfect shifts',r.perfect+' / '+(r.gear-1));
  if(!r.event.loop&&r.venue.id==='desert'&&!r.drag&&!found(venue.rewardCar))stats+='<p>Trail clue · Follow the amber fuel arrows off the right shoulder at Coyote Wash.</p>';
  if(!r.event.loop&&r.venue.id==='woods'&&!r.drag&&!found(venue.rewardCar))stats+='<p>Trail clue · Where the rail ends at Old Mill, blue markers lead off the road.</p>';
  if(!r.event.loop&&venue.site&&!r.event.afterHours&&!r.backcountry&&!r.drag&&!found(venue.rewardCar))stats+='<p>On your right · '+venue.site.marker+' at '+venue.site.start+' m.</p>';
  if(r.solo)stats+=ctrl('Target',num(r.event.goal)+' pts');
  if(r.solo&&!r.garage){
   const gold=Career.tiers(r.event)[2];
   stats+=ctrl('Gold',r.points>=gold?'Earned':num(gold)+' pts')
  }
  if(r.garage&&r.mode!=='circuit')stats+=ctrl('Clean gates',r.clean+' / '+r.event.gates.length)+ctrl('Cone or boundary penalties',r.hits);
  if(r.event.apex)stats+=ctrl('Blue gates drifted',r.bonuses+' / '+r.event.gates.filter(g=>g.bonus).length);
  if(result.key){
   const picks=models.filter(m=>NS.reachable(save,m.id)).map(m=>m.nick);
   const options=picks.length===3?picks.slice(0,2).join(', ')+', or '+picks[2]:picks.join(' or ');
   stats+='<p><em>'+icon('key')+'  Key earned.</em> '+(picks.length>3?picks.length+' cars are ready to unlock in the garage.':'Unlock the '+options+' in the garage.')+'</p>'
  }else if(save.keys&&!r.rally)stats+='<p><em>'+save.keys+' '+(save.keys===1?'key':'keys')+' ready.</em> Visit the garage to unlock a car.</p>';
  if(!local)stats+='<p>Progress is available for this session only.</p>';
  const follow=r.event.afterHours&&r.won&&venue.events[venue.events.indexOf(r.event)+1];
  const current=Career.stage(save),next=Career.chapters[current];
  if(current===9&&pay?.cleared.includes(Career.chapters[8]))stats+='<p><em>Tokyo Underground invitation</em> · Aya wants you back at Pier 9 for After Hours.</p>';
  if(r.event.afterHours&&current<9)stats+='<p>Practice run · Race again after Denver for a career stamp.</p>';
  if(follow)stats+='<button class="mission" id="afterNext"><b>After Hours</b><span>'+follow.label+' ›</span></button>';
  if(r.rival){
   const a=r.rival,margin=a.finished?time(Math.abs(a.finished-r.t)):Math.max(0,Math.round(r.target-a.s))+' m';
   stats+=ctrl(a.name+' · '+models[a.id].nick,(a.finished&&a.finished<r.t?'Lost by ':'Beat by ')+margin)
  }
  if(pay?.rank){
   head=Career.metals[pay.rank]+' · '+head;
   const best=Career.goals(save,r.event.afterHours?9:2).find(g=>g.id===r.event.id);
   stats+=ctrl('Best medal',Career.metals[best.rank]);
   if(best.rank<3)stats+=ctrl('Next medal',best.label.split(' · ').at(-1))
  }
  if(pay?.extra)stats+=ctrl(pay.kind==='medal'?'Medal bonus':pay.kind==='cup'?'Rival cup bonus':'Side event bonus','+'+pay.extra+' CR included');
  const todo=next&&Career.goals(save,current).filter(g=>!g.done).length;
  stats+='<button class="mission" id="nextCh"><b>'+(Story.pending(save).length?'Continue story':'World map')+'</b><span>'+(next?(current===9?'Tokyo Underground':NS.venues.find(v=>v.id===next.venue).short)+' · '+todo+' left':'Season cleared')+'</span></button>';
  modal('results',head,receipt+(!hadFilm?credits.button():'')+stats+'<div class="actions"><button id="back" class="primary">Garage</button><button class="primary alt" id="again">'+retryLabel+'</button><button class="under" id="switch">Change event</button></div>',venue.name+' / '+r.event.label+' / '+r.model.nick);
  if(!hadFilm)credits.bind(wasChampion);
  if(follow)$('afterNext').onclick=()=>start(follow.id);
  $('nextCh').onclick=()=>{home('events');season()};
  $('back').onclick=()=>home('garage');$('again').onclick=restart;$('switch').onclick=()=>home('events')
 }
 const show=(id,value)=>{const el=$(id);if(el.textContent!==String(value))el.textContent=value};
 let prior='';
 function hud(){
  let pos=r.rally||r.mode==='circuit'?'Lap '+r.lap+' <small>/ '+r.event.laps+'</small>':r.solo?num(r.points)+' <small>/ '+num(r.event.goal)+'</small>':r.place+' <small>/ '+(r.ai.length+1)+'</small>';
  Preferences.preview($('miniRoute'),r,save.map);
  if(r.demo)pos='Test drive';
  if(r.mode==='relay')pos=Math.max(0,r.deadline-Math.max(0,r.t)).toFixed(1)+' <small>S</small>';
  if(r.yard)pos=r.spur?'Explore':r.clean+' / '+r.yard.goals.length;
  else if(r.trial)pos=r.mode==='stop'?r.event.goal+' <small>KM/H</small>':r.mode==='pursuit'?Math.round(r.ai[0].s-r.s)+' <small>M</small>':r.mode==='era'?Math.round(r.tank*100)+'%':r.clean+' / '+r.checks.length;
  if(pos!==prior){$('position').innerHTML=pos;prior=pos}
  show('timer',time(Math.max(r.t,0)+(r.mode==='circuit'?r.penalty:0)));const segment=r.yard?r.venue.site.name:r.garage?(r.route.ramp(r.s)?'Ramp to P'+(r.route.level(r.s)+(r.route.up?1:-1)):r.route.level(r.s)===4?'Rooftop':'Deck P'+r.route.level(r.s)):r.event.label;
  const pass=r.venue.id==='summit'&&!r.drag;
  const altitude=Math.round(r.route.height(r.s)*(save.mph?3.28084:1));
  const pin=r.yard?-1:r.route.hairpins?.findIndex(([a,b])=>r.s>=a-90&&r.s<=b);
  const lookout=pin>=0&&r.mode!=='hill'?(r.route.hairpins[pin][2]<0?'Left ':'Right ')+'hairpin '+(pin+1)+' / '+r.route.hairpins.length:segment;
  show('pace',r.rally&&r.t>=0?r.pace():'');
  show('gateStatus',r.rally?time(Math.max(0,r.t-r.lastSplit))+' LAP':r.desert?(r.spur?'Oasis Fuel':r.drag?'Salt Flats':venue.district(r.s)):r.woods?(r.spur?'Mill 22':r.drag?'Logging straight':venue.district(r.s)):r.coast?NS.venues.find(v=>v.id==='shore').district(r.s):r.fuji?num(altitude)+(save.mph?' ft':' m')+' ALT':r.event.apex?r.bonuses+' blue  /  '+r.hits+' hits':r.garage?r.clean+' / '+r.event.gates.length+' clean':pass?Math.round((r.route.height(r.s)-r.route.height(r.target))*(save.mph?3.28084:1))+(save.mph?' ft':' m')+' drop left':'');
  show('progressText',r.yard?segment:(r.demo?r.venue.short:lookout)+'  /  '+Math.floor(r.s/r.target*100)+'%');
  if(r.snow&&!r.yard)show('gateStatus',r.route.ice(r.s)?'ICE':r.route.ice(r.s+38)?'Ice ahead':'Packed snow');
  if(r.yard)show('gateStatus',r.spur?'':r.mode==='gym'?'+'+r.penalty+' s':'Drops');
  if(r.event.loop){
   show('gateStatus','Lap '+r.lap+' / 3 · '+time(Math.max(0,r.t-r.lastSplit))+(r.snow&&r.route.ice(r.s+20)?' · ICE':''));
   const gap=r.rival&&Math.round((r.rival.s-r.s)*(save.mph?3.28084:1));
   show('progressText',r.rival&&r.t>0?r.rival.name+' · '+(r.rival.finished?'Finished':Math.abs(gap)+(save.mph?' ft':' m')+(gap>0?' ahead':gap<0?' behind':' even')):r.event.label+' / '+Math.floor(r.s/r.target*100)+'%')
  }
  if(r.mode==='circuit')show('gateStatus',r.event.limit+' s goal · +'+r.penalty+' s');
  if(r.mode==='relay')show('gateStatus',r.extensions+' / '+r.event.clocks+' cyan');
  if(r.mode==='duel')show('gateStatus',Math.abs(r.ai[0].s-r.s).toFixed(1)+' m '+(r.place===1?'ahead':'behind'));
  if(r.mode==='tide')show('gateStatus',(Trials.sand(r.s)?'Sand':'Road')+' · +'+r.penalty.toFixed(1)+' s');
  if(r.mode==='pursuit'){
   show('gateStatus','6–'+r.event.goal+' m · '+Math.max(0,Math.round((60*r.follow+40*r.matched)/Math.max(.01,r.t))-r.penalty)+' pts')
  }
  if(r.mode==='hill')show('gateStatus',num(altitude)+(save.mph?' ft':' m')+' · +'+Math.round(r.route.grade(r.s)*100)+'%');
  $('travel').style.width=(r.s/r.target*100)+'%';
  show('speed',Math.round(r.v*(save.mph?2.236936:3.6)));show('gear',r.gear);
  const green=r.rpm>=.82&&r.rpm<=.96,shift=(r.drag||r.rally||r.manual)&&r.gear<r.model.gears&&r.t>=0;
  $('rpm').style.background=green?'var(--acid)':r.rpm>.96?'#ff5157':'#f5faff';
  $('rpm').style.width=r.rpm*100+'%';$('nitro').style.width=r.tank*100+'%';
  show('shiftCue',r.lowGear?(touch?'SHIFT −':'Q  −'):shift&&r.rpm>=.82?((r.rally||r.manual)&&!touch?'E  +':'SHIFT +'):r.boost?(r.ev?'BOOST':'NITROUS'):'');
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
  if(r.garage&&r.t<0)hint=(touch?(save.auto?'Auto-gas':'Hold Gas'):'Hold W')+'  /  '+(r.event.afterHours?r.event.target:'Drift between cones');
  if(r.event.apex&&r.t<0)hint='Drift through blue gates  /  +100 pts';
  if(r.garage&&r.outside&&r.t>1)hint='Steer '+r.recover+' to rejoin';
  if(r.rally||r.manual){
   if(touch){
    $('pedals').classList.toggle('upNow',shift&&r.rpm>=.82);
    $('pedals').classList.toggle('downNow',r.lowGear)
   }
   if(r.t<0)hint=touch?'Auto-gas · Tap − / + to shift · Steer + Drift':'Auto-gas · Q / E to shift · Space to drift';
   else if(r.t>=.74){text='';hint=r.noteUntil>r.t?r.note:''}
  }
  if(r.trial&&r.t>=.74){text='';hint=r.noteUntil>r.t?r.note:''}
  if(r.trial&&r.t<0)hint=r.manual?(touch?'Auto-gas · Tap + to shift':'Auto-gas · E up · Q down'):r.event.copy;
  if(r.mode==='stop'&&r.t>=.74){
   const left=r.target-r.event.box*.5-r.s;
   hint=r.beam!=null?(r.brake?'Braking':left<Trials.stopCue(r.v)?'Brake now':'Keep going')+' · '+(left<0?'Past center':Math.round(left)+' m to center'):Math.ceil(r.event.gate-r.s)+' m to beam · '+(touch?'Tap +':'E')+' to shift'
  }
  if(r.mode==='hill'||r.mode==='tide'){
   const g=r.checks.find(g=>!g.passed);
   if(g&&r.t>=.74&&r.noteUntil<=r.t)hint=Math.ceil(g.s-r.s)+' m · '+(r.mode==='hill'?'Deadline ':'Arrive in ')+(g.due-r.t-(r.mode==='hill'?r.penalty:0)).toFixed(1)+' s'
  }
  if(r.mode==='pursuit'&&r.t>=.74&&!hint){
   const gap=r.ai[0].s-r.s;
   hint=gap<6?'Ease off':!r.inRange?'Close the gap':r.onLine?'In sync':r.offset<0?'Match line · left':'Match line · right'
  }
  if(r.mode==='hill'){
   const turn=r.route.hairpins.find(([a,b])=>a<r.target&&r.s>a-106&&r.s<b-16);
   if(turn&&r.t>0){
    const [a,b,t]=turn,entry=Math.max(0,a-r.s);
    show('pace',(t<0?'Left':'Right')+' · 2nd'+(entry?' · '+Math.ceil(entry)+' m':''));
    if(r.v*r.v>650+entry*27)hint='Brake for hairpin';
    else if(r.lowGear)hint=touch?'Tap − to downshift':'Q · Downshift'
   }
  }
  if(r.mode==='frost'&&r.t>=.74&&!hint){
   const g=r.checks.find(g=>!g.passed);if(g)hint='Drift '+(g.side===1?'right':'left')+' · '+Math.ceil(g.s-r.s)+' m'
  }
  if(r.assist&&(r.drag||r.rally||r.manual)){
   show('shiftCue','Auto');
   if(r.t<0)hint=r.drag?(touch?'Hold Gas · Auto shift':'Hold W · Auto shift'):'Auto-gas · Auto shift';
   if(text==='Shift +'){text='';hint=''}
  }
  if(r.spur){text='';hint=''}
  if(r.yard){
   const y=r.yard;hint=r.spur?(y.t<4?'Drive to the car · Hold brake to reverse':'Find '+r.venue.site.marker):r.t<0?r.event.copy:r.clean===y.goals.length?(r.mode==='gym'?'Stop in the bay':'Return to the depot'):r.noteUntil>r.t?r.note:r.mode==='market'?'Collect pink drops in any order':'Gate '+(r.clean+1);
   $('travel').style.width=100*r.clean/y.goals.length+'%'
  }
  show('big',text);show('hint',hint)
 }
 function loop(now){
  if(state!=='race')return;
  let elapsed=Math.max(0,(now-prevTime)/1000);prevTime=now;
  if(preview){
   preview.t+=elapsed;
   if(preview.t>=Flyover.duration(r))endPreview();else drawPreview();
   schedule();return
  }
  // Count active wheel time only. Test drives never write to a career.
  if(!r.demo){
   const previous=save.playMs;
   playRemainder+=Math.min(elapsed,1)*1000;
   save.playMs+=Math.floor(playRemainder);playRemainder%=1;
   if(Math.floor(previous/30000)!==Math.floor(save.playMs/30000))persist()
  }
  if(elapsed>.055)slow++;else slow=Math.max(0,slow-1);
  if((save.quality||'adaptive')==='adaptive'&&slow>17&&quality>.65){quality*=.8;City.init($('scene'),quality);slow=0}
  let dt=Math.min(elapsed,.14),k=controls();
  for(let t=0;t<dt;t+=1/120)r.tick(Math.min(1/120,dt-t),k);
  for(let tag of r.cues)Sound.cue(tag);r.cues.length=0;Sound.mix(r);
  if(r.parked){discover();return}
  if(r.yard&&!$('road').classList.contains('yard')){clear();layout()}
  if(r.spur&&!r.yard&&!$('road').classList.contains('spur')){clear();$('road').classList.add('spur')}
  City.render(r,save,dt);if(!r.spur||r.yard)hud();
  if(r.done){finish();return}
  schedule()
 }
 function unlockMenu(){if(Sound.needsGesture())wake()}
 // Resolve button actions first so leaving or retrying cannot wake the old race.
 window.addEventListener('click',unlockMenu);
 window.addEventListener('keydown',unlockMenu);
 window.addEventListener('pointerdown',e=>{
  if(!e.target.closest?.('button,a,input,select,[role="button"]'))unlockMenu()
 });
 function restoreAudio(){
  Sound.menu(state==='launch'||state==='home');
  if(!document.hidden)unlockMenu()
 }
 document.addEventListener('visibilitychange',restoreAudio);
 window.addEventListener('pagehide',()=>Sound.background());
 window.addEventListener('pageshow',restoreAudio);
 Language.start(()=>{wake();launcher.boot();if(book.notice)toast(book.notice)})
})();
