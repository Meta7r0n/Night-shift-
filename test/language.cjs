'use strict';
const assert=require('node:assert/strict');
global.Story=require('../src/story');
global.NS=require('../src/engine');
const L=require('../src/language');
const choices=[{value:'ja'},{value:'en'}];
let stored,boots=0;
global.localStorage={getItem(){return stored},setItem(k,v){stored=v}};
const gate={showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return choices}};
global.document={documentElement:{lang:'en'},body:{nodeType:9},getElementById:()=>gate};
global.MutationObserver=class{observe(){} disconnect(){}};
const boot=()=>boots++;
L.start(boot);assert.equal(boots,0);assert.ok(gate.open);
choices[0].onclick();assert.equal(boots,1);assert.equal(document.documentElement.lang,'ja');
L.start(boot);assert.equal(boots,2);assert.ok(!gate.open);
assert.equal(L.translate('Quick Race'),'クイックレース');
Story.scenes.forEach(([title,t,id,pos,...lines],i)=>{
 assert.equal(L.scenes[i].length,lines.length+1);
 for(const [,words] of lines)assert.match(L.translate(words),/[ぁ-んァ-ヴ一-龠]/)
});
for(const v of NS.venues)for(const e of v.events)assert.match(L.translate(e.copy),/[ぁ-んァ-ヴ一-龠]/);
L.choose();choices[1].onclick();assert.equal(boots,2);assert.equal(stored,'en');
L.start(boot);assert.equal(boots,3);
global.localStorage=null;L.start(boot);assert.ok(gate.open);choices[1].onclick();assert.equal(boots,4);
console.log('First launch, Japanese, English, storage fallback, 30 scenes and 80 event guides passed');
