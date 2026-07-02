# 🌿 Smart Plant Watering System (Version 2.0)

ระบบวัดความชื้นดินและรดน้ำอัตโนมัติผ่านแอปพลิเคชัน (Enhanced Edition)

โปรเจกต์นี้เป็นการพัฒนาระบบ IoT สำหรับดูแลต้นไม้ โดยใช้ **ESP32** เป็นศูนย์กลางในการประมวลผลเซ็นเซอร์วัดความชื้นดินและสภาพอากาศ พร้อมระบบควบคุมปั๊มน้ำอัตโนมัติ ข้อมูลทั้งหมดจะถูกซิงค์ขึ้น **Firebase Realtime Database** และแสดงผลผ่าน **Web Dashboard (React)** แบบ Real‑time และยังรองรับการควบคุมผ่านแอปพลิเคชันบนมือถือ (Flutter) อีกด้วย

---

## 👤 ผู้จัดทำ

- **ชื่อ-สกุล** : นายณัฐพัฒน์ อ่อนนวล  
- **รหัสนักศึกษา** : 68319100006  
- **ระดับการศึกษา** : ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.)  
- **สาขาวิชา** : เทคโนโลยีธุรกิจดิจิทัล  
- **สถาบัน** : วิทยาลัยเทคนิคเชียงคำ  
- **ครูที่ปรึกษา** : นายกันตภณ วาวงศ์มูล  
- **ปีการศึกษา** : 2568

---

## 🏗 สถาปัตยกรรมระบบ (System Architecture)

ระบบประกอบด้วย 3 ส่วนหลัก ดังนี้

| ส่วนประกอบ | รายละเอียด |
|------------|------------|
| **Hardware (Edge)** | ESP32 อ่านค่าจากเซ็นเซอร์ (ความชื้นดิน, อุณหภูมิ, ความชื้นอากาศ) และควบคุม Relay เพื่อเปิด/ปิดปั๊มน้ำ |
| **Cloud Backend** | Firebase Realtime Database ทำหน้าที่เป็นตัวกลางรับ-ส่งข้อมูล (State Management) และเก็บประวัติการทำงาน |
| **Frontend Application** | Web Dashboard สร้างด้วย React (รองรับ Dark/Light Mode) และ Mobile App (Flutter) สำหรับติดตามและควบคุม |

### แผนภาพสถาปัตยกรรมโดยรวม

```
┌─────────────────────┐      ┌─────────────────────┐      ┌─────────────────────┐
│   Hardware (Edge)   │      │   Cloud Backend     │      │   Frontend          │
│                     │─────▶│                     │─────▶│                     │
│  ESP32              │      │  Firebase Realtime  │      │  React Dashboard    │
│  + Soil Sensor      │      │  Database           │      │  Flutter Mobile App │
│  + DHT22            │◀────│                     │◀────│                     │
│  + Relay + Pump     │      │                     │      │                     │
└─────────────────────┘      └─────────────────────┘      └─────────────────────┘
```

### กระบวนงานหลัก (Workflow)

1. **Data Acquisition** : ESP32 อ่านค่าจากเซ็นเซอร์ความชื้น (Capacitive Soil) และ DHT22 ทุก 2 วินาที
2. **Processing** : แปลงค่า ADC เป็นเปอร์เซ็นต์ความชื้น และตรวจสอบเงื่อนไขการเปิด/ปิดปั๊มตามโหมดที่เลือก
3. **Actuation** : หากอยู่ในโหมด Auto และความชื้นต่ำกว่าเกณฑ์ → สั่ง Relay เปิดปั๊มน้ำ 12V
4. **Transmission** : แพ็กข้อมูลเป็น JSON และส่งขึ้น Firebase Realtime Database ผ่านไลบรารี `FirebaseESP32`
5. **Presentation** : Web Dashboard และ Mobile App ใช้ `onValue()` ของ Firebase SDK เพื่อรับข้อมูลแบบ Real‑time และอัปเดต UI โดยไม่ต้องรีเฟรช

---

## ✨ ฟีเจอร์หลัก (Key Features)

- **🌱 Real‑time Monitoring**  
  ติดตามค่าความชื้นดิน (0–100%), อุณหภูมิ (°C) และความชื้นอากาศ (%) แบบเรียลไทม์

