'use strict';
// Synthetic scenario generator: no sensor inputs or operational risk assessment.
const scenarios = Object.freeze({
  normal:{name:'Routine monitoring', transport:'Simulated Wi-Fi', event:null},
  offline:{name:'Wi-Fi outage / LoRa fallback', transport:'Simulated LoRa fallback', event:'Demo link changed to LoRa'},
  warning:{name:'Sensor warning', transport:'Simulated Wi-Fi', event:'Scripted environmental warning'},
  lost:{name:'Telemetry unavailable', transport:'No simulated link', event:'Demo feed unavailable'},
  nofix:{name:'Location unavailable', transport:'Simulated LoRa fallback', event:'Demo GPS fix unavailable'}
});
function sample(scenario, step) {
  if (!Object.hasOwn(scenarios, scenario)) throw Error('Unknown scenario');
  if (!Number.isSafeInteger(step) || step < 0) throw Error('Invalid step');
  const mode=scenarios[scenario];
  const available=scenario!=='lost';
  const fix=available && scenario!=='nofix';
  const warning=scenario==='warning';
  return {
    seq:step, scenario, simulated:true, available, transport:mode.transport,
    pulse:available?76+step%8:null,
    oxygen:available?97+step%3:null,
    temp:available?25+(step%10)/10:null,
    humidity:available?48+step%7:null,
    pressure:available?1006+step%5:null,
    resistance:available?(warning?32:88+step%8):null,
    motion:available?(step%20)/20:null,
    flex:available?1750+step%100:null,
    gasAnalog:available?(warning?1800:640+step%30):null,
    gps:fix?{lat:0.125,lon:0.250}:null,
    event:mode.event, state:!available?'unavailable':mode.event?'notice':'routine'
  };
}
if (typeof module!=='undefined') module.exports={scenarios,sample};
