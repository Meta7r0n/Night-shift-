'use strict';
// Still frames use the player's car, current build and the actual roads.
const Story=(()=>{
 const scenes=[
  ['Last pickup','23:12','sprint',330,
   ['Mika','You’re late. I gave your delivery run to a kid on a bicycle.'],
   ['You','Then why’s my car on the starting sheet?'],
   ['Mika','The shop needs a spot on the Pier 9 ferry. One entry left. I put down my tool chest as the deposit.'],
   ['Mika','Four stamps from Bayside. Win the races, make the drift target. Bring me that card before sunrise.']],
  ['Carbon copy','23:39','drift',815,
   ['Ren','That blue stamp on your card. Where’d you get it?'],
   ['You','At the booth, same as everybody else.'],
   ['Ren','Look closer. The clerk stamped two cards with number 09. I’ve got the other one.']],
  ['One seat','00:04','loop',1440,
   ['Mika','The clerk says the second entry came in under our old shop name.'],
   ['You','Who else still uses that name?'],
   ['Mika','My brother. Follow the silver car to Midtown. If he stops, tell him I want my ten millimeter back.']],
  ['Under the tracks','00:21','sprint',460,
   ['Ren','You can stop flashing your lights. I know whose car that is. I welded the floor back into it.'],
   ['You','She wants her socket back.'],
   ['Ren','Still in the ashtray. Beat my station time and I’ll tell you why I signed us both up.']],
  ['The short shift','00:46','loop',355,
   ['Mika','Hear that little stumble in second? Ren always shifted early under the station.'],
   ['You','He’s saving the engine?'],
   ['Mika','He likes hearing the exhaust echo off the last pillar. Don’t let him distract you.']],
  ['Two signatures','01:18','drag',155,
   ['Ren','Read the back of the card. One slot per shop. Two drivers can qualify, but only one gets the wheel.'],
   ['You','You could’ve just asked for a race.'],
   ['Ren','I did. Three years ago. She never opened the envelope. Meet me on the roof.']],
  ['Night clerk','01:43','roof',65,
   ['Aya','Number nine again. You two planning to share a seat?'],
   ['Ren','Give us the full board, Aya. Both shifts.'],
   ['Aya','Eight events. Bronze across the board gets you through. Gold on one earns three grand in medal money. Mind my cones.']],
  ['Lights out','02:26','switch',590,
   ['Mika','I opened the envelope, Ren. There was a ferry ticket in there and a bill for a motor.'],
   ['Ren','There was a second ticket inside the bill.'],
   ['Mika','You folded it into the invoice?'],
   ['You','I’m going to let you two work this out while I finish the board.']],
  ['First sailing','03:58','duel',1060,
   ['Aya','Eight stamps. The wheel is yours. I’ve got one passenger berth and a freight allowance.'],
   ['Mika','Put the tool chest in freight. Ren, you’re riding with me.'],
   ['Ren','Check the glove box on the climb. Somebody left a pace book in there.'],
   ['You','Every corner on Summit Pass is marked. The last page has my plate number.']]
 ];
 function available(save){
  const stage=Career.stage(save);
  return scenes.map((_,n)=>n).filter(n=>{
   const i=Math.floor(n/3),goals=Career.goals(save,i);
   return i<=stage&&goals.filter(g=>g.done).length>=n%3*goals.length/2
  })
 }
 function pending(save){return available(save).filter(n=>!(save.scenes&1<<n))}
 function play(ids,save,modal,finish){
  const $=id=>document.getElementById(id);
  let index=0,line=0;
  function next(){
   if(index===ids.length)return finish();
   const n=ids[index],i=Math.floor(n/3),area=Career.chapters[i];
   const [title,time,id,s,...lines]=scenes[n];
   $('shade').classList.remove('careerView');
   $('shade').classList.add('cinema');
   modal('story',title,'<div class="still"><canvas id="frame"></canvas><b>'+time+'　 /　 '+NS.venues.find(v=>v.id===area.venue).short+'</b></div><div id="script" aria-live="polite"></div><div class="sceneNav"><button id="skipScene">Skip scene</button><span id="lineNo"></span><button class="primary" id="advance"></button></div>','NightShift　 /　 Film 0'+(n+1));
   const shot=new NS.Race(save.active,id,area.venue,save);
   shot.s=s;shot.t=12;shot.x=-1;shot.yaw=n%2?.13:-.09;
   shot.ai.forEach((a,j)=>{a.s=s+12+j*11;a.x=j%2?-2:2});
   City.init($('frame'),1);City.render(shot,save);
   function end(){
    index++;line=0;next()
   }
   function show(){
    const [who,words]=lines[line];
    $('script').innerHTML='<strong>'+who+'</strong><p>'+words+'</p>';
    $('lineNo').textContent=(line+1)+' / '+lines.length;
    $('advance').textContent=line+1<lines.length?'Next ›':index+1<ids.length?'Continue ›':'World map ›'
   }
   $('skipScene').onclick=end;
   $('advance').onclick=()=>++line===lines.length?end():show();
   show();$('advance').focus({preventScroll:true})
  }
  next()
 }
 return {play,pending,available}
})();
if(typeof module!=='undefined')module.exports=Story;
