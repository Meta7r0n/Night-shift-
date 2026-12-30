'use strict';
// Recheck the current driver at playback time. Never fetch the movie on launch.
function createCredits(save,persist){
 const $=id=>document.getElementById(id);
 const panel=$('goldCinema'),movie=$('goldMovie'),play=$('startFilm');
 function button(){
  return Career.creditsUnlocked(save)?
   '<button class="mission" id="watchCredits"><b>★ Pier 9 · 8/8 gold</b><span>Watch end credits ›</span></button>':''
 }
 function start(){
  play.hidden=true;
  movie.play().catch(error=>{
   if(!panel.open||error.name==='AbortError')return;
   play.textContent=movie.error?'Retry credits':'Play credits';
   play.hidden=false
  })
 }
 function open(){
  if(panel.open||!Career.creditsUnlocked(save))return;
  Sound.film(true);
  panel.showModal();
  movie.muted=!save.audio||!save.music||save.masterVol===0||save.musicVol===0;
  movie.volume=(save.masterVol??100)*(save.musicVol??100)/10000;
  movie.src='assets/night-league.mp4';
  start()
 }
 function bind(premiere=false){
  const link=$('watchCredits');
  if(!link)return;
  link.onclick=open;
  if(premiere&&!save.creditsSeen)open()
 }
 play.onclick=()=>{if(movie.error)movie.load();start()};
 $('leaveFilm').onclick=()=>panel.close();
 movie.onplaying=()=>{
  play.hidden=true;
  if(panel.open&&!save.creditsSeen){save.creditsSeen=true;persist()}
 };
 movie.onended=()=>panel.close();
 movie.onerror=()=>{if(panel.open){play.textContent='Retry credits';play.hidden=false}};
 panel.onclose=()=>{
  movie.pause();movie.removeAttribute('src');movie.load();Sound.film(false)
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&panel.open)movie.pause()});
 return {button,bind}
}
