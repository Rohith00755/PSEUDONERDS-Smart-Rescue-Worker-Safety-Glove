#include <BLEDevice.h>
#include <BLE2902.h>
#include "Sensors.h"

const char *serviceId="0b62bda0-93cf-4ed7-9732-162404076701";
const char *dataId="0b62bda1-93cf-4ed7-9732-162404076701";
constexpr int BUZZ=5, MOTOR=6, BLE_ENABLE=7;
Sensors sensors;
Sample sampleData;
BLECharacteristic *dataOut=nullptr;
volatile bool restartAdv=false;
class Events:public BLEServerCallbacks {
  void onDisconnect(BLEServer*) override { restartAdv=true; }
};

void setup(){
  Serial.begin(115200);
  pinMode(BUZZ,OUTPUT); pinMode(MOTOR,OUTPUT);
  digitalWrite(BUZZ,LOW); digitalWrite(MOTOR,LOW);
  pinMode(BLE_ENABLE,INPUT_PULLUP);
  sensors.begin();
  // Physical opt-in at boot. Use only on a private bench.
  if(digitalRead(BLE_ENABLE)==LOW){
    BLEDevice::init("RescueBench");
    auto server=BLEDevice::createServer();
    server->setCallbacks(new Events());
    auto svc=server->createService(serviceId);
    dataOut=svc->createCharacteristic(dataId,BLECharacteristic::PROPERTY_NOTIFY);
    dataOut->addDescriptor(new BLE2902());
    svc->start();
    auto adv=BLEDevice::getAdvertising();
    adv->addServiceUUID(serviceId);
    adv->setScanResponse(true);
    adv->start();
  }
}
void loop(){
  static uint32_t sent=0;
  static uint16_t seq=0;
  sensors.poll(sampleData);
  uint32_t now=millis();
  if(restartAdv){ restartAdv=false; BLEDevice::startAdvertising(); }
  uint8_t flags=sampleData.flags();
  bool alarm=(flags&15)!=0;
  digitalWrite(BUZZ,alarm && now%2000<120);
  digitalWrite(MOTOR,alarm && now%2000<300);
  if(now-sent>=1000){
    sent=now;
    uint8_t frame[16];
    sampleData.encode(frame,seq++);
    if(dataOut) dataOut->setValue(frame,sizeof(frame));
    if(dataOut) dataOut->notify();
    Serial.printf("flags=%u bpm=%d spo2=%d gas100=%d flex=%d idle=%lu\n",
      flags,sampleData.bpm,sampleData.oxygen,sampleData.gas,sampleData.flex,(unsigned long)sampleData.idle);
  }
  delay(4);
}
