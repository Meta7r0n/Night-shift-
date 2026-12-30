'use strict';
const Preferences=(()=>{
 const fields={
  Driving:[
   ['input','Controls',['auto','touch','keyboard']],
   ['auto','Touch auto-gas'],
   ['steering','Steering response',['standard','soft','sharp']],
   ['assist','Shift assist'],
   ['pace','Street rivals',['standard','relaxed','expert']],
   ['mph','Speed units',[false,true],['km/h','MPH']]
  ],
  Display:[
   ['quality','Graphics',['adaptive','low','medium','high']],
   ['cam','Chase camera',[0,1],['Close','Wide']],
   ['shake','Camera shake',[true,false]],
   ['still','Reduced motion'],
   ['hud','Race HUD',['full','compact']],
   ['map','Route preview']
  ],
  Audio:[
   ['audio','Game audio'],['masterVol','Master volume','slider'],['motorVol','Engine','slider'],
   ['effectsVol','Effects','slider'],['music','Music'],['musicVol','Music volume','slider']
  ],
  Help:[]
 };
 const tips={
  Driving:'Shift assist handles drag, rally and manual trials. You can still shift yourself. Rival pace affects street opponents only.',
  Display:'Adaptive graphics lower resolution during slow frames. Reduced motion stops the turntable, skips the intro and disables camera shake.',
  Audio:'Main Track plays across menus. Music volume also controls the race soundtrack.'
 };
 function mount(el,save,update,help,storage){
  el.innerHTML='<div class="preferenceTabs" role="group" aria-label="Options categories"></div><div class="preferenceBody"></div>';
  const tabs=el.firstChild,body=el.lastChild;
  function fill(tab){
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(tab===b.dataset.tab));
   body.replaceChildren();
   if(tab==='Help'){body.innerHTML=help;return}
   for(const [key,title,choices=[false,true],labels] of fields[tab]){
    const row=document.createElement('label');
    row.className='control';row.textContent=title;
    const slider=choices==='slider',field=document.createElement(slider?'input':'select');
    field.setAttribute('aria-label',title);
    if(slider){
     const output=document.createElement('output');
     field.type='range';field.min=0;field.max=100;field.step=5;field.value=save[key]??100;
     output.value=field.value+'%';
     field.oninput=()=>{save[key]=Number(field.value);output.value=field.value+'%';update(key)};
     row.append(field,output)
    }else{
     for(const [i,value] of choices.entries()){
      const text=labels?.[i]??(typeof value==='boolean'?value?'On':'Off':value[0].toUpperCase()+value.slice(1));
      field.add(new Option(text,String(i)))
     }
     const current=key==='still'?(save.still??matchMedia('(prefers-reduced-motion: reduce)').matches):save[key];
     field.selectedIndex=Math.max(0,choices.indexOf(current));
     field.onchange=()=>{save[key]=choices[field.selectedIndex];update(key)};
     row.append(field)
    }
    body.append(row)
   }
   const note=document.createElement('p');note.textContent=tips[tab];body.append(note)
  }
  for(const name of Object.keys(fields)){
   const b=document.createElement('button');b.dataset.tab=name;b.textContent=name;b.onclick=()=>fill(name);tabs.append(b)
  }
  fill('Driving');
  const line=document.createElement('div');line.className='dim';line.textContent=storage?'Saved in this browser':'Session only · storage unavailable';el.append(line)
 }
 function resolution(value){return {low:.6,medium:.8,high:1}[value]||1}
 // Draw the road in driver-relative coordinates, at most ten updates per second.
 function preview(canvas,r,enabled){
  canvas.hidden=!enabled||!!r.yard||!!r.spur||r.drag;
  if(canvas.hidden||r.mapStamp===Math.floor(r.t*10))return;
  r.mapStamp=Math.floor(r.t*10);
  const c=canvas.getContext('2d'),p=r.route.at(r.s),scale=r.garage?1.08:.5;
  c.clearRect(0,0,240,240);c.save();c.translate(120,167);
  c.rotate(-p.a);c.scale(scale,scale);
  c.beginPath();
  const end=Math.min(r.target,r.s+(r.garage?180:400));
  for(let d=Math.max(0,r.s-70);d<end+4;d+=4){
   const u=r.route.at(Math.min(end,d));c.lineTo(u.x-p.x,p.z-u.z)
  }
  c.lineCap='round';c.lineJoin='round';c.strokeStyle='#030818';c.lineWidth=18/scale;c.stroke();
  c.strokeStyle='#e8efff';c.lineWidth=8/scale;c.stroke();c.restore();
  c.beginPath();c.moveTo(120,141);c.lineTo(138,186);c.lineTo(120,179);c.lineTo(102,186);c.closePath();
  c.strokeStyle='#050916';c.lineWidth=6;c.stroke();c.fillStyle='#dcff38';c.fill()
 }
 return {mount,resolution,preview}
})();
