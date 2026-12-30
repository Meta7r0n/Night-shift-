'use strict';
// A single storage transaction contains the three drivers and their checkpoints.
// The portable file contains just one driver, independent of its local slot.
const DriverSaves=(()=>{
 const game=typeof module==='undefined'?NS:require('./engine.js');
 const legacy='nightshift-gtr-v1',key='nightshift-drivers-v1',mirror=key+'-recovery';
 const format='nightshift-driver',version=1,maxBytes=256*1024;
 const eventKeys=new Set(game.venues.flatMap(v=>v.events.map(e=>e.key)));
 const integer=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 const car=id=>integer(id,game.models.length-1);
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const clone=x=>JSON.parse(JSON.stringify(x));
 function check(ok,msg='Invalid NightShift save. Choose another file.'){
  if(!ok)throw new Error(msg)
 }
 function nickname(name){
  check(typeof name==='string'&&name.trim()&&name.length<=18&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(name),'Enter a driver name of 1–18 characters.');
  return name.trim()
 }
 const options={
  input:['auto','touch','keyboard'],steering:['standard','soft','sharp'],pace:['standard','relaxed','expert'],
  hud:['full','compact'],quality:['adaptive','low','medium','high'],cam:[0,1]
 };
 const flags=['classicTheme','auto','music','audio','mph','assist','map','shake','still','creditsSeen'];
 const gains=['masterVol','musicVol','motorVol','effectsVol'];
 const dataKeys=new Set([...Object.keys(game.blank()),'prestige','venue','film','star','practicePier','pierMedals','scenes','legacyTrials','liveries','playMs',...flags,...gains,...Object.keys(options)]);
 function normalize(raw,old=false){
  check(object(raw)&&Array.isArray(raw.owned)&&(raw.owned.includes(2)||raw.prestige&&raw.owned.some(id=>game.lineage.some(m=>m.id===id)))&&car(raw.active)&&raw.owned.includes(raw.active));
  const s={...game.blank(),playMs:0};
  for(const [k,v] of Object.entries(raw)){
   if(dataKeys.has(k))s[k]=v;
   else check(old)
  }
  if(!old)for(const k of Object.keys(game.blank()))check(Object.hasOwn(raw,k));
  for(const k of ['owned','liveries']){
   if(k==='liveries'&&s[k]===undefined)continue;
   check(Array.isArray(s[k])&&s[k].every(car)&&new Set(s[k]).size===s[k].length)
  }
  for(const k of ['credits','finishes','keys','playMs'])check(integer(s[k]));
  check(integer(s.chapter,game.Career.chapters.length));
  if('prestige' in s)check(integer(s.prestige)&&s.prestige>0);
  if('film' in s)check(integer(s.film,game.films.length-1));
  if('star' in s)check(car(s.star)&&s.owned.includes(s.star)&&!game.models[s.star].secret);
  if('scenes' in s)check(integer(s.scenes,2**30-1));
  if('practicePier' in s){
   const night=game.venues.find(v=>v.id==='pier').events.filter(e=>e.afterHours);
   check(Array.isArray(s.practicePier)&&s.practicePier.length<=night.length&&s.practicePier.every(id=>night.some(e=>e.id===id&&s.wins?.[e.key])))
  }
  if('pierMedals' in s){
   const events=game.venues.find(v=>v.id==='pier').events;
   check(object(s.pierMedals)&&object(s.wins));
   for(const [id,rank] of Object.entries(s.pierMedals))
    check(events.some(e=>e.id===id)&&s.wins['pier/'+id]&&integer(rank,3)&&rank>0)
  }
  if(s.venue!==undefined)check(game.venues.some(v=>v.id===s.venue));
  for(const k of flags)if(k in s)check(typeof s[k]==='boolean');
  for(const k of gains)if(k in s)check(integer(s[k],100));
  for(const [k,list] of Object.entries(options))if(k in s)check(list.includes(s[k]));
  for(const k of ['records','wins','legacyTrials']){
   if(k==='legacyTrials'&&s[k]===undefined)continue;
   check(object(s[k]));
   for(const [ev,pb] of Object.entries(s[k])){
    check(eventKeys.has(ev));
    if(k==='wins'){check(integer(pb));continue}
    check(object(pb)&&Number.isFinite(pb.value)&&pb.value>=0&&car(pb.car));
    if('lap' in pb)check(Number.isFinite(pb.lap)&&pb.lap>=0);
    if(k==='legacyTrials')check(integer(pb.medal,3));
    s[k][ev]={value:pb.value,car:pb.car,...('lap' in pb?{lap:pb.lap}:{}),...(k==='legacyTrials'?{medal:pb.medal}:{})}
   }
  }
  check(object(s.builds));
  for(const [id,b] of Object.entries(s.builds)){
   check(String(+id)===id&&s.owned.includes(+id)&&game.Career.eligible(game.models[id]));
   check(object(b)&&Array.isArray(b.bought)&&object(b.fit)&&new Set(b.bought).size===b.bought.length);
   const valid=(slot,n)=>Object.hasOwn(game.Career.catalog,slot)&&integer(n,game.Career.catalog[slot].length-1);
   for(const part of b.bought){
    check(typeof part==='string'&&/^[a-z]+\/[1-9]\d*$/.test(part));
    const [slot,n]=part.split('/');check(valid(slot,+n))
   }
   for(const [slot,n] of Object.entries(b.fit))check(valid(slot,n)&&(!n||b.bought.includes(slot+'/'+n)));
   s.builds[id]={bought:b.bought,fit:b.fit}
  }
  game.migrate(s);game.progress(s);
  return s
 }
 function prestige(s,id){
  check(game.mastery(s).complete,'Finish every event at 100% first.');
  check(s.owned.includes(id)&&game.lineage.some(m=>m.id===id),'Pick an owned Lineage car.');
  const fresh=game.blank();
  fresh.prestige=(s.prestige||0)+1;
  fresh.owned=[id];fresh.active=id;
  if(s.builds[id])fresh.builds[id]=clone(s.builds[id]);
  for(const k of [...flags,...gains,...Object.keys(options),'playMs'])
   if(k!=='creditsSeen'&&k!=='classicTheme'&&k in s)fresh[k]=s[k];
  return normalize(fresh)
 }
 function driver(name,save=game.blank()){
  return {name:nickname(name),savedAt:Date.now(),save:normalize(save)}
 }
 function validate(d){
  check(object(d)&&integer(d.savedAt,8640000000000000));
  return {name:nickname(d.name),savedAt:d.savedAt,save:normalize(d.save)}
 }
 function parse(text){
  check(typeof text==='string'&&text.length<=maxBytes,'Save files must be under 256 KB.');
  let f;
  try{f=JSON.parse(text)}catch{throw new Error('Unreadable file. Choose a NightShift JSON save.')}
  check(f?.format===format);
  check(f.version===version,'Unsupported save version. Try a compatible game version.');
  return validate(f.driver)
 }
 function decode(text){
  const data=JSON.parse(text);
  check(data?.version===version&&integer(data.active,2)&&Array.isArray(data.slots)&&data.slots.length===3);
  data.slots=data.slots.map(slot=>slot===null?null:{
   current:validate(slot.current),backup:slot.backup===null?null:validate(slot.backup)
  });
  check(data.slots[data.active]);
  return data
 }
 function open(storage){
  let raw=null,data,warning='',blocked='',local=false;
  try{
   storage??=window.localStorage;
   raw=storage.getItem(key);
   const copy=storage.getItem(mirror);
   if(raw!==null||copy!==null){
    try{data=decode(raw)}
    catch{
     try{data=decode(copy);warning='Recovered your profiles from the safety copy.'}
     catch{blocked='Saved profiles unreadable. Originals preserved. Export before leaving.'}
    }
   }
   if(!data&&!blocked){
    const text=storage.getItem(legacy);
    if(text!==null){
     try{
      const previous=normalize(JSON.parse(text),true);
      data={version,active:0,slots:[{current:driver('Driver 1',previous),backup:null},null,null]};
      warning='Previous career restored in slot 1.'
     }catch{blocked='Previous save unreadable. Original preserved. Session only.'}
    }
   }
  }catch{blocked='Storage unavailable. Export your driver before leaving.'}
  data??={version,active:0,slots:[{current:driver('Driver 1'),backup:null},null,null]};
  function commit(next){
   data=next;local=false;
   if(blocked)return;
   const text=JSON.stringify(data);
   try{
    if(storage.getItem(key)!==raw){
     blocked='Profiles changed in another tab. Export your driver, then reload.';return
    }
    if(text!==raw)storage.setItem(key,text);
    raw=text;local=true;
    if(storage.getItem(mirror)!==text)storage.setItem(mirror,text)
   }catch{
    warning=local?'Safety copy unavailable. Export a backup.':'Storage full or unavailable. Export before leaving.'
   }
  }
  commit(data);
  function edit(index,current,backup,activate=false){
   check(integer(index,2));
   const slots=data.slots.slice();
   slots[index]={current,backup};
   commit({version,slots,active:activate?index:data.active})
  }
  const slot=()=>data.slots[data.active];
  return {
   get active(){return data.active},get slots(){return data.slots},get local(){return local},
   get notice(){return blocked||warning},get current(){return slot().current},
   changed(){try{return !blocked&&storage.getItem(key)!==raw}catch{return false}},
   save(save,manual=false){
    const current={name:slot().current.name,savedAt:Date.now(),save:clone(save)};
    edit(data.active,current,manual?clone(current):slot().backup)
   },
   restartCareer(id){
    check(local,'Reload a local save before restarting.');
    const previous=data,old=slot().current;
    const next=driver(old.name,prestige(old.save,id));
    edit(data.active,next,old);
    if(!local){data=previous;throw new Error(blocked||warning)}
   },
   rename(i,name){
    const s=data.slots[i];
    edit(i,{...s.current,name:nickname(name),savedAt:Date.now()},s.backup)
   },
   load(i){check(integer(i,2)&&data.slots[i]);commit({...data,active:i})},
   replace(i,incoming){
    const current=validate(clone(incoming));
    edit(i,{...current,savedAt:Date.now()},data.slots[i]?.current??null,true)
   },
   export(i){return JSON.stringify({format,version,driver:data.slots[i].current},null,2)}
  }
 }
 return {open,driver,parse,maxBytes,key,legacy,mirror}
})();
if(typeof module!=='undefined')module.exports=DriverSaves;