- **💧 Auto & Manual Mode**
  - **Auto** : รดน้ำอัตโนมัติเมื่อความชื้นดินต่ำกว่าเกณฑ์ (Threshold) ที่กำหนด
  - **Manual** : สั่งเปิด-ปิดปั๊มน้ำได้เองผ่าน Web Dashboard หรือ Mobile App

- **🌗 Adaptive UI**  
  Web Dashboard รองรับ Dark Mode และ Light Mode อย่างสมบูรณ์

- **⚡ Low Latency**  
  ส่งคำสั่งจากหน้าเว็บไปยังปั๊มน้ำด้วยความหน่วงต่ำกว่า 500ms ผ่าน Firebase Realtime Database

- **📊 ประวัติการทำงาน (Log)**  
  บันทึกข้อมูลเซ็นเซอร์และสถานะปั๊มลง Firebase เพื่อนำไปวิเคราะห์ย้อนหลัง

- **📱 รองรับมือถือ**  
  มีแอปพลิเคชันตัวอย่างที่พัฒนาด้วย Flutter

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

### 💻 ฮาร์ดแวร์ (Hardware)

| อุปกรณ์ | รายละเอียด |
|---------|------------|
| **ไมโครคอนโทรลเลอร์** | ESP32 DevKit V1 (240MHz Dual‑core, 520KB SRAM) |
| **เซ็นเซอร์วัดความชื้นดิน** | Capacitive Soil Moisture Sensor (0–100%, ±3%, 3.3V/5V) |
| **เซ็นเซอร์วัดอุณหภูมิ/ความชื้นอากาศ** | DHT22 (±0.5°C, ±2% RH) |
| **Relay** | Relay Module 1‑Channel (5V control, 12V/10A) |
| **ปั๊มน้ำ** | Submersible DC Water Pump 12V (2A, ~5L/min) |
| **แหล่งจ่ายไฟ** | Adapter 12V 2A (สำหรับปั๊ม) และ USB 5V (สำหรับ ESP32) |
| **Optional** | OLED Display 0.96" I2C (128×64) สำหรับแสดงผล Local |

### 🌐 ซอฟต์แวร์และคลาวด์ (Software & Cloud)

| ส่วน | เทคโนโลยี |
|------|-----------|
| **Firmware** | C++ (Arduino IDE) พร้อมไลบรารี WiFi.h, FirebaseESP32, DHT sensor library |
| **Backend / Cloud** | Firebase Realtime Database (NoSQL) |
| **Web Frontend** | React.js + CSS Custom (รองรับ Dark/Light Mode) |
| **Mobile App** | Flutter (Dart) สำหรับแสดงผลและควบคุม |
| **Deployment** | Google Cloud Run / Docker (สำหรับ Web Dashboard) |

---

## 📂 โครงสร้างโปรเจกต์ (Project Structure)

```
smart-plant-system/
├── hardware/
│   └── SmartPlant_ESP32/               # Source Code สำหรับ ESP32 (Arduino IDE)
│       ├── SmartPlant_ESP32.ino        # Main sketch
│       ├── config.h                    # WiFi และ Firebase credentials (Git Ignored)
│       ├── sensor.h                    # ฟังก์ชันอ่านเซ็นเซอร์
│       ├── firebase_helper.h           # ฟังก์ชันเชื่อมต่อ Firebase
│       └── display.h                   # (Optional) OLED display
├── web-dashboard/                      # React Web Dashboard App
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/                 # UI Components (Gauge, SparkLine, etc.)
│   │   ├── hooks/useFirebase.js        # Custom Hook สำหรับ Realtime Data
│   │   └── theme.js                    # Dark/Light theme tokens
│   ├── package.json
│   ├── Dockerfile                      # สำหรับ Deploy บน Cloud Run
│   └── nginx.conf
├── mobile-app/                         # (Optional) Flutter Mobile App
│   └── lib/
│       ├── main.dart
│       ├── screens/
│       └── services/firebase_service.dart
├── docs/                               # เอกสารรายงานและคู่มือ
└── README.md                           # ไฟล์นี้
```

---

## 🔌 การเชื่อมต่อฮาร์ดแวร์ (Wiring Diagram)

### ตารางการเชื่อมต่อ GPIO (ESP32)

