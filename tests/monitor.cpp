#include "../firmware/Wearable/Monitor.h"
#include <cassert>
#include <cstdio>
int main(){
  Sample s;
  assert(s.flags()==MISSING);
  s.bpm=50; s.oxygen=94; s.gas=700; s.reference=1000; s.imu=true; s.flex=2047;
  assert(s.flags()==0);
  s.bpm=120; s.idle=59;
  assert(s.flags()==0);
  s.bpm=121; s.oxygen=93; s.gas=699; s.idle=60;
  assert(s.flags()==15);
  s.bpm=-1; s.oxygen=-1; s.gas=-1; s.imu=false;
  assert(s.flags()==MISSING);
  Inactivity t;
  assert(t.seconds(100,true,false)==0);
  assert(t.seconds(60100,true,false)==60);
  assert(t.seconds(60500,true,true)==0);
  assert(t.seconds(61000,false,false)==0);
  assert(t.seconds(150000,true,false)==0);
  t.seconds(0xffffff00u,true,true);
  assert(t.seconds(744,true,false)==1);
  uint8_t frame[16];
  s.encode(frame,65535);
  for(auto byte:frame) printf("%02x",byte);
  puts("");
}
