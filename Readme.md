# รายงานการวิเคราะห์และออกแบบระบบ Smart Plant Watering System v2.0

---

## 1. บทนำ

### 1.1 ที่มาและความสำคัญ
ปัจจุบันเกษตรกรและผู้ปลูกต้นไม้ในเขตเมืองประสบปัญหาการให้น้ำที่ไม่สม่ำเสมอ ทั้งการให้น้ำมากเกินไปหรือน้อยเกินไป ส่งผลเสียต่อการเจริญเติบโตของพืชโดยตรง โครงงานนี้จึงพัฒนาระบบวัดความชื้นดินและรดน้ำอัตโนมัติโดยใช้ **ESP32** เป็นตัวประมวลผลหลัก เชื่อมต่อกับ **Firebase Realtime Database** และแสดงผลผ่าน **Web Dashboard (React)** พร้อมรองรับการควบคุมทั้งแบบอัตโนมัติและด้วยมือ

### 1.2 วัตถุประสงค์
1. วัดค่าความชื้นดิน อุณหภูมิ และความชื้นอากาศแบบ Real‑time ด้วย ESP32 + เซ็นเซอร์ Capacitive และ DHT22
2. ส่งข้อมูลขึ้น Firebase Realtime Database ทุก 2 วินาที
3. ควบคุมปั๊มน้ำ 12V อัตโนมัติเมื่อความชื้นดินต่ำกว่าเกณฑ์ที่กำหนด
4. แสดงผลและควบคุมผ่าน Web Dashboard (React) ที่รองรับ Dark/Light Mode
5. บันทึกประวัติการทำงานเพื่อวิเคราะห์ย้อนหลัง

### 1.3 ขอบเขตของระบบ
- **ฮาร์ดแวร์**: ESP32 DevKit V1, Capacitive Soil Moisture Sensor, DHT22, Relay Module 1‑Channel, ปั๊มน้ำ DC 12V, แหล่งจ่ายไฟ 12V 2A
- **ซอฟต์แวร์**: Arduino IDE (C++), Firebase Realtime Database, React.js (Frontend), Flutter (Mobile App – optional)
- **เครือข่าย**: Wi-Fi 2.4 GHz, REST API / WebSocket ผ่าน Firebase SDK
- **ช่วงวัดความชื้น**: 0–100% ความแม่นยำ ±3%
- **โหมดการทำงาน**: Auto (รดน้ำอัตโนมัติตามเกณฑ์) และ Manual (สั่งเปิด/ปิดเอง)

---

## 2. สถาปัตยกรรมระบบ (System Architecture)

ระบบประกอบด้วย 3 ส่วนหลัก ดังแผนภาพ

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Hardware      │     │   Cloud         │     │   Frontend      │
│   (Edge)        │────▶│   Backend       │────▶│   (Web / App)   │
│                 │     │                 │     │                 │
│  ESP32          │     │  Firebase       │     │  React Dashboard│
│  + Sensors      │     │  Realtime DB    │     │  Flutter App    │
│  + Relay/Pump   │◀────│                 │◀────│                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### 2.1 กระบวนงานหลัก (Workflow)
1. **Data Acquisition**: ESP32 อ่านค่าจากเซ็นเซอร์ความชื้น (Analog) และ DHT22 (Digital) ทุก 2 วินาที
2. **Processing**: แปลงค่า ADC เป็นเปอร์เซ็นต์ความชื้น (0–100) และตรวจสอบเงื่อนไข Auto Mode
3. **Actuation**: ถ้าความชื้นต่ำกว่าเกณฑ์ที่ตั้งไว้ และโหมด Auto เปิดอยู่ -> สั่ง Relay เปิดปั๊มน้ำ
4. **Transmission**: แพ็กข้อมูลเป็น JSON แล้วส่งขึ้น Firebase Realtime Database ผ่านไลบรารี FirebaseESP32
5. **Presentation**: Web Dashboard (React) ใช้ `onValue()` จาก Firebase SDK เพื่อรับข้อมูลแบบ Real‑time และอัปเดต UI ทันทีโดยไม่ต้องรีเฟรช

---

## 3. การออกแบบฮาร์ดแวร์

### 3.1 รายการอุปกรณ์หลัก