| อุปกรณ์ | ขาของอุปกรณ์ | ขา ESP32 | ชนิด | คำอธิบาย |
|---------|-------------|----------|------|----------|
| **Capacitive Soil Sensor** | VCC | 3.3V | Power | จ่ายไฟ 3.3V |
| | GND | GND | Power | กราวด์ |
| | AOUT | GPIO34 (ADC1_CH6) | Analog Input | อ่านค่าความชื้น (0–4095) |
| **DHT22** | VCC | 3.3V | Power | จ่ายไฟ 3.3V |
| | GND | GND | Power | กราวด์ |
| | DATA | GPIO4 | Digital I/O | ข้อมูล DHT22 (พร้อม 10kΩ pull‑up) |
| **Relay Module** | VCC | 5V | Power | จ่ายไฟ 5V (จาก ESP32) |
| | GND | GND | Power | กราวด์ |
| | IN | GPIO26 | Digital Output | ควบคุมปั๊ม (High = เปิด) |
| **ปั๊มน้ำ 12V** | + | ขา NO (Normally Open) ของ Relay | - | ต่อผ่าน Relay |
| | - | GND ของ Adapter 12V | - | กลับไปที่แหล่งจ่าย |
| **OLED (Optional)** | VCC | 3.3V | Power | จ่ายไฟ 3.3V |
| | GND | GND | Power | กราวด์ |
| | SDA | GPIO21 | I2C Data | ข้อมูล I2C |
| | SCL | GPIO22 | I2C Clock | สัญญาณนาฬิกา I2C |

> **หมายเหตุสำคัญ**:
> - ปั๊มน้ำ 12V ต้องใช้แหล่งจ่ายไฟแยก (Adapter 12V 2A) **ห้าม** ต่อตรงกับ ESP32
> - Relay Module ใช้ไฟ 5V จากขา VIN หรือ 5V ของ ESP32
> - DHT22 ควรมีตัวต้านทาน Pull‑up 10kΩ ระหว่าง DATA และ VCC เพื่อให้การอ่านค่ามีเสถียรภาพ

---

## 🚀 การติดตั้งและใช้งาน (Getting Started)

### 1. ส่วนฮาร์ดแวร์ (ESP32)

