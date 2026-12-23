'use strict';
function decode(view) {
  if (view.byteLength !== 16 || view.getUint8(0) !== 1) throw Error('Invalid BLE frame');
  const values = Array.from({length:7}, (_,i)=>view.getUint16(2+i*2,true));
  const seq = values.shift();
  const [pulse,oxygen,gas,flex,idle,ref] = values.map(v=>v===65535?null:v);
  return {seq, flags:view.getUint8(1), pulse, oxygen, gas, flex, idle, ref};
}
if (typeof module !== 'undefined') module.exports=decode;