| ลำดับ | อุปกรณ์ | หน้าที่ | สเปค |
|-------|--------|--------|------|
| 1 | ESP32 DevKit V1 | ประมวลผลกลาง + Wi-Fi | 240MHz Dual‑core, 520KB SRAM |
| 2 | Capacitive Soil Moisture Sensor | วัดความชื้นดิน | 0–100%, ±3%, 3.3V/5V |
| 3 | DHT22 | วัดอุณหภูมิและความชื้นอากาศ | ±0.5°C, ±2% RH |
| 4 | Relay Module 1‑Channel | สั่งเปิด/ปิดปั๊มน้ำ | 5V control, 12V/10A |
| 5 | ปั๊มน้ำ DC 12V | สูบน้ำรดต้นไม้ | 12V 2A, 5L/min |
| 6 | Adapter 12V 2A | จ่ายไฟให้ปั๊มและระบบ | Input 220V AC |

### 3.2 การเชื่อมต่อ GPIO (Wiring Diagram)

| อุปกรณ์ | ขา | เชื่อมต่อ ESP32 |
|--------|-----|----------------|
| **Capacitive Soil Sensor** | VCC | 3.3V |
| | GND | GND |
| | AOUT | GPIO34 (ADC1_CH6) |
| **DHT22** | VCC | 3.3V |
| | GND | GND |
| | DATA | GPIO4 (พร้อมตัวต้านทาน Pull‑up 10kΩ) |
| **Relay Module** | VCC | 5V |
| | GND | GND |
| | IN | GPIO26 |
| **ปั๊มน้ำ 12V** | ขั้วบวก | ต่อผ่าน Relay (ขา NO/COM) |
| | ขั้วลบ | กลับไปที่ Adapter 12V |
| **OLED (optional)** | VCC | 3.3V |
| | GND | GND |
| | SDA | GPIO21 |
| | SCL | GPIO22 |

> **หมายเหตุ**: ปั๊มน้ำต้องใช้ไฟ 12V จาก Adapter แยกต่างหาก **ห้าม** ดึงไฟ 12V จาก ESP32 โดยตรง

### 3.3 การจ่ายไฟ
- ESP32 และเซ็นเซอร์ ใช้ไฟ 3.3V/5V จาก USB หรือ regulator 5V
- ปั๊ม 12V ใช้ Adapter 12V 2A ผ่าน Relay
- Relay ใช้ไฟ 5V จาก ESP32 (สามารถจ่ายได้จากขา VIN หรือ 5V)

---

## 4. การออกแบบเฟิร์มแวร์ ESP32 (Arduino IDE)

### 4.1 ไลบรารีที่ต้องติดตั้ง
- `WiFi.h` (built‑in)
- `FirebaseESP32` โดย mobizt
- `DHT sensor library` โดย Adafruit
- `ArduinoJson` v6 (ใช้สำหรับจัดการ JSON – ทางเลือก)
- `Adafruit SSD1306` (สำหรับ OLED – optional)

### 4.2 โครงสร้างไฟล์ในโปรเจกต์ Arduino
```
SmartPlant/
├── SmartPlant.ino        // Main sketch
├── config.h              // WiFi, Firebase credentials และ pin definitions
├── sensor.h              // ฟังก์ชันอ่านเซ็นเซอร์
├── firebase_helper.h     // ฟังก์ชัน push/pull ข้อมูล
└── display.h             // (optional) แสดงผลบน OLED
```

### 4.3 โค้ดหลัก (สรุปฟังก์ชันสำคัญ)

- **`setup()`**  
  - เริ่มต้น Serial, กำหนด PinMode  
  - เชื่อมต่อ Wi-Fi (รอจนเชื่อมสำเร็จ)  
  - กำหนด Firebase host และ legacy token  
  - เริ่มต้น DHT22

- **`loop()`** (ทำงานทุก 2 วินาที โดยใช้ `millis()` แทน `delay()` เพื่อไม่ให้บล็อก)  
  1. อ่านค่า Soil Moisture จาก ADC (map ค่า raw 0–4095 เป็น 0–100%)  
  2. อ่านอุณหภูมิและความชื้นจาก DHT22  
  3. ดึงค่า `autoMode`, `threshold` และ `pumpStatus` จาก Firebase (เผื่อมีการปรับเปลี่ยนจาก Dashboard)  
  4. ถ้า `autoMode == true`:  
     - ถ้า `soilMoisture < threshold` → เปิด Relay (ปั๊มทำงาน)  
     - ถ้า `soilMoisture >= threshold+22` → ปิด Relay (เพื่อป้องกันการเปิด‑ปิดถี่)  
  5. ถ้า `autoMode == false`: ใช้ค่าคำสั่ง `pumpStatus` ที่อ่านจาก Firebase แทน  
  6. ส่งข้อมูล (moisture, temp, humidity, pumpStatus) ขึ้น Firebase ที่ path `/sensor/current` และ Append ลง `/sensor/log`  
  7. รอจนครบ 2 วินาที แล้ววนลูป

