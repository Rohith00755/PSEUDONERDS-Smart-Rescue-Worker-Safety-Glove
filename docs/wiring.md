# Bench wiring

Reconstructed pin map for ESP32-S3 DevKitC-1 N16R8. Confirm module pinouts before powering. Use 3.3 V compatible breakouts with a common ground. Keep I2C pull-ups at 3.3 V. Do not attach a bare optical IC directly.

```mermaid
flowchart LR
  MCU[ESP32-S3] ---|GPIO8 SDA and GPIO9 SCL| Bus[I2C]
  Bus --- P[MAX30102 0x57]
  Bus --- G[BME688 0x76 or 0x77]
  Bus --- M[MPU6050 0x68]
  Flex[Flex divider] -->|GPIO4 ADC| MCU
  MCU -->|GPIO5| B[Buzzer driver]
  MCU -->|GPIO6| V[Motor driver]
  MCU -.->|BLE notifications| Phone[Dashboard]
```

| Connection | Wiring |
|---|---|
| I2C | Connect the three SDA pins to GPIO8 and the three SCL pins to GPIO9. Select I2C on BME688 and hold MPU6050 AD0 low. |
| Flex | 3.3 V to flex resistor to GPIO4 junction to 10 kΩ resistor to ground. Check ADC movement before adjusting sensitivity. |
| Bluetooth | Jumper GPIO7 to ground before reset to enable bench BLE. Remove and reset for serial only. |
| Local indicators | GPIO5 for active buzzer and GPIO6 for vibration motor. Use separate low-side drivers. Start with indicators disconnected. |

For each output, use a 3.3 V logic-level N-channel MOSFET with adequate current rating. Connect GPIO through 100 Ω to gate, 100 kΩ gate to ground, source to ground, drain to load negative, load positive to its rated supply. Share ground. Fit a flyback diode across each inductive load, cathode toward positive. Never power the motor from GPIO.

## Bench checks pending

1. Power over USB with drivers disconnected. Check serial diagnostics at 115200. Missing hardware requires a reset after reconnection.
2. Check pulse contact and removal. Estimates require four seconds of continuous contact. Compare against a reference instrument before interpreting values.
3. Check the gas reference after 30 successful samples. It is a startup average, not a calibrated clean-air baseline. Use dashboard simulation to exercise warnings without any gas exposure.
4. Bend the flex strip, then move the IMU. Verify that both reset the inactivity timer. Check the 60-second flag while stationary.
5. Verify driver signals before connecting loads. Unplug the board during a BLE session and confirm the page clears stale readings.

No dedicated CO₂ module or thermoelectric power circuit is implemented. Their specifications were not established.
