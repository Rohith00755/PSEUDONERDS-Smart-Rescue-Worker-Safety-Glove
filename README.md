# PSEUDONERDS | Smart rescue worker safety glove

**Smart India Hackathon 2025 · Problem Statement 25213 · Hardware · Disaster Management**

A glove-form wearable conceived for responders working in hazardous environments. It combines physiological sensing, environmental measurements and activity monitoring with local warnings and a proposed remote monitoring system.

The SIH 2025 presentation is titled *Integrated Wearable Device for Real-Time Monitoring of Vital Parameters, Gas Exposure, and Fatigue*. The original team demo shows a physical glove assembly, flex strips and a monitoring interface with sensor fields, location, communication status and warning states.

[![ESP32-S3 build](https://github.com/Rohith00755/PSEUDONERDS-Smart-Rescue-Worker-Safety-Glove/actions/workflows/build.yml/badge.svg)](https://github.com/Rohith00755/PSEUDONERDS-Smart-Rescue-Worker-Safety-Glove/actions/workflows/build.yml)

## Explore the project

- [SIH architecture, hardware and implementation status](docs/sih2025.md)
- [Reconstructed ESP32-S3 firmware](firmware/Wearable/Wearable.ino) and [bench wiring](docs/wiring.md)
- [BLE bench dashboard](dashboard/index.html) — sensor packet viewer with simulation
- [SIH control centre demo](control-centre/index.html) — offline synthetic scenarios for telemetry, GPS fix, communication loss and alerts
- [Host tests](tests/) and [verified firmware build](https://github.com/Rohith00755/PSEUDONERDS-Smart-Rescue-Worker-Safety-Glove/actions/runs/51338595775)

## Full SIH scope

| Area | 2025 design | Repository today |
|---|---|---|
| MCU and sensors | ESP32-S3, MAX30102, BME688, MPU6050, flex | Reconstructed Arduino firmware, compiled and host-tested |
| Additional gas sensing | Fermion MEMS module, MQ-7 shown in original dashboard | MQ-7/Fermion hardware not implemented in the public reconstruction |
| Location and communications | NEO-6M GPS, SX1278 LoRa, Wi-Fi/cloud | Documented architecture and simulated control-centre states; board drivers and radio/network integration pending |
| Local alerts | Vibration motor and sound alarm | Output code compiled; physical actuation pending |
| AI/ML | Fatigue estimation and Bosch AI Studio | Basic inactivity rule in firmware; no trained model or validated classifier available |
| Mobile and control centre | Flutter and remote dashboard | Reconstructed BLE web dashboard and separate synthetic control centre |
| Power | SP1848-27145 thermoelectric generator | Proposed harvesting subsystem; no power budget or circuit validation available |

The public code is a reconstruction because the original source is unavailable. Original footage confirms that a physical glove and a dashboard were demonstrated; it does not establish which telemetry values were sensor-driven or verify radio, GPS, AI, energy harvesting or detection accuracy. No field or on-body validation of this reconstruction has been completed. Use it only as a bench demonstration, never for rescue, workplace safety or medical decisions. No credentials, original unlisted media links or personal sensor records are published.

## Try the dashboard first

Download the repository ZIP, extract it, open [dashboard/index.html](dashboard/index.html) locally and select **Simulate**. No board or internet connection is required. The synthetic feed shows a gas resistance drop at 40 seconds and inactivity at 60 seconds. Stop clears all readings.

## Build and connect

1. Follow the [wiring diagram and bench checklist](docs/wiring.md). Start without the buzzer and motor connected.
2. In Arduino IDE install **esp32 by Espressif Systems 2.0.17**. Install Adafruit MPU6050 2.2.9, Adafruit BME680 Library 2.0.6 (BME688 support) and SparkFun MAX3010x Pulse and Proximity Sensor Library 1.1.2 with dependencies.
3. Open [Wearable.ino](firmware/Wearable/Wearable.ino). For the N16R8 select ESP32S3 Dev Module, 16 MB flash, Huge APP partition and OPI PSRAM. Upload and open Serial Monitor at 115200 baud.
4. For live data, ground GPIO7 at reset and open the dashboard on a trusted HTTPS origin in Chrome on Android. For desktop testing, run `python -m http.server 8080 --bind 127.0.0.1 --directory dashboard` and visit http://localhost:8080 on the same computer.
5. Select **Connect BLE** and choose RescueBench. Only use synthetic or non-sensitive bench data. BLE is unpaired and nearby devices could subscribe. The dashboard does not upload or persist readings. Remove the jumper and reset to disable BLE.

## How it works

[Sensor acquisition](firmware/Wearable/Sensors.h) reads red and infrared samples at 25 effective samples per second. The SparkFun algorithm estimates pulse and SpO₂ from a four-second window updated each second. Poor contact or invalid estimates produce missing values. The BME688 provides gas resistance, not gas identity or concentration. Flex and acceleration changes reset the idle counter. Inactivity is not a fatigue diagnosis.

[Monitor.h](firmware/Wearable/Monitor.h) contains illustrative thresholds. Flags 1, 2, 4 and 8 indicate pulse outside 50–120 bpm, SpO₂ estimate below 94%, resistance below 70% of the startup reference and inactivity of at least 60 seconds. These trigger periodic output pulses. Flag 16 indicates missing data or warm-up and alone does not drive the outputs. No alert does not establish safe conditions.

## BLE contract

Service `0b62bda0-93cf-4ed7-9732-162404076701`, notify characteristic `0b62bda1-93cf-4ed7-9732-162404076701`. Each 16-byte frame starts with version 1 and a flags byte, then seven unsigned little-endian 16-bit fields in order. Sequence, bpm, SpO₂ percent, gas resistance in 100 Ω units, flex ADC, idle seconds and reference resistance in 100 Ω units. The sequence wraps normally. Other fields reserve 65535 for missing values. [Decoder](dashboard/packet.js) and [dashboard](dashboard/app.js) clear readings on disconnect or a stale feed.

## Run the host tests

From the repository root with GCC and Node.js 18 or newer, run

```sh
g++ -std=c++17 -Wall -Wextra tests/monitor.cpp -o monitor
./monitor | node tests/dashboard.js
node tests/sih-demo.js
```

Tests cover alert boundaries, sensor omissions, timer rollover, C++ to JavaScript frame decoding and simulated dashboard warnings. They cannot verify physical sensors, radio operation or target timing.
