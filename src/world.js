'use strict';
// A schematic atlas. Route previews in the event list use the actual
// centreline samples, independently of the territory markers on this chart.
function worldMap(save,initial,drive,garage,events,replay){
 const $=id=>document.getElementById(id);
 const areas=Career.chapters.map(ch=>NS.venues.find(v=>v.id===ch.venue));
 const points=[[340,374],[224,262],[366,152],[130,115],[90,374],[218,486],[597,115],[608,414],[714,244],[431,268]];
 const links=['M340 374 Q232 370 224 262','M224 262 Q258 156 366 152',
  'M366 152 C324 33 208 34 130 115','M130 115 C-12 231 176 272 90 374',
  'M90 374 Q111 485 218 486','M218 486 C487 643 460 185 597 115',
  'M597 115 C478 284 660 310 608 414','M608 414 Q744 376 714 244','M714 244 Q591 353 431 268'];
 const chart=$('chart'),panel=$('territory'),meter=$('worldCount');
 const coast='M-10 -10H467L452 50 426 64 422 94 399 103 428 142 402 165 413 186 386 213 357 202 330 239 340 265 369 254 387 302 383 326 415 333 378 374 411 410 370 437 345 420 306 446 278 438 256 494 201 540 143 516 114 527 86 492 42 528 -10 533Z M557 -10H810V610H687L666 554 629 524 603 476 559 451 545 403 519 382 514 342 535 329 518 289 544 264 525 221 543 194 529 164 551 139 534 110 547 79 535 54Z';
 // Nested contour lines with a separate road grid for the waterfront.
 let rings='';
 for(const [x,y,rx,ry,angle] of [[88,193,146,230,28],[176,451,173,103,34],[708,287,118,209,24],[606,88,120,155,-36],[734,478,145,93,45]]){
  for(let j=1;j<24;j++){
   const path=[];
   for(let i=0;i<76;i++){
    const t=i*Math.PI/38,r=j/18*(1+.09*Math.sin(3*t+j*.09)+.06*Math.cos(6*t)+.02*Math.sin(11*t));
    path.push((rx*r*Math.cos(t)).toFixed(1)+' '+(ry*r*Math.sin(t)).toFixed(1))
   }
   rings+='<path transform="translate('+x+' '+y+') rotate('+angle+')" d="M'+path.join('L')+'Z"/>'
  }
 }
 const done=Career.stage(save),percent=Career.completion(save);
 const gold=[2,9].flatMap(i=>Career.goals(save,i)).filter(g=>g.rank===3).length;
 meter.innerHTML='<b>'+percent+'% career</b><span>'+done+' / 10 cleared</span><span>'+gold+' / 8 Pier golds</span>';
 chart.innerHTML=`<svg viewBox="0 0 800 600" aria-hidden="true" preserveAspectRatio="none">
  <defs>
   <pattern id="streets" width="38" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
    <path d="M0 0H38V30H0Z M0 15H38 M10 0V15 M26 15V30" fill="none" stroke="#7192a0" stroke-width="1.6"/>
   </pattern>
   <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#83a8bc" opacity=".18"/></pattern>
   <clipPath id="land"><path d="${coast}"/></clipPath>
  </defs>
  <path d="${coast}" fill="#192f3a" stroke="#49828f" stroke-width="3"/>
  <g clip-path="url(#land)">
   <g fill="none" stroke="#4e7781" stroke-width="1.4" opacity=".54">${rings}</g>
   <path d="M192 170L416 76V427H304L171 279Z" fill="url(#streets)" opacity=".54"/>
   <path d="M217 105L310 265 180 399 290 494 M31 221L182 183 312 327 378 293 M590 13L751 279 622 421 754 485" stroke="#98afba" stroke-width="4" fill="none" opacity=".24"/>
  </g>
  <rect width="800" height="600" fill="url(#grid)"/>
  <g fill="#82b6c7" font-family="Text,sans-serif" font-weight="700" font-size="18" letter-spacing="4">
   <text x="28" y="37">JAPAN</text><text x="719" y="37">USA</text>
   <text transform="translate(470 345) rotate(-90)" text-anchor="middle" fill="#5796b0">PACIFIC</text>
  </g>
  ${links.map((d,i)=>'<path d="'+d+'" fill="none" stroke="#08121d" stroke-width="11"/><path d="'+d+'" fill="none" stroke="'+(i<done?'#dcff38':'#7f98ad')+'" stroke-width="4" '+(i===5||i===8||i>=done?'stroke-dasharray="10 8"':'')+'/>').join('')}
 </svg>`;
 const pins=points.map(([x,y],i)=>{
  const b=document.createElement('button');
  b.className='pin '+(i<done?'cleared':i===done?'open':'locked');
  b.style.left=x/8+'%';b.style.top=y/6+'%';
  b.innerHTML='<i>'+(i<done?'✓':i>done?'<svg aria-hidden="true"><use href="#lock"/></svg>':String(i+1).padStart(2,'0'))+'</i><strong>'+(i===9?'Tokyo':areas[i].short)+'</strong>';
  b.setAttribute('aria-label',(i===9?'Tokyo Underground':areas[i].name)+(i<done?' cleared':i>done?' locked':' current'));
  b.onclick=()=>{select(i);Sound.cue('select')};
  chart.append(b);return b
 });
 function select(i){
  const area=areas[i],ch=Career.chapters[i],locked=i>done,cleared=i<done;
  const goals=Career.goals(save,i),site=area.site,found=save.owned.includes(site.car);
  const rows=goals.map((g,j)=>{
   const e=area.events.find(e=>e.id===g.id);
   const status=g.done?'✓':locked?'–':'0'+(j+1);
   const label=e.label+(g.rank?(g.done?' · ':' · Practice ')+Career.metals[g.rank]:'');
   const rival=e.loop&&NS.league[area.id];
   const detail=rival?g.label+' · '+rival.name+' / '+NS.models[rival.car].nick:g.label;
   return '<button class="task '+(g.done?'passed':'')+'" data-run="'+g.id+'" '+(locked?'disabled':'')+'><i>'+status+'</i><span><b class="'+(g.rank===3?'gold':'')+'">'+label+'</b><small>'+detail+'</small></span><canvas width="132" height="78" aria-hidden="true"></canvas></button>'
  });
  const gate=locked?'Clear '+areas[i-1].short+' to enter':cleared?'Cleared · Reward claimed':goals.filter(g=>g.done).length+' / '+goals.length+' complete';
  panel.innerHTML='<div class="regionLine">'+String(i+1).padStart(2,'0')+' / '+gate+'</div><h3>'+(i===9?'Tokyo Underground':area.name)+'</h3>'+
   '<div class="prize">'+ch.reward+' · +'+ch.bonus.toLocaleString('en-US')+' CR</div>'+
   (!locked?'<button id="films">▶ Replay chapter scenes</button>':'')+
   (i===9&&cleared?'<button id="ending">★ Replay finale</button>':'')+
   (i===9?'<p>Pier 9 · After Hours. Earn four stamps after Denver to win the league.</p>':i===2?'<p>Drift Series · Return after Denver for After Hours.</p>':'')+
   (ch.venue==='pier'?'<p>Bronze passes each event. Medal bonuses total 250 CR for bronze, 1,000 for silver or 3,000 for gold. Upgrades pay the difference.</p>':'')+
   rows.join('')+'<div class="optional">Optional discovery</div>'+
   '<button class="task" id="worldSecret" '+(locked||!found?'disabled':'')+'><i>'+(found?'✓':'?')+'</i><span><b>'+(found?site.name+' · '+NS.models[site.car].nick:'???')+'</b><small>'+(found?'Open trials':'Find a hidden exit')+'</small></span></button>'+
   '<div id="worldActions"><button id="areaEvents" '+(locked?'disabled':'')+'>All events</button><button id="worldGarage">My garage</button></div>';
  pins.forEach((pin,n)=>pin.setAttribute('aria-pressed',n===i));
  panel.querySelectorAll('[data-run]').forEach(b=>{
   const e=area.events.find(e=>e.id===b.dataset.run);
   draw(b.querySelector('canvas'),e);
   b.onclick=()=>drive(area,e)
  });
  if($('ending'))$('ending').onclick=()=>replay(i,29);
  if($('films'))$('films').onclick=()=>replay(i);
  $('worldGarage').onclick=garage;
  $('areaEvents').onclick=()=>events(area,null,i);
  $('worldSecret').onclick=()=>events(NS.venues.find(v=>v.id===site.id));
  panel.scrollTop=0
 }
 function draw(canvas,e){
  const c=canvas.getContext('2d'),p=[];
  const end=e.laps?e.route.lap:e.length;
  for(let j=0;j<=140;j++)p.push(e.route.at(end*j/140));
  const x=p.map(a=>a.x),z=p.map(a=>a.z);
  const left=Math.min(...x),top=Math.max(...z),w=Math.max(...x)-left,h=top-Math.min(...z);
  const scale=Math.min(114/(w||1),62/(h||1));
  c.translate(66-scale*w/2,39-scale*h/2);
  c.lineWidth=4;c.strokeStyle='#a9c8d4';c.lineJoin='round';c.beginPath();
  p.forEach(a=>c.lineTo((a.x-left)*scale,(top-a.z)*scale));c.stroke();
  c.fillStyle='#dcff38';c.fillRect((p[0].x-left)*scale-5,(top-p[0].z)*scale-5,10,10)
 }
 select(initial)
}
