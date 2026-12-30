'use strict';
// Previewing is read-only. Only the confirmation button writes a fitment.
const TuningBay=(()=>{
 const $=id=>document.getElementById(id),C=Career;
 const labels={paint:'Paint',decal:'Decals',livery:'Livery',rim:'Rims',lights:'Lights',wing:'Spoiler',engine:'Engine',exhaust:'Exhaust',tires:'Tires',brakes:'Brakes',suspension:'Dampers'};
 const views={rim:1.57,lights:2.83,wing:.84,exhaust:.52,decal:1.13,livery:-.92};
 const stats={speed:'Speed',accel:'Accel',grip:'Grip',braking:'Braking',stability:'Stability',shocks:'Shocks',offroad:'Dirt'};
 const money=n=>n.toLocaleString('en-US')+' CR';
 const markup=`<div class="bayGrid">
  <div class="booth">
   <div class="bayStrip"><b id="bank"></b><span id="tier"></span></div>
   <canvas id="sample" aria-label="Preview car. Drag to rotate."></canvas>
   <button id="rotateBuild" aria-label="Rotate car">↻　Drag to rotate</button>
   <div id="compare" aria-live="polite"></div>
  </div>
  <div class="parts">
   <div class="bayMode"><button id="visual">Style</button><button id="performance">Performance</button></div>
   <div id="slots"></div><div id="options"></div>
   <div id="quote"></div>
   <button class="primary" id="install"></button>
  </div>
 </div>`;
 function open(save,m,changed){
  let slot='paint',pick=0,angle=-2.32,preview,frame,drag;
  const canvas=$('sample');
  function draw(fast=false){
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>Chassis.showroom(canvas,preview,angle,fast,1.55))
  }
  function choose(i){
   pick=i;
   const current=C.model(save,m),item=C.catalog[slot][i],state=C.status(save,m,slot,i);
   preview=C.model(save,m,{[slot]:i});
   for(const b of $('options').children)b.setAttribute('aria-pressed',+b.dataset.part===i);
   const measurements=C.effects[slot]||{speed:0,accel:0,grip:0};
   $('compare').innerHTML=Object.keys(measurements).map(k=>{
    const diff=+(preview[k]-current[k]).toFixed(2);
    return '<div>'+stats[k]+'<b>'+preview[k]+(diff?'<small class="'+(diff<0?'loss':'')+'">'+(diff>0?'+':'')+diff+'</small>':'')+'</b></div>'
   }).join('');
   $('quote').textContent=item.name+' · '+(C.effects[slot]?'Performance':'Cosmetic only')+(item.pearl?' · Pearl':'');
   const ok=$('install');
   ok.disabled=!!state.reason||state.installed;
   ok.textContent=state.reason||(state.installed?'Installed':state.price?'Buy + fit · '+money(state.price):'Equip free');
   draw()
  }
  function show(slotName){
   slot=slotName;
   const tuned=!!C.upgrades[slot],items=C.catalog[slot];
   $('bank').textContent=money(save.credits);
   $('tier').textContent='Parts tier　'+save.chapter+' / 10';
   $('visual').setAttribute('aria-pressed',!tuned);
   $('performance').setAttribute('aria-pressed',tuned);
   $('slots').innerHTML=Object.keys(labels).filter(k=>!!C.upgrades[k]===tuned).map(k=>
    '<button aria-pressed="'+(k===slot)+'" data-slot="'+k+'">'+labels[k]+'</button>').join('');
   for(const b of $('slots').children)b.onclick=()=>{angle=views[b.dataset.slot]??-2.32;show(b.dataset.slot)};
   $('options').innerHTML=items.map((p,i)=>{
    const info=C.status(save,m,slot,i);
    const swatch=slot==='paint'?'<i class="'+(p.pearl?'pearl':'')+'" style="--paint:rgb('+(p.rgb||m.rgb).join(',')+')"></i>':'';
    const mark=info.installed?'Fitted':info.reason&&p.gate==='gold'?'All golds':info.reason&&p.gate==='story'?'Story':info.reason&&save.chapter<p.gate?'Ch. '+p.gate:info.price?money(info.price):'Free';
    return '<button data-part="'+i+'">'+swatch+(tuned&&i?'<small>S'+i+'</small>':'')+p.name+'<span>'+mark+'</span></button>'
   }).join('');
   for(const b of $('options').children)b.onclick=()=>choose(+b.dataset.part);
   const installed=save.builds[m.id]?.fit[slot]||0;
   choose(installed);
   $('options').scrollTop=$('options').children[installed].offsetTop-30
  }
  $('visual').onclick=()=>{angle=-2.32;show('paint')};
  $('performance').onclick=()=>{angle=2.37;show('engine')};
  $('install').onclick=()=>{
   if(!C.fit(save,m,slot,pick))return;
   changed();show(slot)
  };
  $('rotateBuild').onclick=()=>{angle+=Math.PI/4;draw()};
  canvas.onpointerdown=e=>{
   if(drag||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,angle}
  };
  canvas.onpointermove=e=>{
   if(drag&&e.pointerId===drag.id){angle=drag.angle+(e.clientX-drag.x)*6/canvas.clientWidth;draw(true)}
  };
  canvas.onlostpointercapture=()=>{drag=null;draw()};
  show('paint');
  const resize=()=>draw();
  window.addEventListener('resize',resize);
  return ()=>{window.removeEventListener('resize',resize);cancelAnimationFrame(frame)}
 }
 return {open,markup}
})();
