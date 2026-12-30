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
  ['Night clerk','01:43','flow',65,
   ['Aya','Number nine again. You two planning to share a seat?'],
   ['Ren','What’s on the board tonight, Aya?'],
   ['Aya','Four drift runs. Bronze on each buys your passage. Gold pays three grand. Mind my cones.']],
  ['Lights out','02:26','switch',590,
   ['Mika','I opened the envelope, Ren. There was a ferry ticket in there and a bill for a motor.'],
   ['Ren','There was a second ticket inside the bill.'],
   ['Mika','You folded it into the invoice?'],
   ['You','I’m going to let you two work this out while I finish the board.']],
  ['First sailing','03:58','razor',1060,
   ['Aya','Four stamps. You’re cleared for Summit. I’ve got one passenger berth and a freight allowance.'],
   ['Mika','Put the tool chest in freight. Ren, you’re riding with me.'],
   ['Ren','Check the glove box on the climb. Somebody left a pace book in there.'],
   ['You','Every corner on Summit Pass is marked. The last page has my plate number.']],
  ['The pencil marks','05:42','sprint',610,
   ['Ren','See the little squares beside the turns? Somebody used to time us from those pullouts.'],
   ['Mika','I know that pencil. Soft lead, sharpened with a gasket scraper.'],
   ['Nao','Channel nine is open, you know. And I can still hear you both arguing from halfway up the pass.'],
   ['You','Are you the one who wrote my plate down?']],
  ['Blind crest','06:03','loop',280,
   ['Nao','I wrote it at Bayside. You slowed down on the bridge to let a kid on a bicycle cross.'],
   ['You','He had my job. I wanted to see how fast he was.'],
   ['Nao','You looked past the next corner. Try that on Cedar Run. The trees tell you where the road goes before the arrows do.']],
  ['The empty column','06:36','drift',2890,
   ['Nao','Four stamps. Turn the book sideways.'],
   ['You','Two columns of times. The last six rows are blank on the right.'],
   ['Ren','That was Mika’s side. We got as far as Fuji and sold the car to cover the shop lease.'],
   ['Mika','I kept the keys. Dumbest thing I ever did.']],
  ['Spare key','20:17','loop',215,
   ['Mika','This key used to stick. You had to pull it back a hair to get the starter to turn.'],
   ['Nao','Ask the man on the ridge if it still does.'],
   ['Sol','Bring it over. I’ve been starting this thing with a screwdriver for six years.']],
  ['One set of lights','20:51','sprint',1230,
   ['You','How did you know it was their car?'],
   ['Sol','Someone stamped an M and an R into every wrench in the trunk. Even the jack handle.'],
   ['Sol','I kept the old gearing. You’ll hear me run out of revs on the long straight. That’s your window.']],
  ['A fair trade','21:26','drift',3830,
   ['Sol','That key still works. Tell me what I owe you.'],
   ['Mika','A place on the boat out of Shonan. For three of us.'],
   ['Sol','I can get you as far as the dock. Freight goes through June. She collects times.']],
  ['Low tide','17:12','sprint',730,
   ['June','Take a number. If you’re here for freight, it’s a six-week wait.'],
   ['You','Sol said you’d take a look at this book.'],
   ['June','My dad ruled those columns with the edge of his union card. Where did you find it?']],
  ['The dock league','17:40','loop',590,
   ['June','Night crews on both sides of the Pacific ran the same six rounds. The book went back and forth in the glove box.'],
   ['Ren','You still run it?'],
   ['June','We still have the trophy. It’s holding open the door to the dispatch office.']],
  ['Bill of lading','18:09','drift',3020,
   ['June','Three berths, one car, one chest. Somebody tell me why this box rattles.'],
   ['Ren','Too many sockets.'],
   ['Mika','One too few.'],
   ['June','See you in California. I want my name in that book before you get to Denver.']],
  ['Fog line','07:10','sprint',405,
   ['Aya','Morning from Pier 9. The feed just came in. All I can see is a tree.'],
   ['You','That’s a pretty accurate picture of the situation.'],
   ['Nao','Watch the gaps in the canopy. When the light cuts across both lanes, the next bend tightens.']],
  ['Paper trail','07:46','loop',640,
   ['Nao','I put your plate in the book because the last driver on a card gets to pick the next one.'],
   ['You','You were the last driver?'],
   ['Nao','For eleven years. I was beginning to think I’d have to leave it to that bicycle kid.']],
  ['The long way down','08:30','drift',2340,
   ['Mika','Nao just signed off on the forest. There’s still a torn stub between here and Denver.'],
   ['Ren','That’s where I pulled our entry out. I thought I could put the money back before you noticed.'],
   ['Mika','I noticed. We made rent that month. Hand me the tape.']],
  ['Coyote Wash','22:08','sprint',720,
   ['Sol','Pull in under the light. Your left headlamp’s pointing at the moon.'],
   ['You','Thought you were staying on the ridge.'],
   ['Sol','June shipped my car over as vintage machinery. I’m trying very hard not to take that personally.']],
  ['Heat soak','22:49','loop',390,
   ['Ren','That’s a long stretch of empty road after the turn. Everybody burns their bottle too early.'],
   ['Mika','Hold some for the last lap. Sol runs the straight wide so you’ll think the inside is open.'],
   ['Sol','You two finally agree on something and it’s how to beat me.']],
  ['Return address','23:32','drift',3430,
   ['Sol','Take the jack handle. I found something under the tape.'],
   ['You','A brass tag with a Denver address.'],
   ['Mika','That was the old night school. First place that ever let us use a lift.'],
   ['Ren','I wonder if the lights are still on.']],
  ['Open late','16:08','powder',245,
   ['June','The lift’s booked until midnight. Half the class is up here watching the race.'],
   ['Aya','So is the entire night shift at Pier 9. Somebody’s running a pool on how many times you touch the rail.'],
   ['You','What’d you put me down for?'],
   ['Aya','I have tremendous faith in you. Three.']],
  ['White pencil','16:44','loop',350,
   ['June','Two stamps left. I told the class I’d show them what a perfect lap looks like.'],
   ['You','Did you get one?'],
   ['June','No. I got a very good demonstration of how to catch a slide. They’ll probably use that more.']],
  ['An incoming call','17:19','divide',2780,
   ['Mika','You made it down Denver in one piece. Why is your phone lighting up?'],
   ['Aya','Number nine. Remember the other half of my board?'],
   ['You','The one you kept covered with a tarp?'],
   ['Aya','Tokyo Underground wants you back at Pier 9. Four After Hours events. Your name’s already on the gate.']],
  ['Tokyo Underground','00:09','roof',72,
   ['Ren','That tarp was hiding a whole starting grid.'],
   ['Aya','Roof Circuit, Neon Relay, Backspin and Last Ferry. Bring me bronze or better in all four.'],
   ['Mika','Your old times are still on the wall. Tonight you race for the title.']],
  ['Two to go','01:32','rise',540,
   ['Aya','Two stamps down. The ferry crew came up to watch.'],
   ['You','Who’s running the boat?'],
   ['Ren','Nobody. For once, they’re waiting for us.']],
  ['The next name','03:58','duel',1060,
   ['Aya','Forty stamps. Both columns full. Number nine, you’ve won the night league.'],
   ['Mika','The students brought the trophy over. Somebody welded a ten millimeter socket to the top.'],
   ['Ren','So that’s where it went.'],
   ['Nao','One line left. Who gets the book?'],
   ['You','Send it back to Bayside. There’s a kid doing deliveries who knows every corner in town.']]
 ];
 function available(save){
  const stage=Career.stage(save);
  return scenes.map((_,n)=>n).filter(n=>{
   const i=Math.floor(n/3),goals=Career.goals(save,i);
   return i<=stage&&goals.filter(g=>g.done).length>=n%3*goals.length/2
  })
 }
 function pending(save){return available(save).filter(n=>!(save.scenes&1<<n))}
 function play(ids,save,modal,finish,mark,credits){
  const $=id=>document.getElementById(id);
  let index=0,line=0;
  function next(){
   if(index===ids.length){
    if(ids.at(-1)!==scenes.length-1)return finish();
    const gold=[2,9].flatMap(i=>Career.goals(save,i)).filter(g=>g.rank===3).length;
    const finds=NS.sites.filter(site=>save.owned.includes(site.car)).length;
    modal('story','Night league <em>champion</em>',
     '<div class="wrapSheet"><b>10</b><div>Chapters cleared　10 / 10<br>Events won　40 / 40<br>Pier golds　'+gold+' / 8<br>Secret cars found　'+finds+' / 9</div></div>'+
     '<div id="script"><strong>Dispatch　 /　 Bayside</strong><p>Package received. The kid wants to know if the first race is downhill.</p></div>'+
     credits.button()+'<div class="sceneNav"><button id="skipScene">World map</button><button class="primary" id="advance">Replay ending</button></div>','Lobster Labz　 /　 NightShift');
    $('skipScene').onclick=finish;
    $('advance').onclick=()=>{index=ids.length-1;next()};
    $('skipScene').focus({preventScroll:true});credits.bind(true);return
   }
   const n=ids[index],i=Math.floor(n/3),area=Career.chapters[i];
   const [title,time,id,s,...lines]=scenes[n];
   $('shade').classList.remove('careerView');
   $('shade').classList.add('cinema');
   modal('story',title,'<div class="still"><canvas id="frame"></canvas><b>'+time+'　 /　 '+NS.venues.find(v=>v.id===area.venue).short+'</b></div><div id="script" aria-live="polite"></div><div class="sceneNav"><button id="skipScene">Skip scene</button><span id="lineNo"></span><button class="primary" id="advance"></button></div>','NightShift　 /　 Film '+String(n+1).padStart(2,'0')+' / '+scenes.length);
   const shot=new NS.Race(save.active,id,area.venue,save);
   shot.s=s;shot.t=12;shot.x=-1;shot.yaw=n%2?.13:-.09;
   shot.ai.forEach((a,j)=>{a.s=s+12+j*11;a.x=j%2?-2:2});
   City.init($('frame'),1);City.render(shot,save);
   function end(){
    mark(n);index++;line=0;next()
   }
   function show(){
    const [who,words]=lines[line];
    $('script').innerHTML='<strong>'+who+'</strong><p>'+words+'</p>';
    $('lineNo').textContent=(line+1)+' / '+lines.length;
    $('advance').textContent=line+1<lines.length?'Next ›':index+1<ids.length?'Continue ›':n===scenes.length-1?'Finish ›':'World map ›'
   }
   $('skipScene').onclick=end;
   $('advance').onclick=()=>++line===lines.length?end():show();
   show();$('advance').focus({preventScroll:true})
  }
  next()
 }
 return {play,pending,available,scenes}
})();
if(typeof module!=='undefined')module.exports=Story;
