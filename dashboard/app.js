'use strict';
const $=id=>document.getElementById(id);
const service='0b62bda0-93cf-4ed7-9732-162404076701';
const data='0b62bda1-93cf-4ed7-9732-162404076701';
const tiles=[
 ['pulse','PULSE','bpm'],['oxygen','SpO₂','% estimate'],['gas','GAS RESISTANCE','kΩ'],
 ['flex','FLEX','ADC counts'],['idle','INACTIVITY','seconds'],['ref','GAS REFERENCE','kΩ']
];
for(const [id,label,unit] of tiles){
  const card=document.createElement('article');
  card.innerHTML='<label>'+label+'</label><strong id="'+id+'">—</strong><span>'+unit+'</span>';
  $('cards').append(card);
}
let device, timer, last=0, epoch=0;
function statusLine(text,warn=true){
  $('status').textContent=text;
  $('status').className=warn?'warn':'';
}
function clearValues(){for(const [id] of tiles) $(id).textContent='—';}
function reset(message='Stopped'){
  epoch++;
  clearInterval(timer);
  last=0;
  if(device?.gatt?.connected) device.gatt.disconnect();
  device=null;
  $('mode').textContent='OFFLINE';
  $('link').disabled=false;
  clearValues();
  statusLine(message);
}
function display(v){
  last=Date.now();
  for(const [id] of tiles){
    $(id).textContent=v[id]==null?'—':(['gas','ref'].includes(id)?(v[id]/10).toFixed(1):v[id]);
  }
  const labels=['Pulse outside demo range','Low SpO₂ estimate','Gas resistance drop','Prolonged inactivity','Missing data or warm-up'];
  const alerts=labels.filter((_,i)=>v.flags&(1<<i));
  statusLine(alerts.join(' · ')||'No demo thresholds crossed',alerts.length>0);
}
$('stop').onclick=()=>reset();
$('demo').onclick=()=>{
  reset(); $('mode').textContent='SIMULATED';
  let t=0;
  function tick(){
    const idle=t++%75;
    display({pulse:74+Math.round(6*Math.sin(t)),oxygen:98,gas:idle>=40&&idle<50?425:800+idle,
      flex:1840+idle,idle,ref:800,flags:idle>=60?8:idle>=40&&idle<50?4:0});
  }
  tick();timer=setInterval(tick,1000);
};
$('link').onclick=async()=>{
  reset('Choose RescueBench');
  if(!navigator.bluetooth) return statusLine('Web Bluetooth unavailable. Use Chrome on Android over HTTPS or localhost.');
  const token=epoch;
  $('link').disabled=true;
  try{
    const dev=await navigator.bluetooth.requestDevice({filters:[{services:[service]}]});
    if(epoch!==token) return;
    device=dev;
    dev.addEventListener('gattserverdisconnected',()=>{if(epoch===token)reset('Disconnected');},{once:true});
    const server=await dev.gatt.connect();
    if(epoch!==token){server.disconnect();return;}
    const ch=await (await server.getPrimaryService(service)).getCharacteristic(data);
    if(epoch!==token)return;
    ch.addEventListener('characteristicvaluechanged',e=>{
      if(epoch!==token)return;
      try{display(decode(e.target.value));}catch(err){reset(err.message);}
    });
    statusLine('Waiting for first frame');
    await ch.startNotifications();
    if(epoch!==token)return;
    $('mode').textContent='BLE / CONNECTED';
    last=Date.now();
    timer=setInterval(()=>{
      if(Date.now()-last>4000){clearValues();statusLine('Stale feed · no recent data');}
    },1000);
  }catch(err){if(epoch===token)reset(err.message);}
};
