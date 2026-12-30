'use strict';
// The launcher never equips a car or changes a career venue.
function createLauncher({save,built,wake,open,isTouch,opening}){
 const $=id=>document.getElementById(id),root=$('launch'),buttons=[...document.querySelectorAll('[data-open]')];
 const fleet=NS.demoCars,routes=NS.demoRoutes;
 const studio=document.querySelector('#studio img');
 $('dock').src=studio.src;
 const reel=createIntro($('intro'),$('reel'),studio,finishIntro);
 $('wideScreen').hidden=$('full').hidden;$('wideScreen').onclick=()=>$('full').click();
 let screen,index=0,car=0,route=routes[0],frame,stamp=0,angle=-2.385;
 const quiet=()=>save.still??matchMedia('(prefers-reduced-motion: reduce)').matches;
 const vehicle=()=>{
  if(screen==='test')return NS.models[fleet[car]];
  const active=built(save.active);
  return screen==='title'&&active.make==='Subaru'?NS.models.find(m=>m.file==='r34'):active
 };
 function spin(now){
  if(root.hidden||root.inert||document.hidden||$('radio').open)return;
  if(!stamp||now-stamp>=70){
   if(stamp)angle+=Math.min(125,now-stamp)*.00019;
   stamp=now;
   Chassis.showroom($('displayCar'),vehicle(),angle,!quiet(),1.25)
  }
  if(!quiet()&&$('intro').hidden)frame=requestAnimationFrame(spin)
 }
 function redraw(){
  cancelAnimationFrame(frame);stamp=0;
  if(!root.hidden)frame=requestAnimationFrame(spin)
 }
 $('radio').addEventListener('close',redraw);
 window.addEventListener('resize',redraw);
 document.addEventListener('visibilitychange',redraw);
 function select(n){
  index=(n+buttons.length)%buttons.length;
  buttons.forEach((b,i)=>b.classList.toggle('active',i===index))
 }
 function demo(){
  const m=vehicle(),v=NS.venues.find(v=>v.id===route);
  $('fleetCount').textContent='Stock lineup   /   0'+(car+1)+' of 0'+fleet.length;
  $('demoName').textContent=m.nick;
  $('demoSpec').textContent=m.year+' · '+m.drive+' · '+m.gears+' gears · '+m.speed+'/10 speed';
  for(const b of $('testRoutes').children)b.setAttribute('aria-pressed',String(b.dataset.course===route));
  $('goDemo').firstChild.nodeValue='Drive  /  '+(v.events[0].length/1000).toFixed(2)+' km';
  label()
 }
 function label(){
  const m=vehicle();
  $('carTag').textContent=m.year+'   /   '+m.make+' '+m.nick+(m.trim&&!m.nick.includes(m.trim)?' '+m.trim:'');
  $('displayCar').setAttribute('aria-label',$('carTag').textContent)
 }
 function show(next){
  screen=next;root.dataset.screen=screen;root.hidden=false;
  root.querySelector('.startWords').hidden=screen!=='title';
  $('profiles').hidden=screen!=='menu';
  $('launchNav').hidden=screen!=='menu';$('demoPanel').hidden=screen!=='test';
  $('ignition').firstChild.nodeValue=isTouch()?'Tap to start ':'Press Start ';
  $('careerText').textContent=Career.stage(save)===Career.chapters.length?'Replay Career':Career.stage(save)||save.finishes?'Continue Career':'Start Career';
  $('balance').textContent=next==='menu'?Career.stage(save)+'/10  ·  '+save.credits.toLocaleString('en-US')+' CR':'';
  if(next==='test')demo();else label();
  select(index);angle=-2.385;redraw()
 }
 function finishIntro(){
  reel.stop();$('intro').hidden=true;$('introAudio').hidden=true;
  for(const child of root.children)child.inert=false;
  show('title')
 }
 function intro(){
  root.hidden=false;
  for(const child of root.children)child.inert=child!==$('intro')&&child!==$('introAudio');
  show('title');$('intro').hidden=false;wake();reel.play(quiet(),opening())
 }
 function tone(){wake();Sound.cue('select')}
 $('introAudio').onclick=wake;
 $('intro').onclick=()=>{tone();finishIntro()};
 $('replayIntro').onclick=()=>open('films');
 $('ignition').onclick=()=>{tone();show('menu')};
 $('credits').onclick=()=>open('credits');
 buttons.forEach((b,i)=>{
  b.onfocus=b.onpointerenter=()=>select(i);
  b.onclick=()=>{select(i);tone();if(b.dataset.open==='test')show('test');else open(b.dataset.open)}
 });
 $('toMenu').onclick=()=>{tone();show('menu')};
 $('goDemo').onclick=()=>open('drive',fleet[car],route);
 function step(n){car=(car+n+fleet.length)%fleet.length;angle=-2.385;demo();redraw();tone()}
 $('prevDemo').onclick=()=>step(-1);$('nextDemo').onclick=()=>step(1);
 for(const id of routes){
  const v=NS.venues.find(v=>v.id===id),b=document.createElement('button');
  b.dataset.course=id;b.textContent=v.short;b.onclick=()=>{route=id;demo();tone()};
  $('testRoutes').append(b)
 }
 function key(e){
  const k=e.code,enter=k==='Enter'||k==='Space';
  if(!$('intro').hidden){
   if(enter&&e.target===$('introAudio'))return;
   if(enter||k==='Escape'){e.preventDefault();if(!e.repeat)$('intro').click()}
   return
  }
  if(k==='Escape'){
   if(!e.repeat)show(screen==='test'?'menu':'title');
   return
  }
  if(screen==='menu'&&['ArrowUp','ArrowDown'].includes(k)){
   e.preventDefault();select(index+(k==='ArrowUp'?-1:1));buttons[index].focus();return
  }
  if(screen==='test'&&['ArrowLeft','ArrowRight'].includes(k)){
   e.preventDefault();step(k==='ArrowLeft'?-1:1);return
  }
  if(enter&&!document.activeElement.matches('button')){
   e.preventDefault();if(!e.repeat)(screen==='test'?$('goDemo'):screen==='menu'?buttons[index]:$('ignition')).click()
  }
 }
 return {intro,show,key,redraw,boot(){if(quiet())finishIntro();else intro()},hide(){root.hidden=true;cancelAnimationFrame(frame)}}
}
