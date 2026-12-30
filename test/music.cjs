'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),NS=require('../src/engine.js');
function player(){
 const events={};
 return {paused:true,currentTime:0,addEventListener(type,fn){(events[type]??=[]).push(fn)},emit(type){for(const fn of events[type]??[])fn()},plays:0,play(){this.plays++;this.paused=false;return Promise.resolve()},pause(){this.paused=true}}
}
const doc={classicTrack:player(),mainTrack:player(),bayTrack:player(),midTrack:player(),denverTrack:player(),pierTrack:player(),summitTrack:player(),fujiTrack:player(),shoreTrack:player(),woodsTrack:player(),desertTrack:player(),trophyTrack:player(),intro:{hidden:true},introAudio:{}};
let notes=0;
const param={setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
const node=()=>({connect(){},disconnect(){},start(){},stop(){},gain:param,Q:param,frequency:param});
class AudioContext{
 state='running';currentTime=0;sampleRate=10;addEventListener(){}
 sources=new Set();
 createMediaElementSource(el){
  assert.ok(!this.sources.has(el),'Duplicate media source');
  this.sources.add(el);return {connect(output){el.output=output.gain}}
 }
 createAnalyser=node;createGain(){return {...node(),gain:{...param}}}createDynamicsCompressor=node;createBiquadFilter=node;createBufferSource=node;
 createBuffer(){return {getChannelData:()=>[]}}
 createOscillator(){notes++;return node()}
}
const Sound=vm.runInNewContext(fs.readFileSync('src/audio.js','utf8')+';Sound',{NS,setInterval,clearInterval,window:{AudioContext},document:{get hidden(){return doc.hidden},getElementById:id=>doc[id]}});
const {mainTrack:main,bayTrack:bay,midTrack:mid,denverTrack:denver,pierTrack:pier,summitTrack:summit,fujiTrack:fuji,shoreTrack:shore,woodsTrack:woods,desertTrack:desert,trophyTrack:trophy}=doc;
Sound.wake(true,true);assert.ok(!main.paused&&bay.paused);
main.currentTime=33;
for(let i=0;i<10;i++){Sound.menu(true);Sound.wake(true,true)}
assert.equal(main.plays,1);
const profile={...NS.blank(),classicTheme:true};
Sound.wake(true,true,profile);assert.ok(doc.classicTrack.paused);
profile.owned.push(...NS.sites.map(s=>s.car));
Sound.wake(true,true,profile);assert.ok(main.paused&&!doc.classicTrack.paused);
Sound.wake(true,true,NS.blank());assert.ok(doc.classicTrack.paused&&!main.paused);
const parents={rally:'woods',trophy:'trophy',stop:'bay',market:'mid',gym:'pier',hill:'summit',pursuit:'fuji',tide:'shore',frost:'denver',era:'bay'};
for(const v of NS.venues)for(const e of v.events){
 const r=new NS.Race(2,e.id,v.id),song={bay,mid,pier,summit,fuji,shore,woods,desert,denver,trophy}[v.secret?parents[v.id]:v.id],old=notes;
 assert.ok(song,e.key);
 Sound.prepare(v);assert.equal(song.preload,'auto');assert.ok(song.paused);
 Sound.menu(false);Sound.reset(r);Sound.mix(r);
 assert.ok(main.paused);assert.equal(bay.paused,song!==bay,e.key);
 assert.equal(trophy.paused,song!==trophy,e.key);
 assert.equal(desert.paused,song!==desert,e.key);
 assert.equal(woods.paused,song!==woods,e.key);
 assert.equal(shore.paused,song!==shore,e.key);
 assert.equal(fuji.paused,song!==fuji,e.key);
 assert.equal(summit.paused,song!==summit,e.key);
 assert.equal(pier.paused,song!==pier,e.key);
 assert.equal(denver.paused,song!==denver,e.key);
 assert.equal(mid.paused,song!==mid,e.key);assert.equal(notes===old,!!song,e.key);
 if(song){
  const count=song.plays;song.currentTime=15;
  Sound.mix(null);Sound.wake(true,true);Sound.mix(r);Sound.mix(null);
  assert.ok(!song.paused);assert.equal(song.plays,count);
  if(v.id==='pier'){
   for(let j=0;j<5;j++){
    Sound.reset(new NS.Race(2,e.id,v.id),true);
    assert.equal(song.plays,count);assert.equal(song.currentTime,15);assert.ok(!song.paused)
   }
   Sound.reset(new NS.Race(2,v.events.find(o=>o.id!==e.id).id,v.id),true);
   assert.equal(song.currentTime,0)
  }
  Sound.reset(r);assert.equal(song.currentTime,0);assert.ok(!song.paused);
  song.currentTime=7;doc.hidden=true;Sound.menu(false);assert.ok(song.paused);
  doc.hidden=false;Sound.menu(false);assert.ok(!song.paused);
  Sound.wake(true,false);assert.ok(song.paused);Sound.wake(true,true);assert.equal(song.currentTime,7)
 }
 Sound.menu(true);assert.equal(song.currentTime,0,e.key);assert.ok(!main.paused&&bay.paused&&denver.paused&&mid.paused&&pier.paused&&summit.paused&&fuji.paused&&shore.paused&&woods.paused&&desert.paused&&trophy.paused);assert.equal(main.currentTime,33)
}
console.log('Event music, results, pause, background, retry, menu and mute passed');
const deck=player();
for(let i=0;i<2;i++){
 Sound.stereo(true,deck);
 assert.ok(main.paused);
 Sound.menu(true);Sound.wake(true,true);
 assert.ok(main.paused);
 Sound.stereo(false);
 assert.ok(!main.paused);
 assert.equal(main.currentTime,33);
}
console.log('Tune In menu handoff and reopening passed');
const elements={},rows=[],stream=player();
function button(){return {style:{setProperty(){}},setAttribute(){},focus(){},append(b){rows.push(b)},getContext(){},showModal(){this.open=true},close(){this.open=false;this.onclose()}}}
const document={addEventListener(){},createElement:button,querySelector:button,getElementById(id){return elements[id]??={...button(),src:id}}};
const radio=vm.runInNewContext(fs.readFileSync('src/radio.js','utf8')+';createStereo',{
 NS,Sound,document,Audio:function(){return stream},window:{addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){}
})({audio:true,music:true},()=>Sound.wake(true,true));
radio.open();
assert.equal(rows.length,12);
for(const id of ['main','bay','mid','pier','summit','fuji','shore','woods','desert','trophy','denver','bonus']){
 assert.equal(elements.nowPlaying.textContent,NS.venues.find(v=>v.id===id)?.name??(id==='main'?'Main Menu':'Original Menu'));
 assert.equal(stream.src,id+'Track');stream.onended()
}
assert.equal(stream.src,'mainTrack');
elements.shuffle.onclick({currentTarget:elements.shuffle});
const played=new Set();
for(let i=0;i<12;i++){played.add(stream.src);stream.onended()}
assert.equal(played.size,12);
elements.repeat.onclick({currentTarget:elements.repeat});
stream.currentTime=20;stream.onended();
assert.equal(stream.src,'mainTrack');assert.equal(stream.currentTime,0);
elements.radioExit.onclick();
assert.ok(stream.paused&&!main.paused);
console.log('Playlist, wraparound, shuffle, repeat and close passed');
Sound.film(true);Sound.wake(true,true);assert.ok(main.paused);
Sound.film(false);assert.ok(!main.paused);
Sound.menu(false);Sound.reset(new NS.Race(2,'flow','pier'));
pier.currentTime=42;Sound.film(true);assert.ok(pier.paused);
Sound.film(false);assert.ok(!pier.paused);assert.equal(pier.currentTime,42);
console.log('End credits suspend and restore race and menu tracks.');
async function transitions(){
 const ride=id=>({venue:NS.venues.find(v=>v.id===id)});
 Sound.menu(true);
 assert.equal(pier.output.value,0);
 assert.equal(pier.currentTime,0);
 assert.equal(main.output.value,1);
 Sound.reset(ride('trophy'));
 assert.equal(main.output.value,0);
 assert.equal(trophy.output.value,1);
 trophy.currentTime=88;
 trophy.seeking=true;
 Sound.reset(ride('trophy'));
 await Promise.resolve();
 assert.equal(trophy.currentTime,0);
 trophy.emit('playing');
 assert.equal(trophy.output.value,0);
 trophy.seeking=false;trophy.emit('seeked');
 assert.equal(trophy.output.value,1);
 Sound.reset(ride('desert'));
 trophy.emit('playing');trophy.emit('seeked');
 assert.equal(trophy.output.value,0);
 assert.equal(desert.output.value,1);
 // A delayed play rejection from an earlier run must not kill its retry.
 let reject;
 const play=bay.play;
 bay.play=function(){this.paused=false;return new Promise((_,fail)=>{reject=fail})};
 Sound.reset(ride('bay'));
 bay.play=play;
 Sound.reset(ride('stop'));
 reject({name:'NotSupportedError'});
 await Promise.resolve();
 assert.equal(bay.output.value,1);
 assert.ok(!bay.paused);
 Sound.endRace();Sound.menu(true);
 bay.emit('playing');
 assert.equal(bay.output.value,0);
 assert.equal(main.output.value,1);
 assert.equal(main.currentTime,33);
 console.log('Exit, pending rewind, stale events and shared-track retry passed')
}
transitions().catch(error=>{console.error(error);process.exit(1)});
