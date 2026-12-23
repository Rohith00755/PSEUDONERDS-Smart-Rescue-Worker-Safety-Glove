'use strict';
const assert=require('node:assert/strict');
const {sample,scenarios}=require('../control-centre/model.js');
const fields=['pulse','oxygen','temp','humidity','pressure','resistance','motion','flex','gasAnalog'];
for(const key of Object.keys(scenarios)){
  const a=sample(key,0);
  assert.equal(a.simulated,true);
  assert.equal(a.available,key!=='lost');
  assert.equal(a.gps===null,key==='lost'||key==='nofix');
  fields.forEach(f=>assert.equal(a[f]===null,key==='lost'));
}
const normal=sample('normal',0);
assert.equal(normal.state,'routine');
assert.equal(normal.event,null);
assert.equal(sample('warning',1).state,'notice');
assert.equal(sample('warning',1).event,'Scripted environmental warning');
assert.match(sample('offline',5).transport,/Simulated LoRa/);
assert.equal(sample('lost',5).state,'unavailable');
assert.equal(sample('nofix',8).pulse,76);
assert.equal(sample('normal',1).pulse,77);
assert.deepEqual(sample('normal',1),sample('normal',1));
assert.throws(()=>sample('unknown',0));
assert.throws(()=>sample('normal',-1));
console.log('SIH control-centre scenarios passed (five scenarios and missing-data handling)');

// Run the UI script against a minimal DOM to exercise scenario selection and reset.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const byId={};
function element(){
  const e={children:[],textContent:'',value:'',className:''};
  Object.defineProperty(e,'id',{set(v){byId[v]=e;}});
  Object.defineProperty(e,'lastElementChild',{get(){return e.children.at(-1);}});
  e.append=(...parts)=>{for(const p of parts){p.remove=()=>e.children.splice(e.children.indexOf(p),1);e.children.push(p);}};
  e.prepend=(p)=>{p.remove=()=>e.children.splice(e.children.indexOf(p),1);e.children.unshift(p);};
  e.replaceChildren=()=>{e.children=[];};
  return e;
}
const document={createElement:()=>element(),getElementById:(id)=>byId[id]??(byId[id]=element())};
document.getElementById('scenario').value='normal';
let onTick=null;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../control-centre/app.js'),'utf8'),{
  document,scenarios,sample,setInterval:(f)=>(onTick=f,1),clearInterval:()=>{onTick=null;}
});
assert.equal(byId.pulse.textContent,'76');
byId.play.onclick();
assert.equal(byId.play.textContent,'Pause');
onTick();
assert.equal(byId.seq.textContent,'2');
byId.scenario.value='lost';
byId.scenario.onchange();
assert.equal(byId.pulse.textContent,'—');
assert.equal(byId.seq.textContent,'2');
assert.equal(byId.gps.textContent,'No fix');
assert.equal(byId.events.children.length,1);
byId.step.onclick();
assert.equal(byId.events.children.length,1);
byId.reset.onclick();
assert.equal(byId.play.textContent,'Start');
assert.equal(onTick,null);
assert.equal(byId.seq.textContent,'1');
assert.equal(byId.events.children.length,0);
assert.equal(byId.pulse.textContent,'76');
console.log('Control-centre UI scenario, pause, reset and stale-reading checks passed');