> **หมายเหตุเรื่องความปลอดภัย**: ควรใช้ `Firebase.reconnectWiFi(true)` เพื่อให้ ESP32 พยายามเชื่อมต่อใหม่เมื่อ Wi‑Fi หลุด

---

## 5. การออกแบบฐานข้อมูล Firebase Realtime Database

### 5.1 โครงสร้าง JSON (Schema)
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
        "-Nxxx...": { "moisture": 45, "temperature": 28.2, "humidity": 65, "pump": "ON", "timestamp": 1716000001000 },
        "-Nyyy...": { ... }
      }
    },
    "control": {
      "autoMode": true,
      "pump": false,        // ใช้ใน Manual Mode
      "threshold": 30
    }
  }
}
```

### 5.2 Data Dictionary

| ฟิลด์ | ชนิด | คำอธิบาย |
|------|------|----------|
| `moisture` | float | ค่าความชื้นดิน (%) |
| `temperature` | float | อุณหภูมิ (°C) |
| `humidity` | float | ความชื้นอากาศ (%) |
| `pump` | string/boolean | สถานะปั๊ม ("ON"/"OFF" หรือ true/false) |
| `timestamp` | number | เวลา Unix (millisecond) ฝั่งเซิร์ฟเวอร์ |
| `autoMode` | boolean | เปิด/ปิดโหมดอัตโนมัติ |
| `threshold` | integer | เกณฑ์ความชื้นที่จะเปิดปั๊ม (%), ปิดที่ threshold+22 |

### 5.3 กฎความปลอดภัย (Security Rules) – ตัวอย่าง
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
> สำหรับการทดสอบอาจใช้ `".read": true, ".write": true` แต่ไม่แนะนำใน Production

---

## 6. การออกแบบ Web Dashboard (React.js)

### 6.1 โครงสร้างโปรเจกต์ React
```
smart-plant-dashboard/
├── public/
│   └── index.html
├── src/
│   ├── App.jsx                // หน้า Main
│   ├── components/
│   │   ├── SplashScreen.jsx
│   │   ├── GaugeMeter.jsx     // วงกลมแสดงความชื้น
│   │   ├── SparkLine.jsx      // กราฟย้อนหลัง
│   │   ├── ToastSystem.jsx    // แจ้งเตือน
│   │   └── CollegeLogo.jsx    // โลโก้สถาบัน
│   ├── hooks/
│   │   └── useFirebase.js     // Custom Hook สำหรับฟังข้อมูล Real‑time
│   └── theme.js               // กำหนดสี Dark/Light
├── package.json
└── Dockerfile                 // สำหรับ Deploy
```

### 6.2 ฟีเจอร์หลักของ Dashboard
- **🌿 Dashboard**: แสดงค่าความชื้น (Gauge), อุณหภูมิ, ความชื้นอากาศ, สถานะปั๊ม และกราฟแนวโน้ม 7 วัน
- **🎛 ควบคุม**: สลับ Auto/Manual, ปรับเกณฑ์ (Slider), กดเปิด‑ปิดปั๊ม Manual
- **💻 Serial Monitor จำลอง**: แสดง log การทำงานของ ESP32 (เพื่อการดีบัก)
- **☁️ Firebase Log**: ตารางแสดงประวัติการส่งข้อมูลล่าสุด
- **📋 เกี่ยวกับ**: แสดงข้อมูลผู้จัดทำ, สถาบัน, เทคโนโลยีที่ใช้

### 6.3 การเชื่อมต่อ Firebase Real‑time (Custom Hook)
```javascript
// useFirebase.js
import { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set } from 'firebase/database';

