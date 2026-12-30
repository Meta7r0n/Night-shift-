'use strict';
function createStereo(save,wake){
 const $=id=>document.getElementById(id),panel=$('radio'),audio=new Audio(),list=$('songs');
 const tracks=[
  ['main','Intro & Garage',356],
  ['bay','Street',82],
  ['mid','Street',244],
  ['pier','Garage',91],
  ['summit','Mountain',196],
  ['fuji','Mountain',296],
  ['shore','Coast',149],
  ['woods','Forest',169],
  ['desert','Desert',170],
  ['trophy','Trophy Truck',444],
  ['denver','Snow',138],
  ['bonus','Bonus',216]
 ].map(([id,kind,length])=>[id,NS.venues.find(v=>v.id===id)?.name??(id==='main'?'Main Menu':'Original Menu'),kind,length]);
 const pad=n=>String(n).padStart(2,'0'),time=n=>Math.floor(n/60)+':'+pad(Math.floor(n%60));
 const seek=$('scrub'),vol=$('deckVol'),play=$('transport'),canvas=$('spectrum'),g=canvas.getContext('2d');
 const bins=new Uint8Array(512),peaks=new Float32Array(60);
 let current=-1,deck,random=false,repeat=false,mode=0,order=[],frame,last=0,resume=false;
 $('trackCount').textContent=tracks.length+' TRACKS';
 const rows=tracks.map(([,title,region,length],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span>'+pad(i+1)+'</span><div><b>'+title+'</b><small>'+region+'</small></div><time>'+time(length)+'</time>';
  b.onclick=()=>{order=[];select(i)};list.append(b);return b
 });
 function progress(){
  if(current<0)return;
  const duration=Number.isFinite(audio.duration)?audio.duration:tracks[current][3];
  seek.max=duration;seek.value=audio.currentTime;
  seek.style.setProperty('--played',100*audio.currentTime/duration+'%');
  $('clock').textContent=time(audio.currentTime)+' / '+time(duration)
 }
 function status(msg){
  const playing=!audio.paused&&!audio.ended;
  $('deckState').textContent=msg;
  play.setAttribute('aria-label',playing?'Pause':'Play');
  $('playSymbol').setAttribute('d',playing?'M5 3h5v18H5zM14 3h5v18h-5z':'M5 3v18l16-9z')
 }
 function start(){
  if(!panel.open||document.hidden)return;
  if(!save.audio||!save.music||save.masterVol===0||save.musicVol===0){status('CHECK AUDIO OPTIONS');return}
  wake();
  if(!deck){status('AUDIO OFF');return}
  audio.play().catch(err=>{if(err.name!=='AbortError')status('PRESS PLAY')})
 }
 function select(i){
  current=i;
  const [id,title]=tracks[i];
  rows.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
  $('counter').textContent='TRK '+pad(i+1);
  $('nowPlaying').textContent=title;
  audio.src=$(id+'Track').src;
  progress();status('LOADING');start()
 }
 function step(delta){
  if(random){
   if(!order.length){
    order=tracks.map((_,i)=>i).filter(i=>i!==current);
    for(let i=order.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));
     [order[i],order[j]]=[order[j],order[i]]
    }
    order.unshift(current)
   }
  }else order=tracks.map((_,i)=>i);
  select(order[(order.indexOf(current)+delta+order.length)%order.length])
 }
 audio.onended=()=>{if(!panel.open)return;if(repeat){audio.currentTime=0;start()}else step(1)};
 audio.onplaying=()=>status('PLAY');
 audio.onpause=()=>status('PAUSE');
 audio.onwaiting=()=>status('LOADING');
 audio.onerror=()=>status('TRACK ERROR');
 audio.ontimeupdate=audio.onloadedmetadata=progress;
 seek.oninput=()=>{if(audio.readyState){audio.currentTime=+seek.value;progress()}};
 play.onclick=()=>audio.paused?start():audio.pause();
 $('nextSong').onclick=()=>step(1);$('prevSong').onclick=()=>step(-1);
 $('shuffle').onclick=e=>{random=!random;order=[];e.currentTarget.setAttribute('aria-pressed',String(random))};
 $('repeat').onclick=e=>{repeat=!repeat;e.currentTarget.setAttribute('aria-pressed',String(repeat))};
 $('disp').onclick=()=>{mode=(mode+1)%3};
 function volume(value){
  vol.value=Math.round(NS.clamp(value,0,100));
  $('volumeRead').textContent=pad(vol.value);
  $('dial').style.setProperty('--angle',(+vol.value*2.7-135)+'deg');
  if(deck)deck.gain.value=vol.value/100
 }
 vol.oninput=()=>volume(+vol.value);
 function turn(e){
  const b=vol.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  if(Math.hypot(x,y)>b.width*.14)volume(50+Math.atan2(x,-y)*180/Math.PI/2.7)
 }
 vol.onpointerdown=e=>{e.preventDefault();vol.focus();vol.setPointerCapture(e.pointerId);turn(e)};
 vol.onpointermove=e=>{if(vol.hasPointerCapture(e.pointerId))turn(e)};
 vol.onwheel=e=>{e.preventDefault();volume(+vol.value-Math.sign(e.deltaY)*3)};
 function draw(now){
  if(!panel.open)return;
  frame=requestAnimationFrame(draw);
  if(now-last<42||!deck)return;
  last=now;g.clearRect(0,0,720,78);
  if(mode===2||save.still||save.still==null&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(mode===1){
   deck.meter.getByteTimeDomainData(bins);g.strokeStyle='#a4fbff';g.lineWidth=3;g.beginPath();
   bins.forEach((v,i)=>g.lineTo(i*720/511,39+(v-128)*.42));g.stroke();return
  }
  deck.meter.getByteFrequencyData(bins);
  for(let i=0;i<60;i++){
   const v=Math.round(bins[Math.floor(1.105**i)]/255*12);
   peaks[i]=Math.max(v,peaks[i]-.35);
   g.fillStyle='#48ccff';
   for(let j=0;j<v;j++)g.fillRect(12*i,74-6*j,9,4);
   g.fillStyle='#d7ffff';g.fillRect(12*i,74-6*Math.ceil(peaks[i]),9,3)
  }
 }
 function suspend(){if(panel.open&&!audio.paused){resume=true;audio.pause()}}
 function restore(){if(panel.open&&resume&&!document.hidden){resume=false;start()}}
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():restore());
 window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',restore);
 $('radioExit').onclick=()=>panel.close();
 panel.onclose=()=>{
  cancelAnimationFrame(frame);resume=false;audio.pause();Sound.stereo(false);
  document.querySelector('[data-open="radio"]').focus({preventScroll:true})
 };
 panel.onkeydown=e=>{
  if(e.target.tagName==='INPUT'||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();step(e.code==='ArrowLeft'?-1:1)}
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)play.click()}
 };
 return {titles:tracks.map(t=>t[1]),open(){
  panel.showModal();deck=Sound.stereo(true,audio);volume(+vol.value);
  if(current<0)select(0);else start();
  frame=requestAnimationFrame(draw)
 }}
}
