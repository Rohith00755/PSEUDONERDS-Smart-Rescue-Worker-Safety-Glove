# Rescue worker safety wearable

**Team PSEUDONERDS · Reconstructed ESP32-S3 bench design**

For the original SIH 2025 project scope, see [SIH design and implementation status](sih2025.md).

During a rescue, a worker may be unable to check a phone. Our design puts threshold checks and a buzzer or vibration motor on the wearable itself. Bluetooth carries readings and warnings to a phone for a supervisor to review.

## Sensor inputs

| Component | Interface | Intended use |
| --- | --- | --- |
| MAX30102 | I2C | Optical pulse and blood oxygen estimates |
| BME688 | I2C or SPI | Air-quality trends, temperature and humidity |
| MPU6050 | I2C | Acceleration and rotation for activity tracking |
| Flex sensor | Analog voltage divider | Finger movement as an additional activity signal |

## Alert logic

The ESP32-S3 compares incoming measurements with configured limits and checks for prolonged inactivity. A threshold crossing triggers a local warning. The mobile interface is designed to show the reading that triggered it.

## Validation still needed

Low activity can indicate a resting worker or a stationary task. Testing must distinguish these cases before treating inactivity as evidence of fatigue. The BME688 measures gas response and cannot identify a specific toxic gas on its own.

This page documents the design. Field performance, alert thresholds and detection accuracy have yet to be established.