const firebaseConfig = { ... }; // จาก .env
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export function useFirebase() {
  const [sensor, setSensor] = useState({ moisture: 0, temp: 0, hum: 0, pump: 'OFF' });
  const [control, setControl] = useState({ autoMode: true, threshold: 30 });

  useEffect(() => {
    const sRef = ref(db, 'smartplant/sensor/current');
    const unsubS = onValue(sRef, snap => {
      if (snap.exists()) setSensor(snap.val());
    });
    const cRef = ref(db, 'smartplant/control');
    const unsubC = onValue(cRef, snap => {
      if (snap.exists()) setControl(snap.val());
    });
    return () => { unsubS(); unsubC(); };
  }, []);

  const sendCommand = (path, value) =>
    set(ref(db, `smartplant/control/${path}`), value);

  return { sensor, control, sendCommand };
}
```
- การใช้ `onValue()` ช่วยให้ UI อัปเดตทันทีเมื่อมีข้อมูลใหม่จาก Firebase โดยไม่ต้อง Polling

### 6.4 ธีมสี (Dark/Light)
- ใช้ CSS Variables หรือ Context API เพื่อสลับธีมระหว่างสีเขียวธรรมชาติ (Dark: พื้นหลัง `#0f172a`, สว่าง `#f8fafc`)
- การ์ดเซ็นเซอร์ใช้โทนสีตามสถานะ เช่น สีเขียว (ปกติ), สีเหลือง (เตือน), สีแดง (วิกฤต)

---

## 7. การออกแบบแอปพลิเคชันมือถือ (Flutter – Optional)

### 7.1 โครงสร้าง
```
lib/
├── main.dart
├── screens/
│   ├── dashboard_screen.dart
│   ├── control_screen.dart
│   └── history_screen.dart
├── widgets/
│   ├── gauge_widget.dart
│   └── pump_button.dart
└── services/
    └── firebase_service.dart
```

### 7.2 Firebase Service (Dart)
```dart
class FirebaseService {
  final _db = FirebaseDatabase.instance.ref();
  Stream<SensorData> get sensorStream {
    return _db.child('smartplant/sensor/current')
        .onValue.map((event) {
          final data = Map<String, dynamic>.from(event.snapshot.value as Map);
          return SensorData.fromMap(data);
        });
  }
  Future<void> setPump(bool on) =>
      _db.child('smartplant/control/pump').set(on);
  Future<void> setAutoMode(bool auto) =>
      _db.child('smartplant/control/autoMode').set(auto);
  Future<void> setThreshold(int value) =>
      _db.child('smartplant/control/threshold').set(value);
}
```

- แอปใช้ `StreamBuilder` ฟังข้อมูลจาก Firebase และแสดงผลแบบ Real‑time บนมือถือ

---

## 8. การปรับใช้ (Deployment) บน Google Cloud Run

### 8.1 สิ่งที่ต้องเตรียม
- Node.js 18+, npm, Docker Desktop
- Google Cloud SDK (`gcloud CLI`)
- บัญชี GCP ที่เปิดใช้งาน billing (แต่ใช้ Free Tier ได้)

### 8.2 Dockerfile สำหรับ React
```dockerfile
# Stage 1: Build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve ด้วย Nginx
FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
```

### 8.3 ขั้นตอน Deploy (แบบย่อ)
1. `gcloud auth login` และตั้งโปรเจกต์
2. `gcloud builds submit --tag gcr.io/YOUR_PROJECT/smart-plant`
3. `gcloud run deploy smart-plant --image gcr.io/YOUR_PROJECT/smart-plant --platform managed --region asia-southeast1 --allow-unauthenticated`
4. จะได้ URL เช่น `https://smart-plant-xxxx.run.app`

### 8.4 ต้นทุน (ประเมิน)
- Cloud Run: ฟรี 2 ล้าน requests/เดือน, 360,000 GB‑seconds/เดือน
- Firebase DB: ฟรี 1 GB storage, 10 GB download/เดือน  
  ⇒ สำหรับนักศึกษา ต้นทุน = 0 บาท/เดือน (อยู่ใน Free Tier)

---

## 9. การทดสอบระบบ (Test Cases)

| # | Test Case | วิธีทดสอบ | ผลที่คาดหวัง |
|---|-----------|-----------|-------------|
| TC01 | เซ็นเซอร์อ่านค่าได้ | วัดดินแห้ง/เปียก เปรียบเทียบ Serial | ค่า 0–100% ถูกต้อง ±3% |
| TC02 | Wi‑Fi เชื่อมต่อ | Power ON, ดู Serial log | เชื่อมต่อภายใน 10 วินาที |
| TC03 | Firebase push | ดู Database Console | ค่าเปลี่ยนทุก 2 วินาที |
| TC04 | Auto Mode เปิดปั๊ม | ปล่อยความชื้นต่ำกว่าเกณฑ์ | Relay ON, pump status = ON |
| TC05 | Auto Mode ปิดปั๊ม | รอความชื้น ≥ threshold+22 | Relay OFF |
| TC06 | Manual pump ON | กด Manual Mode → เปิดปั๊มบน Dashboard | Relay ON ทันที |
| TC07 | Dashboard real‑time | เปลี่ยนค่าที่ ESP32 → ดู Dashboard | UI อัปเดตภายใน 3 วินาที |
| TC08 | Dark/Light toggle | กดปุ่มเปลี่ยนธีม | ธีมเปลี่ยนทันที |
| TC09 | Wi‑Fi disconnect recovery | ถอดสาย Wi‑Fi แล้วต่อใหม่ | ESP32 reconnect อัตโนมัติ |
| TC10 | Firebase log history | ดูแท็บ Firebase Log | แสดง ≥ 5 รายการล่าสุด |

