#pragma once
#include <stdint.h>

// Demonstration criteria only. Never use as occupational exposure limits.
enum Flag { PULSE=1, OXYGEN=2, GAS=4, STILL=8, MISSING=16 };
struct Sample {
  int bpm=-1, oxygen=-1, gas=-1, flex=-1;
  bool imu=false;
  uint32_t idle=0;
  int reference=-1;
  uint8_t flags() const {
    uint8_t f=0;
    if (bpm>=0 && (bpm<50 || bpm>120)) f|=PULSE;
    if (oxygen>=0 && oxygen<94) f|=OXYGEN;
    if (gas>0 && reference>0 && gas*10<reference*7) f|=GAS;
    if (imu && flex>=0 && idle>=60) f|=STILL;
    if (bpm<0 || oxygen<0 || gas<=0 || flex<0 || !imu || reference<=0) f|=MISSING;
    return f;
  }
  void encode(uint8_t *p, uint16_t seq) const {
    int values[]={seq,bpm,oxygen,gas,flex,imu?int(idle):-1,reference};
    p[0]=1; p[1]=flags();
    for(int i=0;i<7;i++){
      uint16_t v=i==0?seq:values[i]<0?65535:values[i]>65534?65534:values[i];
      p[2+i*2]=v&255; p[3+i*2]=v>>8;
    }
  }
};
struct Inactivity {
  uint32_t last=0;
  bool valid=false;
  uint32_t seconds(uint32_t now,bool ok,bool moving){
    if(!valid || !ok || moving) last=now;
    valid=ok;
    return (now-last)/1000;
  }
};
