#pragma once
#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_BME680.h>
#include <MAX30105.h>
#include <spo2_algorithm.h>
#include "Monitor.h"

class Sensors {
  MAX30105 optical;
  Adafruit_BME680 air;
  Adafruit_MPU6050 motion;
  bool hasPulse=false, hasAir=false, hasMotion=false;
  uint32_t ir[100],red[100],lastBeat=0,nextAir=0,lastMotion=0;
  int n=0,count=0,prevFlex=-1;
  float ax=0,ay=0,az=0;
  long sum=0;
  bool pending=false;
  Inactivity timer;

  void readPulse(uint32_t now,Sample& s){
    if (!hasPulse) return;
    if(now-lastBeat>1000){ n=0; s.bpm=s.oxygen=-1; }
    optical.check();
    while(optical.available()){
      lastBeat=now;
      ir[n]=optical.getFIFOIR(); red[n]=optical.getFIFORed();
      optical.nextSample();
      if(ir[n]<10000){ n=0; s.bpm=s.oxygen=-1; continue; }
      if(++n<100) continue;
      int32_t o,h; int8_t goodO,goodH;
      maxim_heart_rate_and_oxygen_saturation(ir,100,red,&o,&goodO,&h,&goodH);
      s.bpm=goodH && h>0 && h<=250?h:-1;
      s.oxygen=goodO && o>0 && o<=100?o:-1;
      memmove(ir,ir+25,75*sizeof(uint32_t));
      memmove(red,red+25,75*sizeof(uint32_t));
      n=75;
    }
  }
  void readAir(uint32_t now,Sample& s){
    if(!hasAir || int32_t(now-nextAir)<0) return;
    if(!pending){
      pending=air.beginReading()!=0;
      if(!pending){ s.gas=-1; nextAir=now+2000; }
      return;
    }
    if(air.remainingReadingMillis()>0) return;
    pending=false; nextAir=now+2000;
    s.gas=air.endReading()?int(air.gas_resistance/100):-1; // 100 ohm units
    if(s.gas<=0 || s.gas>65534){ s.gas=-1; return; }
    if(count<30){
      sum+=s.gas;
      if(++count==30) s.reference=sum/30;
    }
  }
 public:
  void begin(){
    Wire.begin(8,9);
    hasMotion=motion.begin(0x68,&Wire);
    hasAir=air.begin(0x76)||air.begin(0x77);
    if(hasAir) air.setGasHeater(320,150);
    hasPulse=optical.begin(Wire,I2C_SPEED_FAST);
    if(hasPulse) optical.setup(0x1f,4,2,100,411,4096);
    analogReadResolution(12);
    Serial.printf("MAX30102=%d BME688=%d MPU6050=%d\n",hasPulse,hasAir,hasMotion);
  }
  void poll(Sample& s){
    uint32_t now=millis();
    readPulse(now,s); readAir(now,s);
    if(now-lastMotion<100) return;
    lastMotion=now;
    int raw=analogRead(4);
    s.flex=raw>10 && raw<4085?raw:-1;
    sensors_event_t a,g,t;
    Wire.beginTransmission(0x68);
    s.imu=hasMotion && Wire.endTransmission()==0 && motion.getEvent(&a,&g,&t);
    bool moving=prevFlex<0 || abs(s.flex-prevFlex)>75;
    prevFlex=s.flex;
    if(s.imu){
      auto v=a.acceleration;
      moving|=fabs(v.x-ax)+fabs(v.y-ay)+fabs(v.z-az)>1.2f;
      ax=v.x; ay=v.y; az=v.z;
    }
    s.idle=timer.seconds(now,s.imu && s.flex>=0,moving);
  }
};