---

## 10. การแก้ปัญหาที่พบบ่อย (Troubleshooting)

| อาการ | สาเหตุ | วิธีแก้ไข |
|-------|--------|----------|
| Serial: Connecting... (loop) | SSID/Password ผิด | ตรวจสอบ `config.h` |
| moisture อ่านได้ 100% ตลอด | Sensor เสียหรือสายหลวม | ตรวจสอบ GND และ AOUT |
| Firebase push failed | Auth key ผิด หรือ Rule block | ตรวจสอบ Database Secret และ Rules |
| Relay ไม่ทำงาน | ไฟ 5V ไม่พอ หรือ GPIO ผิด | ตรวจสอบ `RELAY_PIN`, ใช้ไฟ 5V |
| DHT22 read NaN | Sensor ผิด หรือไม่มี Pull‑up | เพิ่ม 10kΩ ระหว่าง DATA–VCC |
| Dashboard ไม่อัปเดต | Firebase API key หรือ .env ผิด | ตรวจสอบ `REACT_APP_FB_URL` |
| Cloud Run 500 error | Build ล้มเหลว หรือ PORT ผิด | ตรวจสอบ Dockerfile และ EXPOSE |

### คำสั่ง Debug ที่ใช้บ่อย
- ดู Serial Monitor: `Tools → Serial Monitor → Baud 115200`
- ทดสอบ Firebase REST:  
  `curl 'https://YOUR-PROJECT.firebaseio.com/sensor/current.json?auth=SECRET'`
- ดู Log Cloud Run:  
  `gcloud logging read 'resource.type=cloud_run_revision' --limit 50`
- ทดสอบ Docker Local:  
  `docker build -t smart-plant . && docker run -p 8080:8080 smart-plant`

---

## 11. สรุปและข้อเสนอแนะ

### 11.1 สรุปผลการดำเนินงาน
ระบบ Smart Plant Watering System v2.0 ได้รับการพัฒนาครบถ้วนตามวัตถุประสงค์ โดยสามารถ:
- วัดความชื้นดิน อุณหภูมิ และความชื้นอากาศได้อย่างแม่นยำ
- สั่งงานปั๊มน้ำอัตโนมัติตามเกณฑ์ที่ตั้งไว้ (Auto Mode) หรือด้วยมือ (Manual Mode)
- ส่งข้อมูลขึ้น Firebase Realtime Database และแสดงผลผ่าน Web Dashboard (React) แบบ Real‑time
- รองรับ Dark/Light Theme และปรับใช้บน Cloud Run เพื่อเข้าถึงจากทุกที่

### 11.2 ข้อเสนอแนะเพื่อการพัฒนาต่อ
1. เพิ่มเซ็นเซอร์วัดแสง (LDR) เพื่อปรับเวลารดน้ำตามความเข้มแสง
2. เพิ่ม Water Flow Sensor เพื่อบันทึกปริมาณน้ำที่ใช้จริง
3. ใช้ TensorFlow Lite บน ESP32 เพื่อพยากรณ์ความต้องการน้ำล่วงหน้า (AI)
4. เชื่อมต่อ LINE Notify หรือ Telegram Bot เพื่อแจ้งเตือนเมื่อถังน้ำใกล้หมด
5. ขยายระบบรองรับหลายต้นไม้ โดยใช้ MQTT เป็นตัวกลางระหว่าง ESP32 nodes

---

**ผู้จัดทำ**  
นายณัฐพัฒน์ อ่อนนวล (รหัส 68319100006)  
ระดับ ปวส. สาขาเทคโนโลยีธุรกิจดิจิทัล  
วิทยาลัยเทคนิคเชียงคำ  
ปีการศึกษา 2568  
ครูที่ปรึกษา: นายกันตภณ วาวงศ์มูล