#### ขั้นตอนที่ 1: ติดตั้ง Arduino IDE และเพิ่มบอร์ด ESP32
- ดาวน์โหลดและติดตั้ง Arduino IDE จาก [arduino.cc](https://www.arduino.cc/)
- เปิด Arduino IDE → ไปที่ **File → Preferences** → เพิ่ม URL ในช่อง **Additional Boards Manager URLs**:
  ```
  https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
  ```
- ไปที่ **Tools → Board → Boards Manager** → ค้นหา `esp32` → ติดตั้ง **esp32 by Espressif Systems**

#### ขั้นตอนที่ 2: ติดตั้งไลบรารีที่จำเป็น
- เปิด **Sketch → Include Library → Manage Libraries...** และติดตั้งไลบรารีต่อไปนี้:
  - `FirebaseESP32` โดย mobizt
  - `DHT sensor library` โดย Adafruit
  - `Adafruit Unified Sensor`
  - (Optional) `Adafruit SSD1306` และ `Adafruit GFX Library` สำหรับ OLED

#### ขั้นตอนที่ 3: ตั้งค่า config.h
- ในโฟลเดอร์ `hardware/SmartPlant_ESP32/` ให้สร้างไฟล์ `config.h` (หรือคัดลอกจาก `config_template.h`) และกำหนดค่าดังนี้:

```cpp
// config.h
#pragma once

// WiFi Credentials
#define WIFI_SSID     "your_wifi_ssid"
#define WIFI_PASSWORD "your_wifi_password"

// Firebase Credentials
#define FIREBASE_HOST "your_project.firebaseio.com"   // เช่น https://your-project.firebaseio.com
#define FIREBASE_AUTH "your_database_secret_or_legacy_token"

// Pin Definitions
#define SOIL_PIN    34   // ADC1_CH6
#define DHT_PIN     4
#define RELAY_PIN   26
#define OLED_SDA    21   // (Optional)
#define OLED_SCL    22   // (Optional)

// Thresholds
#define MOISTURE_LOW  30   // เกณฑ์เปิดปั๊ม (%)
#define MOISTURE_HIGH 52   // เกณฑ์ปิดปั๊ม (%)
#define LOOP_DELAY    2000 // ms
```

#### ขั้นตอนที่ 4: อัปโหลดโค้ดไปยัง ESP32
- เปิดไฟล์ `SmartPlant_ESP32.ino` ใน Arduino IDE
- เลือกบอร์ด **Tools → Board → ESP32 Dev Module** (หรือตามบอร์ดที่ใช้)
- เลือกพอร์ต **Tools → Port** ที่เชื่อมต่อกับ ESP32
- กดปุ่ม **Upload** (→) เพื่อคอมไพล์และอัปโหลด
- เปิด **Serial Monitor** (Tools → Serial Monitor) ที่ Baud Rate 115200 เพื่อดูสถานะการเชื่อมต่อ

---

### 2. ส่วน Web Dashboard (React)

#### ขั้นตอนที่ 1: ติดตั้ง Node.js และ npm
- ดาวน์โหลดและติดตั้ง Node.js LTS จาก [nodejs.org](https://nodejs.org/)

#### ขั้นตอนที่ 2: ตั้งค่า Environment Variables
- ในโฟลเดอร์ `web-dashboard/` ให้สร้างไฟล์ `.env` และกำหนดค่าต่อไปนี้:

```env
REACT_APP_FB_API_KEY=your_firebase_api_key
REACT_APP_FB_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FB_DATABASE_URL=https://your_project.firebaseio.com
REACT_APP_FB_PROJECT_ID=your_project_id
REACT_APP_FB_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FB_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FB_APP_ID=your_app_id
```

> **หมายเหตุ**: ค่าเหล่านี้สามารถหาได้จาก Firebase Console → Project Settings → Your apps → Config

#### ขั้นตอนที่ 3: ติดตั้ง Dependencies และรันเซิร์ฟเวอร์ทดสอบ
```bash
cd web-dashboard
npm install
npm run dev
```
- เปิดเบราว์เซอร์ที่ `http://localhost:5173` (หรือพอร์ตที่กำหนด) เพื่อดู Dashboard

#### ขั้นตอนที่ 4: Build สำหรับ Production
```bash
npm run build
```
- ไฟล์ที่ Build เสร็จจะอยู่ในโฟลเดอร์ `build/` ซึ่งสามารถนำไป Deploy ต่อได้

---

### 3. ส่วน Mobile App (Flutter – Optional)

#### ขั้นตอนที่ 1: ติดตั้ง Flutter SDK
- ดาวน์โหลดและติดตั้ง Flutter จาก [flutter.dev](https://flutter.dev/)
- ตรวจสอบการติดตั้งด้วย `flutter doctor`

#### ขั้นตอนที่ 2: กำหนดค่า Firebase สำหรับ Flutter
- เพิ่มไฟล์ `google-services.json` (Android) และ `GoogleService-Info.plist` (iOS) ลงในโปรเจกต์
- ใน `lib/services/firebase_service.dart` ให้กำหนด Database URL และตั้งค่าการเชื่อมต่อ

#### ขั้นตอนที่ 3: รันแอป
```bash
cd mobile-app
flutter pub get
flutter run
```

---

## ☁️ การตั้งค่า Firebase Realtime Database

### 1. สร้างโปรเจกต์บน Firebase Console
- ไปที่ [console.firebase.google.com](https://console.firebase.google.com/)
- คลิก **Add project** → ตั้งชื่อโปรเจกต์ (เช่น `smart-plant-system`) → ยอมรับข้อกำหนด
- **ไม่ต้องเปิด Google Analytics** (หรือเปิดก็ได้)

### 2. สร้าง Realtime Database
- ในเมนูด้านซ้าย เลือก **Realtime Database** → **Create Database**
- เลือกตำแหน่งที่ใกล้ที่สุด (เช่น `asia-southeast1`)
- เลือกโหมด **Start in test mode** (เพื่อการทดสอบ) → คลิก **Enable**

### 3. รับ Database URL และ Secret
- ที่หน้า **Realtime Database** → คัดลอก URL (เช่น `https://your-project.firebaseio.com`)
- ไปที่ **Project Settings** (ไอคอนรูปเฟือง) → **Service accounts** → **Database secrets**
- คลิก **Show** และคัดลอก Legacy Token (ใช้เป็น `FIREBASE_AUTH`)

### 4. กำหนด Security Rules (เบื้องต้น)
- ในแท็บ **Rules** ของ Realtime Database ให้กำหนดกฎเพื่อความปลอดภัย (ตัวอย่างสำหรับทดสอบ):

```json
{
  "rules": {
    "smartplant": {
      "sensor": {
        ".read": "auth != null",
        ".write": "auth.uid === 'esp32-device-uid'"
      },
      "control": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
  }
}
```
- หากต้องการทดสอบแบบง่าย อาจใช้ `".read": true` และ `".write": true` (ไม่แนะนำใน Production)

### 5. โครงสร้างข้อมูลที่ใช้ในระบบ
```json
{
  "smartplant": {
    "sensor": {
      "current": {
        "moisture": 48.5,
        "temperature": 28.6,
        "humidity": 64.0,
        "pump": "OFF",
        "timestamp": 1716000000000
      },
      "log": {
        "-Nxxx...": { "moisture": 45, "temperature": 28.2, "humidity": 65, "pump": "ON", "timestamp": ... }
      }
    },
    "control": {
      "autoMode": true,
      "pump": false,
      "threshold": 30
    }
  }
}
```

---

## 🚢 การ Deploy Web Dashboard บน Google Cloud Run (Optional)

### 1. สิ่งที่ต้องเตรียม
- บัญชี Google Cloud Platform (เปิดใช้งาน Billing)
- ติดตั้ง [Google Cloud SDK](https://cloud.google.com/sdk) และ `gcloud` CLI
- ติดตั้ง Docker Desktop

### 2. สร้าง Dockerfile (อยู่ในโฟลเดอร์ `web-dashboard/` แล้ว)
```dockerfile
# Stage 1: Build React App
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
```

### 3. ขั้นตอน Deploy
```bash
# 1. ตรวจสอบสิทธิ์และตั้งโปรเจกต์
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# 2. Build Docker Image และอัปโหลดไปยัง Container Registry
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/smart-plant

# 3. Deploy ไปยัง Cloud Run
gcloud run deploy smart-plant \
  --image gcr.io/YOUR_PROJECT_ID/smart-plant \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated
```

- เมื่อ Deploy สำเร็จ จะได้รับ URL เช่น `https://smart-plant-xxxx.run.app` ซึ่งสามารถเข้าถึง Dashboard ได้จากทุกที่

### 4. ต้นทุน (ประมาณการ)
- Cloud Run: ฟรี 2 ล้าน requests/เดือน, 360,000 GB‑seconds/เดือน
- Firebase DB: ฟรี 1 GB storage, 10 GB download/เดือน  
  => สำหรับนักศึกษา ต้นทุนรวม = 0 บาท/เดือน (อยู่ใน Free Tier)

---

## 🧪 การทดสอบระบบ (Test Cases)

| # | Test Case | วิธีทดสอบ | ผลที่คาดหวัง |
|---|-----------|-----------|-------------|
| TC01 | เซ็นเซอร์อ่านค่าได้ | วัดดินแห้ง/เปียก เปรียบเทียบค่าจาก Serial Monitor | ค่าความชื้น 0–100% ถูกต้อง ±3% |
| TC02 | Wi‑Fi เชื่อมต่อ | Power ON ESP32 และดู Serial log | เชื่อมต่อได้ภายใน 10 วินาที |
| TC03 | Firebase Push ข้อมูล | ดู Database Console ที่ `/sensor/current` | ค่าเปลี่ยนทุก 2 วินาที |
| TC04 | Auto Mode เปิดปั๊ม | ปล่อยให้ความชื้นต่ำกว่าเกณฑ์ที่ตั้ง | Relay ON, สถานะปั๊มเป็น ON |
| TC05 | Auto Mode ปิดปั๊ม | รอให้ความชื้นสูงกว่าเกณฑ์ปิด | Relay OFF, สถานะปั๊มเป็น OFF |
| TC06 | Manual Pump ON | สลับเป็น Manual Mode และกดเปิดปั๊มบน Dashboard | Relay ON ทันที |
| TC07 | Dashboard Realtime Update | เปลี่ยนค่าที่ ESP32 → สังเกต Dashboard | UI อัปเดตภายใน 3 วินาที |
| TC08 | Dark/Light Theme Toggle | กดปุ่มสลับธีมบน Dashboard | ธีมเปลี่ยนทันที |
| TC09 | Wi‑Fi Disconnect Recovery | ถอดสาย Wi‑Fi แล้วต่อใหม่ | ESP32 เชื่อมต่อใหม่โดยอัตโนมัติ |
| TC10 | Firebase Log History | เปิดแท็บ Firebase Log บน Dashboard | แสดงประวัติ ≥ 5 รายการล่าสุด |

---

## 🐞 การแก้ไขปัญหาที่พบบ่อย (Troubleshooting)

| อาการ | สาเหตุที่เป็นไปได้ | วิธีแก้ไข |
|-------|-------------------|----------|
| Serial แสดง `Connecting...` วนซ้ำ | SSID หรือ Password ใน `config.h` ไม่ถูกต้อง | ตรวจสอบและแก้ไข `WIFI_SSID` และ `WIFI_PASSWORD` |
| ค่าความชื้นอ่านได้ 100% ตลอด | เซ็นเซอร์เสีย หรือสาย GND หลุด | ตรวจสอบการเชื่อมต่อ GND และ AOUT; ลองเปลี่ยนเซ็นเซอร์ |
| Firebase Push Failed | Database Secret ผิด หรือ Security Rules ปิดกั้น | ตรวจสอบ `FIREBASE_AUTH` และปรับ Rules เป็น `true` ชั่วคราวเพื่อทดสอบ |
| Relay ไม่ทำงาน | ขาดไฟ 5V หรือกำหนด GPIO ผิด | ตรวจสอบ `RELAY_PIN` (GPIO26) และจ่ายไฟ 5V ให้ Relay |
| DHT22 อ่านค่าเป็น `NaN` | ไม่มี Pull‑up resistor หรือต่อสายผิด | เพิ่ม 10kΩ ระหว่าง DATA กับ VCC; ตรวจสอบขา DATA |
| Dashboard ไม่แสดงข้อมูล | Firebase Config ใน `.env` ไม่ถูกต้อง | ตรวจสอบ `REACT_APP_FB_DATABASE_URL` และ API Key |
| Cloud Run ขึ้น Error 500 | Build ล้มเหลว หรือ EXPOSE PORT ไม่ตรง | ตรวจสอบ Dockerfile และ Nginx config ว่าใช้ PORT 8080 |

### คำสั่ง Debug ที่มีประโยชน์
```bash
# ดู Serial Monitor
# เปิด Arduino IDE → Tools → Serial Monitor → Baud 115200

# ทดสอบ Firebase REST API ด้วย curl
curl 'https://YOUR_PROJECT.firebaseio.com/smartplant/sensor/current.json?auth=YOUR_SECRET'

# ดู Log ของ Cloud Run
gcloud logging read 'resource.type=cloud_run_revision' --limit 50

# ทดสอบ Docker image บนเครื่อง
docker build -t smart-plant . && docker run -p 8080:8080 smart-plant
```

---

## 📚 เอกสารอ้างอิงเพิ่มเติม

- [ESP32 Arduino Core Documentation](https://docs.espressif.com/projects/arduino-esp32/)
- [Firebase Realtime Database Documentation](https://firebase.google.com/docs/database)
- [React Firebase Realtime Database](https://firebase.google.com/docs/database/web/start)
- [Flutter Firebase Integration](https://firebase.flutter.dev/)

---

## 🙏 คำขอบคุณ

ขอขอบคุณอาจารย์ที่ปรึกษา **นายกันตภณ วาวงศ์มูล** และวิทยาลัยเทคนิคเชียงคำ ที่สนับสนุนให้โอกาสในการพัฒนาโครงงานนี้ขึ้นมา รวมถึงชุมชน Open Source ที่เป็นแรงบันดาลใจและให้ความรู้ตลอดการพัฒนา

---

**ผู้จัดทำ**  
นายณัฐพัฒน์ อ่อนนวล (รหัส 68319100006)  
ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.) สาขาเทคโนโลยีธุรกิจดิจิทัล  
วิทยาลัยเทคนิคเชียงคำ  
ปีการศึกษา 2568

---

*เอกสารนี้จัดทำขึ้นเพื่อเป็นคู่มือการติดตั้งและพัฒนาโครงงาน Smart Plant Watering System v2.0 อย่างครบถ้วน*
