'use strict';
function driverPanel({book,modal,exit,activate,manual,restart=false}){
 const $=id=>document.getElementById(id);
 let index=book.active;
 $('shade').classList.add('driverView');
 modal('drivers','Driver <em>profiles</em>','<div id="driverDesk"></div>','NightShift  /  Save game',exit);
 const desk=$('driverDesk');
 const current=()=>book.slots[index]?.current;
 const selected=()=>book.active===index;
 const date=ms=>new Date(ms).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 const pct=s=>Career.completion(s);
 const clock=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
 function node(parent,tag,text,css){
  const el=document.createElement(tag);el.textContent=text;
  if(css)el.className=css;
  parent.append(el);return el
 }
 function button(parent,label,click,css){
  const b=node(parent,'button',label,css);b.type='button';b.onclick=click;return b
 }
 function feedback(message){
  const line=$('driveStatus');line.textContent=message;
  line.classList.toggle('warn',!book.local||book.changed())
 }
 function base(){
  $('sheet').scrollTop=0;
  desk.innerHTML='<div id="slotList" role="group" aria-label="Career slots"></div><div id="driverPage"></div><div id="driveStatus" role="status"></div>';
  book.slots.forEach((slot,i)=>{
   const b=button($('slotList'),'',()=>{index=i;render();$('slotList').children[i].focus({preventScroll:true})});
   b.setAttribute('aria-pressed',i===index);
   node(b,'span','Slot 0'+(i+1)+(i===book.active?' • Active':''));
   node(b,'strong',slot?slot.current.name:'+ New')
  });
  feedback(book.changed()?'Profiles changed elsewhere. Export before reloading.':!book.local?book.notice:'Autosave on • This browser only');
  return $('driverPage')
 }
 function summary(page,d){
  const s=d.save,m=NS.models[s.active],info=node(page,'div','','driverStats');
  const art=node(info,'div','','driverArt'),canvas=node(art,'canvas','');
  canvas.setAttribute('aria-hidden','true');
  const model=Career.model(s,{...m,gold:s.liveries.includes(m.id)?NS.sites.find(site=>site.car===m.id)?.marker:''});
  const caption=node(art,'b',m.year+'  /  '+m.make+' '+m.nick);
  caption.title=caption.textContent;
  const stats=node(info,'div','','driverData');
  node(stats,'strong',d.name+(s.prestige?' · Prestige '+s.prestige:''));
  node(stats,'span','Career '+pct(s)+'%  ·  '+Career.stage(s)+' / '+Career.chapters.length+' chapters');
  const meter=node(stats,'div','','driverMeter');
  node(meter,'div','').style.width=pct(s)+'%';
  const parts=Object.values(s.builds).reduce((n,b)=>n+b.bought.length,0);
  node(stats,'span',s.owned.length+' / '+NS.models.length+' cars  ·  '+parts+' parts  ·  '+s.keys+' keys');
  node(stats,'span',s.credits.toLocaleString('en-US')+' CR  ·  '+s.finishes+(s.finishes===1?' finish':' finishes'));
  node(stats,'span','Playtime  '+clock(s.playMs));
  node(page,'div','Saved '+date(d.savedAt)+'  ·  '+NS.sites.filter(site=>s.owned.includes(site.car)).length+' / '+NS.sites.length+' secrets found','slotDate');
  Chassis.showroom(canvas,model,-2.29,false,1.28)
 }
 function done(message){
  activate();
  exit(book.local?message:'Session only. Export before leaving.')
 }
 function confirm(d,from){
  const page=base(),old=current();
  node(page,'h3',from+' in slot 0'+(index+1)+'?');
  summary(page,d);
  node(page,'p',old?'Replaces '+old.name+' ('+pct(old.save)+'%). Their current save becomes the recovery copy, replacing any earlier checkpoint.':'This driver will be active when you return to the main menu.');
  const row=node(page,'div','','driverActions');
  button(row,old?'Replace & load':'Load driver',()=>{book.replace(index,d);done('Loaded '+d.name)},'drivePrimary');
  button(row,'Cancel',()=>render()).focus({preventScroll:true})
 }
 function restartCareer(){
  const s=current().save,page=base();
  node(page,'h3','Prestige '+((s.prestige||0)+1)+' · Keep one Lineage build');
  node(page,'p','Restart at Bayside with 1,200 CR and 6% faster rivals. Keep the chosen car and all its purchased parts. Champion cosmetics and gold paint stay available.');
  node(page,'p','Other cars, keys, scores, story, discoveries and intro unlocks reset. Your completed career replaces the previous recovery copy.');
  const row=node(page,'div','','driverActions');
  for(const m of NS.lineage.filter(m=>s.owned.includes(m.id))){
   button(row,m.year+' · '+m.nick+' · '+(s.builds[m.id]?.bought.length||0)+' parts',()=>{
    const review=base();
    node(review,'h3','Restart with the '+m.nick+'?');
    summary(review,{...current(),save:{...s,active:m.id}});
    node(review,'p','Only this car carries over. Recover in Profiles restores this completed save until you replace the checkpoint.');
    const buttons=node(review,'div','','driverActions');
    button(buttons,'Confirm prestige',()=>{
     try{book.restartCareer(m.id);done('Prestige '+book.current.save.prestige+' · Bayside')}
     catch(error){feedback(error.message)}
    },'drivePrimary');
    button(buttons,'Back',restartCareer);
    button(buttons,'Cancel',()=>render()).focus({preventScroll:true})
   })
  }
  button(row,'Cancel',()=>render())
 }
 function nameForm(rename){
  const page=base(),form=node(page,'form','');
  const label=node(form,'label',rename?'Rename driver':'New driver  /  Slot 0'+(index+1));
  const input=node(label,'input','');
  input.maxLength=18;input.required=true;input.placeholder='Driver nickname';
  input.autocomplete='off';input.value=rename?current().name:'';
  const row=node(form,'div','','driverActions');
  node(row,'button',rename?'Save name':current()?'Review new career':'Create & play','drivePrimary').type='submit';
  button(row,'Cancel',()=>render());
  form.onsubmit=e=>{
   e.preventDefault();
   try{
    if(rename){
     book.rename(index,input.value);activate();render('Driver renamed');return
    }
    const d=DriverSaves.driver(input.value);
    if(current())confirm(d,'Start fresh');
    else {book.replace(index,d);done('Welcome, '+d.name)}
   }catch(error){feedback(error.message)}
  };
  input.focus();input.select()
 }
 function download(){
  const a=document.createElement('a'),blob=new Blob([book.export(index)],{type:'application/json'});
  a.href=URL.createObjectURL(blob);
  a.download='NightShift-'+current().name.replace(/[^a-zA-Z0-9_-]/g,'_')+'-'+Date.now()+'.json';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  feedback('Open Profiles on another device and import the JSON file.')
 }
 function importFile(){
  const picker=node($('driverPage'),'input','');picker.type='file';picker.hidden=true;picker.accept='.json,application/json';
  picker.onchange=async()=>{
   const file=picker.files[0];if(!file)return;
   try{
    if(file.size>DriverSaves.maxBytes)throw new Error('Choose a save under 256 KB.');
    const d=DriverSaves.parse(await file.text());
    if(picker.isConnected&&!$('shade').hidden)confirm(d,'Import')
   }catch(error){if(picker.isConnected)feedback(error.message)}
   finally{picker.remove()}
  };
  picker.oncancel=()=>picker.remove();picker.click()
 }
 function render(note){
  const page=base(),d=current(),backup=book.slots[index]?.backup;
  if(d)summary(page,d);
  else{
   node(page,'h3','Start a new career');
   node(page,'p','Start at Bayside with a stock R32 and 1,200 CR, or import a NightShift save from another device.')
  }
  const actions=node(page,'div','','driverActions');
  if(!d)button(actions,'New driver',()=>nameForm(false),'drivePrimary');
  else{
   if(selected())button(actions,'Save now',()=>{
    manual();render('Checkpoint saved. Autosave keeps this recovery point.')
   },'drivePrimary');
   else button(actions,'Load driver',()=>{book.load(index);done('Loaded '+d.name)},'drivePrimary');
   button(actions,'Rename',()=>nameForm(true));
   button(actions,'Export',download)
  }
  button(actions,'Import',importFile);
  if(d){
   if(backup)button(actions,'Recover',()=>confirm(backup,'Restore backup'));
   if(NS.mastery(d.save).complete){
    if(selected())button(actions,'Restart career · Prestige',restartCareer,'drivePrimary');
    else node(page,'p','Load this completed driver to restart in Prestige.')
   }else button(actions,'Start fresh',()=>nameForm(false));
   node(page,'div',backup?'Recovery copy • '+backup.name+' · '+date(backup.savedAt):'Save now creates a checkpoint you can restore later.','backupLabel')
  }
  if(note&&book.local)feedback(note)
 }
 if(restart&&NS.mastery(current().save).complete)restartCareer();else render()
}
