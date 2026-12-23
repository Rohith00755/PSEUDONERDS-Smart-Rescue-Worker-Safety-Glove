'use strict';
const $=id=>document.getElementById(id);
const fields=[
  ['pulse','Pulse','bpm'],['oxygen','SpO₂','% estimate'],['temp','Temperature','°C'],
  ['humidity','Humidity','% RH'],['pressure','Pressure','hPa'],['resistance','Gas resistance','kΩ'],
  ['motion','Motion','g delta'],['flex','Flex','raw ADC'],['gasAnalog','Optional gas input','raw ADC']
];
for(const [id,label,unit] of fields){
  const tile=document.createElement('div');tile.className='tile';
  const title=document.createElement('h2');title.textContent=label;
  const value=document.createElement('div');value.id=id;value.className='value';value.textContent='—';
  const foot=document.createElement('small');foot.textContent=unit;
  tile.append(title,value,foot);$('tiles').append(tile);
}
let step=0, count=0, interval=null, lastEvent=null;
function display(){
  const data=sample($('scenario').value,step++);
  if(data.available) count++;
  $('seq').textContent=String(count);
  $('transport').textContent=data.transport;
  $('gps').textContent=data.gps?data.gps.lat.toFixed(4)+', '+data.gps.lon.toFixed(4):'No fix';
  for(const [id] of fields){
    const v=data[id];$(id).textContent=v==null?'—':Number.isInteger(v)?String(v):v.toFixed(2);
  }
  $('headline').textContent=scenarios[data.scenario].name;
  $('message').textContent=data.event||'Synthetic readings available';
  $('status').className=data.state;
  if(data.event!==lastEvent){
    const row=document.createElement('li');
    row.textContent='Sample '+data.seq+' — '+(data.event||'Routine monitoring resumed');
    $('events').prepend(row);
    while($('events').children.length>15)$('events').lastElementChild.remove();
    lastEvent=data.event;
  }
}
function stop(){
  if(interval!==null){clearInterval(interval);interval=null;}
  $('play').textContent='Start';
}
$('play').onclick=()=>{
  if(interval!==null){stop();return;}
  $('play').textContent='Pause';
  interval=setInterval(display,1000);
};
$('step').onclick=()=>display();
$('scenario').onchange=()=>display();
$('reset').onclick=()=>{
  stop();step=0;count=0;lastEvent=null;$('events').replaceChildren();
  $('scenario').value='normal';display();
};
display();
